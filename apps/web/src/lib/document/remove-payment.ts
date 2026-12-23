import { TenantApi } from '@invoice/api';
import { DocumentModel, PaymentRecord, formatCurrency } from '@invoice/core';
import { toast } from '@/components/ui/use-toast';

/** Asks first, then removes a payment that was recorded by mistake. Returns the updated document if it was removed. */
export async function removePayment(
  tenantId: string,
  doc: DocumentModel,
  payment: PaymentRecord
): Promise<DocumentModel | null> {
  const amount = formatCurrency(payment.amount, doc.currency);
  const reference = payment.reference ? `, reference "${payment.reference}"` : '';
  const question = `Remove the ${amount} payment from ${payment.paymentDate}${reference} on #${doc.documentNumber}? Only do this if it was entered by mistake. If you returned the money, record a refund instead.`;
  if (!window.confirm(question)) return null;
  try {
    const updated = await TenantApi.removePayment(tenantId, doc.id, payment.id);
    if (!updated) throw new Error('Please reload the page and try again.');
    toast({ title: 'Payment removed', description: `${amount} on #${doc.documentNumber}` });
    return updated;
  } catch (err: any) {
    toast({ title: 'Payment not removed', description: err?.message || 'Please try again.', variant: 'destructive' });
    return null;
  }
}
