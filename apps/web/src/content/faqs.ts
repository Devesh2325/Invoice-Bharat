import { APP_CONFIG } from '@invoice/core';
import type { FaqEntry } from '@/lib/seo/schema';

import { FREE_LIMIT_CLARIFICATION, FREE_TEMPLATE_COUNT, TOTAL_TEMPLATE_COUNT } from '@/config/plans';

export const HOME_FAQS: FaqEntry[] = [
  {
    q: 'Can I create an invoice without signing up or creating an account?',
    a: `Yes, absolutely! You can immediately use ${APP_CONFIG.brandName} without signing in. Simply enter your bill-to details, line items, and taxes, and click Download PDF or Print. Anonymous drafts stay locally in your browser unless you create a Share link. Create a free account when you want cloud saved customer profiles, product catalogs, and invoice history.`,
  },
  {
    q: `How does Indian GST calculation work in ${APP_CONFIG.brandName}?`,
    a: `When billing in INR, ${APP_CONFIG.brandName} checks the supplier state and customer state. If both states match, it splits the tax into 50% CGST and 50% SGST. If they differ, it applies IGST. Note that ${APP_CONFIG.brandName} formats invoices and calculates math but does not file GST returns or issue NIC IRNs—always verify statutory details with your CA.`,
  },
  {
    q: 'What happens after I sign up for an account?',
    a: 'After signing up, you are guided through a simple 3-step company onboarding flow: set your legal trading name and currency, add your GSTIN / Tax ID and address, and choose your invoice prefix rules. Once complete, your dashboard is ready with customer management and payment tracking.',
  },
  {
    q: 'Can customers pay me via UPI through the invoice?',
    a: `Yes! When you input your UPI ID or VPA (e.g. yourname@upi), ${APP_CONFIG.brandName} encodes a scannable UPI QR code directly inside your browser onto the PDF. Customers on mobile or paper can scan it with GPay, PhonePe, Paytm, or BHIM to pay straight to your bank.`,
  },
  {
    q: `Can I remove the ${APP_CONFIG.brandName} watermark from my invoices?`,
    a: `Free invoices include a watermark and attribution link using our ${FREE_TEMPLATE_COUNT} free templates. Upgrading to Professional (₹799/mo) or Enterprise (₹2,499/mo) removes the watermark and unlocks all ${TOTAL_TEMPLATE_COUNT} templates.`,
  },
];

export const PAGE_FAQS: FaqEntry[] = [
  {
    q: 'Do I need an account to create an invoice?',
    a: 'No. You can create and download invoices straight away in your browser without signing in. Create a free account when you want to save customers, products, and cloud invoice history.',
  },
  {
    q: `Is ${APP_CONFIG.brandName} free and how does the 7-document limit work?`,
    a: `${FREE_LIMIT_CLARIFICATION.anonymousSummary} ${FREE_LIMIT_CLARIFICATION.signedInSummary} Paid plans start at ₹799/month (Professional) and ₹2,499/month (Enterprise).`,
  },
  {
    q: 'How is tax worked out?',
    a: 'Each currency has its own tax label and default rate, and you can change the rate on any line. In India, we also compare your state with your customer’s to split tax into CGST and SGST or charge IGST. You remain responsible for your tax filings, so please check invoices with your accountant if you are unsure.',
  },
  {
    q: 'How does the UPI QR code work in India?',
    a: 'Enter your UPI ID and payee name, and the invoice can show a QR code with the amount filled in. Your customer pays from their UPI app, and the money goes straight to your account.',
  },
  {
    q: 'Can I turn an estimate into an invoice?',
    a: 'Yes. Open the estimate and choose Convert to Invoice. The customer, items and prices carry over to a new invoice.',
  },
  {
    q: 'Can I add my logo and brand colours?',
    a: 'Yes. Upload your logo and choose your brand colour in the generator or in Brand Studio.',
  },
  {
    q: 'Where is my data stored?',
    a: 'Invoices created without an account are stored locally in your browser (IndexedDB/localStorage), unless you explicitly click Share Link to create a public share snapshot. Local browser drafts stay on that device and are lost if you clear your browser data, so download a copy of anything you need to keep.',
  },
];
