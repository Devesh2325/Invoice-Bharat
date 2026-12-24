import { describe, it, expect } from 'vitest';
import { calculateDocument, isTemplateAllowedForPlan, getCurrencyTaxProfile, CURRENCIES, TEMPLATE_CURRENCIES, templateForCurrency } from '@invoice/core';
import { getInvoiceTemplate, getTemplate, getTemplatesByCategory, INVOICE_TEMPLATES, mapCanonicalDocumentToTemplateInv, renderInvoice, TEMPLATES } from '../src/index';

describe('Document Theme & Templates', () => {
  it('offers each design once, in one of three categories', () => {
    const grouped = getTemplatesByCategory();
    expect(grouped.map((g) => g.label)).toEqual(['Any business', 'Country tax invoices', 'Special documents']);
    expect(grouped.every((g) => g.templates.length > 0)).toBe(true);

    const presets = Object.keys(TEMPLATES).map((id) => getInvoiceTemplate(id).id);
    expect(new Set(presets).size).toBe(presets.length);
    expect(presets).toEqual(Object.keys(TEMPLATES));
  });

  it('gives every currency a default template that exists and free users can save', () => {
    for (const code of Object.keys(CURRENCIES)) {
      const id = getCurrencyTaxProfile(code).defaultTemplateId;
      expect(TEMPLATES[id], code).toBeDefined();
      expect(isTemplateAllowedForPlan('starter', id), code).toBe(true);
    }
  });

  it('does not put reverse charge wording on an ordinary EUR invoice', () => {
    const id = getCurrencyTaxProfile('EUR').defaultTemplateId;
    expect(getInvoiceTemplate(id).note).toBe('');
  });

  it.each([
    ['cleartax_gst', 'in-gst'],
    ['tally_prime', 'in-gst'],
    ['stripe_clean', 'dark-tech'],
    ['canva_studio', 'creative'],
    ['classic', 'eu-vat'],
    ['apple_clean', 'hk-no-tax'],
    ['retail', 'ch-sidebar'],
  ])('keeps rendering saved invoices that use the old ID %s', (oldId, current) => {
    expect(getInvoiceTemplate(oldId).id).toBe(current);
    expect(getTemplate(oldId).id).toBe(current);
  });

  it.each(['za-vat', 'nz-gst', 'mx-iva'])('keeps the retired design %s for saved invoices, but stops offering it', (id) => {
    expect(INVOICE_TEMPLATES.some((t) => t.id === id)).toBe(true);
    expect(TEMPLATES[id]).toBeUndefined();
  });

  it('prints the selected bank account, not just the first one', () => {
    const accounts = [
      { id: 'a', bankName: 'First Bank', accountNumber: '111', ifscOrRoutingCode: 'AAA' },
      { id: 'b', bankName: 'Second Bank', accountNumber: '222', ifscOrRoutingCode: 'BBB' },
    ];
    const display = { showBankDetails: true, showUpiId: false, showQrCode: false, showPaymentInstructions: true, showPaymentTerms: true };
    const doc = (selected: string[]) =>
      ({
        documentNumber: 'T-1',
        currency: 'INR',
        type: 'invoice',
        items: [],
        sender: { name: 'A' },
        client: { name: 'B' },
        paymentConfig: { bankAccounts: accounts, selectedBankAccountIds: selected, display },
      }) as any;
    expect(mapCanonicalDocumentToTemplateInv(doc(['b'])).payment.bankName).toBe('Second Bank');
    expect(mapCanonicalDocumentToTemplateInv(doc([])).payment.bankName).toBe('First Bank');
  });

  it('keeps paid templates paid under their old IDs', () => {
    expect(isTemplateAllowedForPlan('starter', 'stripe_clean')).toBe(false);
    expect(isTemplateAllowedForPlan('starter', 'cleartax_gst')).toBe(true);
  });

  it('provides sensible fallback for unknown template ID', () => {
    const tmpl = getTemplate('non_existent_id');
    expect(tmpl.id).toBe('modern');
    expect(tmpl.defaultTokens.primaryColor).toBe('#2563EB');
  });
});

describe('printed details', () => {
  const document = (overrides: object = {}) =>
    ({
      documentNumber: 'INV-1',
      currency: 'INR',
      type: 'invoice',
      issueDate: '2026-01-01',
      dueDate: '2026-01-31',
      items: [{ description: 'Label', quantity: 0, unitPrice: 100 }],
      sender: { name: 'A', address: { state: '27 - Maharashtra' } },
      client: { name: 'B', billingAddress: {} },
      ...overrides,
    }) as any;

  it('does not turn an empty quantity into 1', () => {
    expect(mapCanonicalDocumentToTemplateInv(document()).items[0].qty).toBe(0);
  });

  it('prints the original invoice number on a credit note, and no due date', () => {
    const inv = mapCanonicalDocumentToTemplateInv(
      document({ type: 'credit_note', documentNumber: 'CN-1', referenceNumber: 'INV-7' })
    );
    const html = renderInvoice(inv, 'credit-note');
    expect(html).toContain('INV-7');
    expect(html).not.toContain('Due Date');
  });

  const priced = (options: object = {}, overrides: object = {}) =>
    document({
      ...calculateDocument({
        currency: 'INR',
        items: [{ description: 'Chair', quantity: 3, unitPrice: 100, taxRate: 18 }],
        documentDiscountType: 'percentage',
        documentDiscountValue: 10,
        ...options,
      }),
      ...overrides,
    });
  const text = (doc: any) => renderInvoice(mapCanonicalDocumentToTemplateInv(doc), 'in-gst').replace(/<[^>]+>/g, '|');

  it('takes the extra discount off the item rows, so they match the totals', () => {
    const inv = mapCanonicalDocumentToTemplateInv(priced());
    expect(inv.items[0].calculated).toMatchObject({ taxable: 270, tax: 48.6, total: 318.6 });
    expect(text(priced())).not.toContain('₹354.00');
  });

  it('shows what is left to pay after the amount paid', () => {
    const html = text(priced({ amountPaid: 50 }));
    expect(html).not.toContain('Final payable amount');
    const order = ['Total amount', '₹318.60', 'Amount paid', '-₹50.00', 'Balance due', '₹268.60'];
    let from = html.indexOf('Total amount');
    for (const part of order) {
      const at = html.indexOf(part, from);
      expect(at, part).toBeGreaterThanOrEqual(from);
      from = at;
    }
    expect(text(priced())).toContain('Final payable amount');
  });

  it('shows a refund and what was kept after it', () => {
    const html = text(priced({ amountPaid: 600, refundedAmount: 281.4 }));
    expect(html).toMatch(/Refunded\|+₹281\.40/);
    expect(html).toMatch(/Net paid\|+-₹318\.60/);
    expect(text(priced({ amountPaid: 50 }))).not.toContain('Net paid');
  });

  it('prints as many decimals as the currency has', () => {
    const inCurrency = (currency: string) =>
      renderInvoice(
        mapCanonicalDocumentToTemplateInv(
          document({ currency, ...calculateDocument({ currency, items: [{ description: 'Pen', quantity: 1, unitPrice: 1.235, taxRate: 0 }] }) })
        ),
        getCurrencyTaxProfile(currency).defaultTemplateId
      );
    expect(inCurrency('KWD')).toContain('1.235');
    expect(inCurrency('KWD')).not.toMatch(/1\.24\b/);
  });

  it('does not call an estimate a tax invoice', () => {
    const html = text(document({ type: 'estimate', dueDate: '2026-02-01' }));
    expect(html).toMatch(/Valid until/i);
    expect(html).not.toMatch(/Tax Invoice Details|Original for recipient/i);
    expect(text(document())).toMatch(/Original for recipient/i);
  });

  it('never prints a wrong UPI ID', () => {
    const withUpi = (upiId: string) =>
      mapCanonicalDocumentToTemplateInv(
        document({ paymentConfig: { bankAccounts: [], upiId, display: { showBankDetails: true, showUpiId: true, showQrCode: true } } })
      ).payment.vpa;
    expect(withUpi('badupi')).toBeUndefined();
    expect(withUpi('shop@hdfcbank')).toBe('shop@hdfcbank');
  });

  it('names the tax ID by country, not by its length', () => {
    const labels = (currency: string, country: string) => {
      const inv = mapCanonicalDocumentToTemplateInv(
        document({
          currency,
          sender: { name: 'A', taxId: 'SHORT', address: { country } },
          client: { name: 'B', taxId: '27AAPFU0939F1ZV', billingAddress: { country } },
        })
      );
      return [inv.seller.taxIdLabel, inv.buyer.taxIdLabel];
    };
    expect(labels('INR', 'India')).toEqual(['GSTIN', 'GSTIN']);
    expect(labels('JPY', 'Japan')).toEqual(['Invoice Reg. No.', 'Invoice Reg. No.']);
  });

  it('does not print sample words for details that are still empty', () => {
    const html = text(document({ client: { name: '' }, items: [{ description: '', quantity: 1, unitPrice: 1 }] }));
    expect(html).not.toContain('Client Name');
    expect(html.match(/Item description/g)).toHaveLength(1);
  });

  it('never prints a hosting address on a free invoice', () => {
    expect(renderInvoice(mapCanonicalDocumentToTemplateInv(document()), 'in-gst')).not.toContain('vercel.app');
  });
});

describe('country templates', () => {
  it('links every country template to a currency whose usual design works with it', () => {
    const countryTemplates = Object.values(TEMPLATES).filter((template) => template.category === 'international');
    expect(countryTemplates.length).toBeGreaterThan(0);
    for (const template of countryTemplates) {
      const currency = TEMPLATE_CURRENCIES[template.id];
      expect(currency, template.id).toBeTruthy();
      expect(templateForCurrency(template.id, currency), template.id).toBe(template.id);
      expect(TEMPLATE_CURRENCIES[getCurrencyTaxProfile(currency).defaultTemplateId], template.id).toBe(currency);
    }
  });

  it('prints a unit price with more decimals than the currency in full', () => {
    const line = { description: 'Label', qty: 1000 };
    const print = (rate: number) => renderInvoice({ number: 'INV-1', currency: '$', locale: 'en-US', decimals: 2, items: [{ ...line, rate }] }, 'us-sales-tax');
    expect(print(0.125)).toContain('$0.125<');
    expect(print(5)).toContain('$5.00<');
  });

  it('swaps a country template when the currency changes, but not an any-currency design', () => {
    expect(templateForCurrency('sg-gst', 'INR')).toBe('in-gst');
    expect(templateForCurrency('in-gst', 'SGD')).toBe('sg-gst');
    expect(templateForCurrency('creative', 'SGD')).toBe('creative');
    expect(templateForCurrency('credit-note', 'JPY')).toBe('credit-note');
  });

  it.each([
    ['in-gst', 'INR'],
    ['us-sales-tax', 'USD'],
    ['uk-vat', 'GBP'],
    ['eu-vat', 'EUR'],
    ['ca-hst', 'CAD'],
    ['au-gst', 'AUD'],
    ['ae-vat', 'AED'],
    ['sg-gst', 'SGD'],
    ['jp-qualified', 'JPY'],
    ['ch-sidebar', 'CHF'],
  ])('correctly maps canonical document for country template %s (%s)', (templateId, currency) => {
    const doc = {
      id: `doc_${templateId}`,
      documentNumber: `INV-${currency}-1001`,
      currency,
      type: 'invoice',
      items: [
        {
          id: 'i1',
          description: 'Software Engineering Services',
          quantity: 1,
          unitPrice: 1000,
          taxRate: 10,
          lineGross: 1000,
          lineDiscount: 0,
          lineNet: 1000,
          taxAmount: 100,
          lineTotal: 1100,
        },
      ],
      sender: { name: 'Acme International Corp', taxId: 'TAX-001' },
      client: { id: 'c1', name: 'Global Client LLC' },
      summary: {
        subtotal: 1000,
        discountTotal: 0,
        taxableSubtotal: 1000,
        totalTax: 100,
        taxBreakdown: [{ rate: 10, taxableAmount: 1000, taxAmount: 100 }],
        grandTotal: 1100,
        amountPaid: 0,
        balanceDue: 1100,
      },
    } as any;

    const mapped = mapCanonicalDocumentToTemplateInv(doc);
    expect(mapped).toBeDefined();
    expect(mapped.number).toBe(`INV-${currency}-1001`);
    expect(mapped.items).toHaveLength(1);
    expect(mapped.calculatedTotals?.final).toBe(1100);

    const template = getInvoiceTemplate(templateId);
    expect(template).toBeDefined();
    const rendered = renderInvoice(mapped, templateId);
    expect(rendered).toBeDefined();
    expect(typeof rendered).toBe('string');
    expect(rendered.length).toBeGreaterThan(100);
  });
});
