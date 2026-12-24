import { DocumentModel, formatCurrency } from '@invoice/core';
import { siteConfig } from '@/config/site';
import { getDocumentTitle } from './document-title';

/** What the customer still has to do about this document, in one or two sentences. */
function describeAmount(doc: DocumentModel): string {
  const { summary, currency, type, dueDate } = doc;
  const total = formatCurrency(summary.grandTotal, currency);
  const refunded = Number(summary.refundedAmount) || 0;

  if (type === 'receipt') return `Amount received: ${total}.`;
  if (type === 'credit_note') return `Amount credited: ${total}.`;
  if (type === 'estimate' || type === 'purchase_order') {
    return `Total: ${total}.${type === 'estimate' && dueDate ? ` Valid until: ${dueDate}.` : ''}`;
  }
  if (refunded > 0) {
    return `Total: ${total}. Refunded to you: ${formatCurrency(refunded, currency)}.${
      summary.balanceDue > 0 ? ` Balance due: ${formatCurrency(summary.balanceDue, currency)}.` : ''
    }`;
  }
  if (summary.balanceDue <= 0) return `Total: ${total}. It is paid in full, thank you.`;
  const due = dueDate ? ` Due date: ${dueDate}.` : '';
  return summary.amountPaid > 0
    ? `Balance due: ${formatCurrency(summary.balanceDue, currency)} of ${total}.${due}`
    : `Amount due: ${total}.${due}`;
}

/** The messages sent with a share link. They go to customers, so they are always in English. */
export function buildShareMessages(doc: DocumentModel, url: string) {
  const title = `${getDocumentTitle(doc).split(' / ')[0]} ${doc.documentNumber}`;
  const senderName = doc.sender?.name || siteConfig.brandName;
  const greetingName = doc.client?.name ? ` ${doc.client.name}` : '';
  const amount = describeAmount(doc);
  const text = `Hello${greetingName}, here is ${title} from ${senderName}. ${amount}`;
  return {
    subject: `${title} from ${senderName}`,
    /** Without the link, for apps that add it themselves. */
    text,
    textWithLink: `${text} View it here: ${url}`,
    emailBody: `${greetingName ? `Dear${greetingName}` : 'Hello'},\n\nHere is ${title}.\n${amount}\n\nView or download it here: ${url}\n\nThank you for your business!\n${senderName}`,
  };
}
