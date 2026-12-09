import type { TemplateGuide } from './template-guides-style';

export const INTL_TEMPLATE_GUIDES_A: Record<string, TemplateGuide> = {
  'in-gst': {
    id: 'in-gst',
    headline: 'India GST Tax Invoice Template Guide',
    whoItIsFor: [
      'The India GST template is built specifically for GST-registered MSMEs, startups, retailers, manufacturers, SaaS vendors, and agencies invoicing under India’s Goods and Services Tax Act. Unlike generic global layouts, it explicitly captures 15-digit GSTIN numbers, HSN/SAC tariff codes, Place of Supply with 2-digit Indian state codes, Reverse Charge declaration, and automatic CGST + SGST vs IGST column splitting.',
      'B2B buyers rely on complete GST tax invoices to claim Input Tax Credit (ITC) smoothly in GSTR-2B reconciliations. Using this format ensures every statutory tax breakdown row and INR paise round-off appears cleanly alongside an instant scan-to-pay UPI QR code.',
    ],
    mandatoryFields: [
      { label: '16-Character Consecutive Invoice Number', detail: 'Under Rule 46, must be unique per Financial Year (`April 1 – March 31`), max 16 characters, using letters, digits, `-` or `/` only.' },
      { label: 'Supplier & Buyer 15-Digit GSTIN', detail: 'Your registered legal/trade name, address, and GSTIN (plus client GSTIN for B2B buyers and state code for B2C).' },
      { label: 'Place of Supply (State Code)', detail: 'Compares Supplier State against Customer State (`27 - Maharashtra`, `29 - Karnataka`, etc.) to select CGST+SGST or IGST automatically.' },
      { label: 'HSN / SAC Code & UQC', detail: '4-to-6-digit HSN code for physical goods or 6-digit `99` SAC code for services on each line item row.' },
      { label: 'Taxable Value & Tax Split Columns', detail: 'Separate column summary showing Taxable Value, CGST %, SGST %, or IGST % totals plus optional rupee round-off.' },
      { label: 'UPI QR & Bank Remittance', detail: 'Bank Account Number + IFSC alongside a dynamic INR UPI QR code showing exact Balance Due.' },
    ],
    workedExample: {
      summary:
        'A SaaS engineering firm in Pune (`27 - Maharashtra`) invoices two clients at 18% GST (`SAC 998314`) for ₹50,000.00 consulting:',
      rows: [
        { item: 'Cloud Architecture Advisory (Intra-state Mumbai client `27`)', qty: '1', rate: '₹50,000.00', tax: '9% CGST + 9% SGST', total: '₹59,000.00' },
        { item: 'Cloud Architecture Advisory (Inter-state Bengaluru client `29`)', qty: '1', rate: '₹50,000.00', tax: '18% IGST', total: '₹59,000.00' },
      ],
      conclusion:
        'In both cases the client pays ₹59,000.00, while our calculation engine cleanly allocates ₹4,500 CGST + ₹4,500 SGST for intra-state Maharashtra and ₹9,000 IGST for inter-state Karnataka.',
    },
    taxNote: 'Note: This generator formats A4 PDFs and calculates GST math, but does not generate NIC e-Invoice IRNs or file GSTR returns. Verify e-invoicing turnover applicability and HSN digit rules with your CA.',
    faqs: [
      {
        q: 'Does this template automatically switch between CGST/SGST and IGST?',
        a: 'Yes! Set your supplier state and customer state using the verified Indian States dropdown, and the generator switches automatically between 50/50 CGST+SGST and 100% IGST.',
      },
      {
        q: 'Does it generate NIC e-Invoice IRNs for businesses above the ₹5 crore threshold?',
        a: 'No. Businesses mandated by CBIC to issue IRN-authenticated e-invoices must upload invoice JSON to the NIC Invoice Registration Portal (IRP) or via an authorized GSP.',
      },
      {
        q: 'Can I add a UPI QR code onto the India GST PDF?',
        a: 'Yes. Open Payment Settings, enter your UPI VPA and payee name, and enable Show QR Code to embed an NPCI-formatted QR directly on the invoice.',
      },
      {
        q: 'Is the India GST template free to use without sign-in?',
        a: 'Yes. You can create, preview, calculate taxes, and download PDFs free immediately without an account.',
      },
    ],
  },

  'au-gst': {
    id: 'au-gst',
    headline: 'Australia GST Tax Invoice Template Guide',
    whoItIsFor: [
      'The Australia GST template is structured for Australian sole traders, proprietary companies (Pty Ltd), contractors, and agencies registered for GST with the Australian Taxation Office (ATO). Designed in clean forest-green accents, it displays your Australian Business Number (ABN), AUD pricing, BSB and Account Number bank details, and 10% GST totals in line with standard ATO tax invoice expectations.',
      'For supplies of A$1,000 or more, Australian rules expect recipient identity and GST amounts to be clearly shown so registered businesses can claim Business Activity Statement (BAS) credits cleanly.',
    ],
    mandatoryFields: [
      { label: '"Tax Invoice" Prominent Title', detail: 'Invoices from GST-registered Australian suppliers should state "Tax Invoice" prominently at the top.' },
      { label: 'Supplier Identity & 11-Digit ABN', detail: 'Your trading/company name and valid 11-digit Australian Business Number.' },
      { label: 'Buyer Identity (For A$1,000+ Sales)', detail: 'Buyer legal name or ABN when total GST-inclusive sales reach or exceed A$1,000.' },
      { label: 'Date of Issue & Brief Item Description', detail: 'Clear issue date, line-item description, quantities, and unit prices in AUD.' },
      { label: 'GST Extent Clarification', detail: 'Clearly shows either the 10% GST component per line or explicit total price including GST.' },
      { label: 'Australian Bank BSB & Account Number', detail: 'Standard 6-digit BSB (`XXX-XXX`), Account Number, or PayID reference in payment instructions.' },
    ],
    workedExample: {
      summary:
        'A Melbourne digital marketing agency invoices an Adelaide retailer in AUD for monthly campaign management plus ad production at the standard 10% Australian GST rate:',
      rows: [
        { item: 'Search & Paid Social Retainer — April', qty: '1 Month', rate: 'A$2,400.00', tax: '10% GST', total: 'A$2,640.00' },
        { item: 'Display Banner Creative Suite', qty: '1 Set', rate: 'A$600.00', tax: '10% GST', total: 'A$660.00' },
      ],
      conclusion:
        'Net supply equals A$3,000.00, 10% GST adds A$300.00, and Total Payable (including GST) equals A$3,300.00, settled via EFT using BSB and Account Number.',
    },
    taxNote: 'If you are not registered for GST in Australia (e.g., turnover under the A$75,000 threshold), do not label documents "Tax Invoice" or charge 10% GST. Confirm BAS rules with your Australian tax agent.',
    faqs: [
      {
        q: 'Can I switch between tax-exclusive and tax-inclusive AUD pricing?',
        a: 'Yes! Use the Tax Mode option in the generator to mark unit prices as GST-inclusive when quoting consumer-facing retail figures, or tax-exclusive for B2B work.',
      },
      {
        q: 'Where do I enter my BSB and Account Number?',
        a: 'Open Payment Details in the invoice studio, select Australian Bank formatting, and enter your 6-digit BSB and Account Number.',
      },
      {
        q: 'What if I have an ABN but am not registered for GST?',
        a: 'Set tax rates to 0% or switch to the No Sales Tax layout and clearly note "No GST has been charged" so clients know why tax is zero.',
      },
    ],
  },

  'ca-hst': {
    id: 'ca-hst',
    headline: 'Canada GST/HST Invoice Template Guide',
    whoItIsFor: [
      'The Canada GST/HST template supports Canadian corporations, freelancers, agencies, and consultants billing in CAD across federal GST provinces (`5%` in Alberta, BC, etc.) as well as Harmonized Sales Tax (HST) provinces (`13%` in Ontario, `15%` in Atlantic Canada). Styled in clean indigo accents, it showcases your Canadian Business Number (`BN` / RT0001 program identifier) and tax totals clearly.',
      'Registered Canadian suppliers billing commercial clients must disclose sufficient details—especially on bills exceeding CAD $30 and CAD $150—so customers can claim Input Tax Credits (ITCs) cleanly with the CRA.',
    ],
    mandatoryFields: [
      { label: 'Supplier Name & 15-Char CRA GST/HST Account (`RT0001`)', detail: 'Trading name paired with your Business Number and `RT0001` GST/HST registration extension.' },
      { label: 'Invoice Date & Unique Serial Number', detail: 'Exact issue date and sequential reference ID for Canadian bookkeeping.' },
      { label: 'Recipient Name & Address', detail: 'Buyer name and destination province (essential to justify provincial 5%, 13%, or 15% tax rates).' },
      { label: 'Description & CAD Line Amounts', detail: 'Clear service/product names, quantities, rates, and whether each supply is taxable or zero-rated.' },
      { label: 'GST/HST Charged & Total Payable', detail: 'Separately states the tax rate and CAD tax amount added to net subtotal.' },
      { label: 'Canadian EFT / Interac / Direct Deposit Info', detail: 'Institution Number, Transit Number, Account Number, or Interac e-Transfer email in payment instructions.' },
    ],
    workedExample: {
      summary:
        'A Toronto software studio invoices an Ontario logistics business in CAD with 13% Ontario HST applied to engineering work:',
      rows: [
        { item: 'Custom Warehouse Barcode Integration', qty: '20 Hrs', rate: 'CA$125.00', tax: '13% HST', total: 'CA$2,825.00' },
        { item: 'QA & Staging Deployment Support', qty: '1 Fixed', rate: 'CA$500.00', tax: '13% HST', total: 'CA$565.00' },
      ],
      conclusion:
        'Taxable subtotal is CA$3,000.00, 13% HST adds CA$390.00, giving Total Payable CA$3,390.00 with Business Number clearly visible for CRA ITC verification.',
    },
    taxNote: 'Provincial place-of-supply rules (including QST in Quebec or PST in BC/SK/MB) differ from federal HST. Verify multi-tax provincial invoicing with your Canadian CPA.',
    faqs: [
      {
        q: 'Can I set 5% federal GST instead of 13% HST?',
        a: 'Yes! Adjust the line-item tax rate field directly to 5%, 13%, 15%, or 0% depending on the province of supply.',
      },
      {
        q: 'Where do Transit Number and Institution Number go?',
        a: 'Add your 3-digit Institution Number, 5-digit Transit Number, and Account Number in Payment Details or Payment Instructions.',
      },
      {
        q: 'Does this template work for USD cross-border billing to US clients?',
        a: 'Yes, you can switch currency to USD when billing US customers and set tax to 0% zero-rated export once confirmed by your accountant.',
      },
      {
        q: 'Do CRA small suppliers below CAD $30,000 collect GST/HST?',
        a: 'Typically small suppliers under the CRA threshold do not collect GST/HST unless voluntarily registered; set line item tax rates to 0% and omit an RT0001 tax number until registered.',
      },
    ],
  },

  'eu-vat': {
    id: 'eu-vat',
    headline: 'European Union (EU) VAT Invoice Template Guide',
    whoItIsFor: [
      'The EU VAT template is tailored for VAT-registered businesses across European Union member states billing domestic or cross-border transactions in EUR. Featuring classic slate serif typography, it displays supplier and customer VAT identification numbers (`DE...`, `FR...`, `NL...`, `IE...`), SEPA IBAN/BIC banking coordinates, and clear VAT rate totals per EU VAT Directive guidelines.',
      'Whether you invoice local clients at standard domestic VAT rates (such as 19% in Germany, 20% in France, or 21% in Netherlands/Spain) or reduced tiers, the clean EUR formatting keeps financial controllers happy.',
    ],
    mandatoryFields: [
      { label: 'Issue Date & Sequential Number', detail: 'Consecutive invoice serial number with zero gaps per member-state accounting rules.' },
      { label: 'Supplier & Customer VAT IDs', detail: 'Both parties full legal entity names, registered addresses, and country-prefixed VAT registration numbers.' },
      { label: 'Date of Supply (Tax Point)', detail: 'Date goods/services were supplied or advance received if different from invoice issue date.' },
      { label: 'Quantity, Nature of Supply & Unit Price', detail: 'Net unit price exclusive of VAT plus itemized quantities and any trade discounts.' },
      { label: 'Applied VAT Rate & Euro VAT Amount', detail: 'Explicit VAT percentage and EUR VAT amount broken down per applicable rate.' },
      { label: 'SEPA IBAN & BIC / SWIFT', detail: 'International Bank Account Number (`IBAN`) and Bank Identifier Code (`BIC`) for fee-free euro SEPA settlement.' },
    ],
    workedExample: {
      summary:
        'A Berlin SaaS consultancy invoices a domestic Munich enterprise in EUR at Germany’s standard 19% VAT rate:',
      rows: [
        { item: 'Cloud Migration Discovery Workshop', qty: '2 Days', rate: '€1,400.00', tax: '19% VAT', total: '€3,332.00' },
        { item: 'Terraform IaC Pipeline Setup', qty: '1 Sprint', rate: '€2,200.00', tax: '19% VAT', total: '€2,618.00' },
      ],
      conclusion:
        'Net taxable base is €5,000.00, 19% VAT adds €950.00, and Total Payable equals €5,950.00 payable via SEPA credit transfer referencing the invoice number.',
    },
    taxNote: 'Cross-border EU intra-community B2B supplies normally use 0% VAT with Reverse Charge wording instead of domestic VAT. Consult your European tax advisor or Steuerberater on cross-border rules.',
    faqs: [
      {
        q: 'When should I use EU VAT vs EU VAT (reverse charge)?',
        a: 'Use standard EU VAT for domestic sales within your own EU country (or non-VAT-registered B2C sales above OSS rules). Use EU VAT (reverse charge) for cross-border B2B services to a VAT-registered client in another EU country.',
      },
      {
        q: 'Can I change the default VAT rate from 19% or 20% to my country rate like 21% or 23%?',
        a: 'Yes! Line-item tax rates are completely editable so you can enter 21% (NL/ES/BE), 22% (IT), 23% (IE/PT/PL), or reduced VAT rates anytime.',
      },
      {
        q: 'Are IBAN and BIC formatting fields supported?',
        a: 'Yes. Open Payment Settings in the invoice builder to store your IBAN and SWIFT/BIC cleanly on every PDF.',
      },
    ],
  },

  'eu-reverse-charge': {
    id: 'eu-reverse-charge',
    headline: 'EU VAT (Reverse Charge) Invoice Template Guide',
    whoItIsFor: [
      'The EU VAT (reverse charge) template is designed specifically for cross-border B2B sales between businesses located in two different EU member states (for example, a French agency billing a Dutch company, or an Estonian startup billing a German GmbH). Under the EU VAT Directive reverse-charge mechanism, the supplier charges 0% VAT while placing responsibility for accounting for VAT onto the VAT-registered business customer.',
      'To qualify safely for 0% intra-EU B2B billing, invoices must display both your VAT ID and the client’s validated VIES VAT ID along with explicit "Reverse Charge" terminology.',
    ],
    mandatoryFields: [
      { label: 'Mandatory "Reverse Charge" Legend', detail: 'Clear text on the invoice stating "Reverse Charge — Buyer accounts for VAT under Article 196 / Council Directive 2006/112/EC".' },
      { label: 'Supplier VAT ID & Customer VIES VAT ID', detail: 'Both 2-letter country-prefixed EU VAT numbers clearly displayed in the Seller and Bill-To blocks.' },
      { label: 'Sequential Number & Issue Date', detail: 'Unique unbroken serial reference and date matching your EC Sales List (ZM / ESL) filing period.' },
      { label: 'Service/Goods Breakdown at 0% VAT', detail: 'Net itemized descriptions, quantities, and unit prices with tax explicitly set to 0%.' },
      { label: 'Total Net Payable (Excl. VAT)', detail: 'Grand total equals net taxable amount with €0.00 VAT collected by the supplier.' },
      { label: 'SEPA IBAN & BIC Details', detail: 'Cross-border EUR wire details for smooth SEPA bank reconciliation.' },
    ],
    workedExample: {
      summary:
        'An Amsterdam UX agency (`NL001234567B01`) invoices a Paris SaaS customer (`FR12345678901`) in EUR under EU B2B Reverse Charge:',
      rows: [
        { item: 'Product Design Retainer — April 2026', qty: '1 Month', rate: '€4,500.00', tax: '0% (RC)', total: '€4,500.00' },
        { item: 'Usability Testing Sessions (10 Participants)', qty: '1 Package', rate: '€1,500.00', tax: '0% (RC)', total: '€1,500.00' },
      ],
      conclusion:
        'Net amount is €6,000.00, supplier-charged VAT is €0.00 (Reverse Charge applied), and client pays €6,000.00 while self-assessing French VAT in their return.',
    },
    taxNote: 'Always validate your client’s VAT number on the official European Commission VIES portal prior to issuing a 0% reverse-charge invoice, and confirm EC Sales List filing deadlines with your accountant.',
    faqs: [
      {
        q: 'Can I apply reverse charge if my EU customer is a consumer without a VAT number?',
        a: 'No. Reverse charge B2B 0% billing strictly requires a valid B2B VAT identification number (unless specific OSS exemptions apply). Verify the customer status first.',
      },
      {
        q: 'What if an Indian or US freelancer bills an EU company—do I use this template?',
        a: 'Non-EU businesses normally follow their own home country export invoice layout (e.g., Modern Clean or India GST LUT export), though some EU clients appreciate a brief reverse-charge reference note.',
      },
      {
        q: 'Why is EU VAT (reverse charge) on a paid tier?',
        a: 'Specialized cross-border compliance layouts are part of our Pro & Enterprise plans inside signed-in workspaces.',
      },
    ],
  },

  'jp-qualified': {
    id: 'jp-qualified',
    headline: 'Japan Qualified Invoice (Tekikaku Seikyusho) Template Guide',
    whoItIsFor: [
      'The Japan Qualified Invoice template is tailored for Japanese businesses, sole proprietors, and agencies participating in Japan’s Qualified Invoice System (Tekikaku Seikyusho Hozon Hoshiki / インボイス制度) administered by the National Tax Agency (NTA). Styled in crisp crimson highlights, it accommodates the mandatory `T` + 13-digit Qualified Invoice Issuer Registration Number and multi-rate JPY consumption tax summary (`10%` standard rate and `8%` reduced rate).',
      'Since Japan introduced the Qualified Invoice System, registered B2B buyers rely on invoices carrying your valid `T`-prefixed registration ID and exact yen tax rounding to retain consumption tax credits.',
    ],
    mandatoryFields: [
      { label: 'T + 13-Digit Registration Number', detail: 'Your official NTA Qualified Invoice Issuer ID formatted as `T1234567890123` prominently shown in the Seller block.' },
      { label: 'Issuer Name & Buyer Recipient Name', detail: 'Full registered corporate/sole-trader name plus buyer company name (`御中` / To).' },
      { label: 'Transaction Date & Sequential Invoice ID', detail: 'Exact delivery/billing date and document identifier for accounting retention.' },
      { label: 'JPY Line Descriptions & Tax Rate Labels', detail: 'Zero-decimal JPY amounts clearly separating 10% standard items from 8% reduced-rate items (if applicable).' },
      { label: 'Consumption Tax Subtotal by Rate', detail: 'Clear summary of net total and exact 10% (or 8%) consumption tax calculation.' },
      { label: 'Japanese Bank Furikomi Details', detail: 'Bank name, branch code, account type (`普通` / `当座`), account number, and Katakana payee name.' },
    ],
    workedExample: {
      summary:
        'A Tokyo software agency (`T1234567890123`) bills an Osaka manufacturing client in JPY at the standard 10% Japanese consumption tax rate:',
      rows: [
        { item: 'Cloud ERP Connector Development', qty: '1', rate: '¥300,000', tax: '10%', total: '¥330,000' },
        { item: 'Monthly Operations Support Plan', qty: '1', rate: '¥50,000', tax: '10%', total: '¥55,000' },
      ],
      conclusion:
        'Taxable subtotal totals ¥350,000, 10% consumption tax adds ¥35,000 (formatted strictly with zero decimal places for JPY), bringing final payable amount to ¥385,000.',
    },
    taxNote: 'Japan requires strict once-per-invoice-per-tax-rate rounding rules for consumption tax. Verify 8% reduced-rate mixed billing and electronic retention (`電子帳簿保存法`) compliance with your licensed Zeirishi (税理士 / Japanese tax accountant).',
    faqs: [
      {
        q: 'Does this template automatically format JPY with zero decimal places?',
        a: 'Yes! Selecting JPY currency sets decimal precision to 0 across line rates, taxes, and final payable totals.',
      },
      {
        q: 'Where do I enter my T + 13-digit Registration Number?',
        a: 'Enter your `T1234567890123` ID inside the Tax ID / Registration field in your sender profile or brand settings.',
      },
      {
        q: 'Is Japan Qualified Invoice free to try?',
        a: 'Yes! Japan Qualified Invoice is unlocked in our free template set so you can customize and preview it without signing up.',
      },
    ],
  },
};
