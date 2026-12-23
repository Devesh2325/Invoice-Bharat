import { DocumentModel, findPaymentWithReference, formatCurrency, getDocumentProblems } from '@invoice/core';
import { toast } from '@/components/ui/use-toast';

/** Stops a download, print or share that would show wrong details, and says what to fix. */
export function checkDocumentIsReady(document: DocumentModel): boolean {
  const problems = getDocumentProblems(document);
  if (problems.length === 0) return true;
  toast({
    title: 'Please fix this first',
    description: problems.slice(0, 3).join(' '),
    variant: 'destructive',
  });
  return false;
}

/** Asks before recording a second payment with a reference that is already in use. */
export function confirmPaymentReference(documents: DocumentModel[], reference: string): boolean {
  const match = findPaymentWithReference(documents, reference);
  if (!match) return true;
  const amount = formatCurrency(match.payment.amount, match.currency);
  return window.confirm(
    `Reference "${reference.trim()}" is already used for a ${amount} payment on #${match.documentNumber} (${match.payment.paymentDate}). Record this payment as well?`
  );
}
