import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DocumentModel, PaidDocumentError, calculateDocument } from '@invoice/core';
import { TeamApi, TenantApi, resetApiMemoryStore } from '../src/index';

const TENANT = 'tenant_1766448000000';

const makeInvoice = (id: string, clientName: string, total = 1000, patch: Partial<DocumentModel> = {}): DocumentModel => {
  const { items, summary } = calculateDocument({ currency: 'INR', items: [{ description: 'Work', quantity: 1, unitPrice: total }] });
  return {
    id,
    type: 'invoice',
    status: 'pending',
    documentNumber: id,
    issueDate: '2026-12-01',
    dueDate: '2999-01-01',
    currency: 'INR',
    sender: { name: 'Seller' },
    client: { id: `client_${id}`, type: 'customer', name: clientName },
    items,
    summary,
    templateId: 'in-gst',
    payments: [],
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    ...patch,
  };
};

const createWorkspace = (patch = {}) =>
  TenantApi.createTenant({ id: TENANT, name: 'Shop', slug: 'shop', role: 'owner', is_domain_verified: false, ...patch });

beforeEach(async () => {
  resetApiMemoryStore();
  await createWorkspace();
});

describe('payments', () => {
  it('show as collected even when the saved summary says zero', async () => {
    const entry = { id: 'p1', documentId: 'a', amount: 126200, paymentDate: '2026-12-01', paymentMethod: 'upi' as const, createdAt: '' };
    await TenantApi.saveDocument(TENANT, makeInvoice('a', 'Asha', 200000, { payments: [entry] }));
    const [doc] = await TenantApi.getDocuments(TENANT);
    expect(doc.summary).toMatchObject({ amountPaid: 126200, balanceDue: 73800 });
    expect(doc.status).toBe('partially_paid');
  });

  it('are added up, refunded, and limited to what was received', async () => {
    await TenantApi.saveDocument(TENANT, makeInvoice('a', 'Asha', 1000));
    await TenantApi.recordPayment(TENANT, 'a', 600, 'cash');
    await TenantApi.recordPayment(TENANT, 'a', 400, 'cash');
    const refunded = await TenantApi.recordRefund(TENANT, 'a', 5000, 'cash');
    expect(refunded?.refunds?.[0].amount).toBe(1000);
    expect(refunded).toMatchObject({ status: 'refunded', summary: { amountPaid: 1000, refundedAmount: 1000, netAmountPaid: 0, balanceDue: 0 } });
  });

  it('stop the invoice from being deleted', async () => {
    await TenantApi.saveDocument(TENANT, makeInvoice('a', 'Asha'));
    await TenantApi.saveDocument(TENANT, makeInvoice('b', 'Asha'));
    await TenantApi.recordPayment(TENANT, 'a', 1000, 'cash');
    await expect(TenantApi.deleteDocument(TENANT, 'a')).rejects.toThrow(PaidDocumentError);
    expect(await TenantApi.deleteDocument(TENANT, 'b')).toBe(true);
    expect((await TenantApi.getDocuments(TENANT)).map((d) => d.id)).toEqual(['a']);
  });
});

describe('payments recorded by mistake', () => {
  it('and entered twice can be removed one at a time', async () => {
    const entry = { id: 'same', documentId: 'a', amount: 53100, paymentDate: '2026-12-01', paymentMethod: 'upi' as const, reference: 'h90', createdAt: '' };
    await TenantApi.saveDocument(TENANT, makeInvoice('a', 'Asha', 53100, { payments: [entry, { ...entry }] }));
    const once = await TenantApi.removePayment(TENANT, 'a', 'same');
    expect(once).toMatchObject({ status: 'paid', summary: { amountPaid: 53100, balanceDue: 0 } });
    expect(once?.auditHistory?.[0]).toMatchObject({ action: 'PAYMENT_REMOVED' });
    const none = await TenantApi.removePayment(TENANT, 'a', 'same');
    expect(none).toMatchObject({ status: 'pending', payments: [], summary: { amountPaid: 0, balanceDue: 53100 } });
    expect((await TenantApi.getDocuments(TENANT))[0].summary.amountPaid).toBe(0);
    expect(await TenantApi.removePayment(TENANT, 'a', 'same')).toBeNull();
  });

  it('that were refunded can not be removed', async () => {
    await TenantApi.saveDocument(TENANT, makeInvoice('a', 'Asha', 1000));
    const paid = await TenantApi.recordPayment(TENANT, 'a', 1000, 'cash');
    await TenantApi.recordRefund(TENANT, 'a', 200, 'cash');
    await expect(TenantApi.removePayment(TENANT, 'a', paid!.payments[0].id)).rejects.toThrow('refunded');
    expect((await TenantApi.getDocuments(TENANT))[0].summary.amountPaid).toBe(1000);
  });
});

describe('stock', () => {
  const product = { id: 'pen', tenantId: TENANT, name: 'Pen', sku: 'PEN', description: '', unitPrice: 10, unit: 'PCS', taxRate: 0, stockQuantity: 20, minStockThreshold: 5, isArchived: false };
  const sale = (id: string, quantity: number, paid: boolean, patch: Partial<DocumentModel> = {}) => {
    const { items, summary } = calculateDocument({ currency: 'INR', items: [{ description: 'Pen', quantity, unitPrice: 10 }] });
    const payment = { id: `p_${id}`, documentId: id, amount: quantity * 10, paymentDate: '2026-12-01', paymentMethod: 'cash' as const, createdAt: '' };
    return makeInvoice(id, 'Asha', 0, { items, summary, payments: paid ? [payment] : [], ...patch });
  };
  const stock = async () => (await TenantApi.getProductById(TENANT, 'pen'))?.stockQuantity;
  beforeEach(() => TenantApi.saveProduct(TENANT, product));

  it('goes down once, however many times a paid invoice is saved', async () => {
    const saved = await TenantApi.saveDocument(TENANT, sale('a', 5, true));
    expect(await stock()).toBe(15);
    await TenantApi.saveDocument(TENANT, saved);
    await TenantApi.saveDocument(TENANT, sale('a', 5, true));
    expect(await stock()).toBe(15);
    await Promise.all([TenantApi.saveDocument(TENANT, sale('b', 2, true)), TenantApi.saveDocument(TENANT, sale('b', 2, true))]);
    expect(await stock()).toBe(13);
  });

  it('follows a changed quantity on a paid invoice', async () => {
    await TenantApi.saveDocument(TENANT, sale('a', 5, true));
    await TenantApi.saveDocument(TENANT, sale('a', 7, true));
    expect(await stock()).toBe(13);
    await TenantApi.saveDocument(TENANT, sale('a', 3, true));
    expect(await stock()).toBe(17);
  });

  it('goes down when a payment completes the invoice, and not again if that payment is redone', async () => {
    await TenantApi.saveDocument(TENANT, sale('a', 5, false));
    expect(await stock()).toBe(20);
    const paid = await TenantApi.recordPayment(TENANT, 'a', 50, 'cash');
    expect(await stock()).toBe(15);
    await TenantApi.removePayment(TENANT, 'a', paid!.payments[0].id);
    await TenantApi.recordPayment(TENANT, 'a', 50, 'cash');
    expect(await stock()).toBe(15);
  });

  it('counts a copied invoice as a new sale, but not a credit note', async () => {
    const saved = await TenantApi.saveDocument(TENANT, sale('a', 5, true));
    await TenantApi.saveDocument(TENANT, { ...saved, id: 'copy', documentNumber: 'copy' });
    expect(await stock()).toBe(10);
    await TenantApi.saveDocument(TENANT, { ...saved, id: 'cn', documentNumber: 'cn', type: 'credit_note' });
    expect(await stock()).toBe(10);
  });

  it('is not taken off again for invoices paid before this was tracked', async () => {
    const movement = { id: 'm', productId: 'pen', tenantId: TENANT, type: 'invoice_deduction', quantity: 5, previousStock: 20, newStock: 15, reference: 'Invoice #a', timestamp: '' };
    const store: Record<string, string> = {
      billcraft_tenant_documents: JSON.stringify({ [TENANT]: [sale('a', 5, true), sale('b', 5, true)] }),
      billcraft_tenant_products: JSON.stringify({ [TENANT]: [{ ...product, stockQuantity: 15, stockMovements: [movement] }] }),
    };
    const localStorage = { getItem: (key: string) => store[key] ?? null, setItem: (key: string, value: string) => void (store[key] = value) };
    vi.stubGlobal('window', { localStorage });
    vi.stubGlobal('localStorage', localStorage);
    try {
      await TenantApi.saveDocument(TENANT, sale('a', 5, true));
      expect(await stock()).toBe(15);
      // This one was paid but its stock never came off, so it does now.
      await TenantApi.saveDocument(TENANT, sale('b', 5, true));
      expect(await stock()).toBe(10);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('customers', () => {
  it('are saved with the invoice, once each', async () => {
    await TenantApi.saveDocument(TENANT, makeInvoice('a', 'Asha'));
    await TenantApi.saveDocument(TENANT, makeInvoice('b', ' asha '));
    await TenantApi.saveDocument(TENANT, makeInvoice('c', 'Bilal'));
    await TenantApi.saveDocument(TENANT, makeInvoice('d', 'Half typed', 0, { status: 'draft' }));
    const parties = await TenantApi.getParties(TENANT);
    expect(parties.map((p) => p.name)).toEqual(['Asha', 'Bilal']);
    const docs = await TenantApi.getDocuments(TENANT);
    expect(docs.find((d) => d.id === 'b')?.client.id).toBe(parties[0].id);
  });

  it('get their own record when an invoice is changed to a different customer', async () => {
    const saved = await TenantApi.saveDocument(TENANT, makeInvoice('a', 'Asha'));
    const changed = await TenantApi.saveDocument(TENANT, { ...saved, client: { ...saved.client, name: 'Bilal' } });
    expect(changed.client.id).not.toBe(saved.client.id);
    expect((await TenantApi.getParties(TENANT)).map((p) => p.name)).toEqual(['Asha', 'Bilal']);
  });

  it('deleted later are not added back from old invoices', async () => {
    await TenantApi.saveDocument(TENANT, makeInvoice('a', 'Asha'));
    await TenantApi.addMissingCustomers(TENANT);
    const [asha] = await TenantApi.getParties(TENANT);
    await TenantApi.deleteParty(TENANT, asha.id);
    await TenantApi.addMissingCustomers(TENANT);
    expect(await TenantApi.getParties(TENANT)).toEqual([]);
  });
});

describe('plan limit', () => {
  it('follows the plan of the workspace', async () => {
    await createWorkspace({ plan: 'pro' });
    for (let i = 0; i < 9; i++) await TenantApi.saveDocument(TENANT, makeInvoice(`i${i}`, 'Asha'));
    expect(await TenantApi.getTenantUsage(TENANT)).toMatchObject({ plan: 'pro', invoiceCount: 9, isLimitReached: false });
  });
});

describe('business defaults', () => {
  it('do not guess an Indian state, and match the country to the currency', async () => {
    await createWorkspace({ currency: 'USD' });
    expect(await TenantApi.getBrandSettings(TENANT)).toMatchObject({ country: 'United States', gstState: '' });
  });

  it('put an Indian state in India', async () => {
    await TenantApi.updateBrandSettings(TENANT, { gstState: '27 - Maharashtra', country: 'United States' });
    expect((await TenantApi.getBrandSettings(TENANT)).country).toBe('India');
  });
});

describe('team owner', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is the signed-in person, and replaces the old sample owner', () => {
    const store: Record<string, string> = {
      billcraft_current_user: JSON.stringify({ email: 'asha@example.com', name: 'Asha' }),
      [`billcraft_team_members_${TENANT}`]: JSON.stringify([
        { id: 'o', role: 'owner', email: 'admin@acmedesign.io', name: 'Workspace Owner' },
        { id: 's', role: 'staff', email: 'sam@example.com', name: 'Sam' },
      ]),
    };
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => void (store[key] = value),
    });
    const members = TeamApi.getMembers(TENANT);
    expect(members.map((m) => m.email)).toEqual(['asha@example.com', 'sam@example.com']);
    expect(members[0]).toMatchObject({ role: 'owner', name: 'Asha', joinedAt: '2025-12-23' });
    expect(store[`billcraft_team_members_${TENANT}`]).not.toContain('acmedesign');
  });
});