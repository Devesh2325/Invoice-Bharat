export interface TemplateFaq {
  q: string;
  a: string;
}

export interface TemplateGuide {
  id: string;
  headline: string;
  whoItIsFor: string[];
  mandatoryFields: { label: string; detail: string }[];
  workedExample: {
    summary: string;
    rows: { item: string; qty: string; rate: string; tax: string; total: string }[];
    conclusion: string;
  };
  taxNote?: string;
  faqs: TemplateFaq[];
}

export const STYLE_AND_DOC_TEMPLATE_GUIDES: Record<string, TemplateGuide> = {
  modern: {
    id: 'modern',
    headline: 'Modern Clean Invoice Template Guide',
    whoItIsFor: [
      'The Modern Clean template is built for solo consultants, SaaS startups, software studios, tradespeople, and multi-currency service providers who want an uncluttered, legible billing layout without heavy decorative borders. Its balanced two-column header keeps your company name, business address, logo, and invoice metadata aligned at a glance so accounts-payable teams never miss the invoice number or payment due date.',
      'Unlike region-locked statutory layouts, Modern Clean works smoothly in any of our 11 supported currencies—whether you are invoicing a local business in INR or sending an international contractor bill in USD, EUR, or GBP. Neutral contrast typography also ensures the printed A4 page stays crisp even on monochrome office laser printers.',
    ],
    mandatoryFields: [
      { label: 'Invoice Number & Dates', detail: 'A unique consecutive serial ID, the issue date, and an explicit payment due date (e.g., Net 15 or Net 30) so corporate approvers can schedule settlement.' },
      { label: 'Supplier Identity', detail: 'Your trading name, registered address, contact email, and Tax ID (GSTIN, VAT, EIN, or PAN where applicable).' },
      { label: 'Client Billing Block', detail: 'Buyer legal name, billing street/city/postal code, and recipient tax ID when claiming B2B input credits.' },
      { label: 'Itemized Line Table', detail: 'Each product or service row showing description, quantity, unit price, optional line discount, tax percentage, and calculated subtotal.' },
      { label: 'Payment Terms & Bank Block', detail: 'Clear remittance details (bank account, IFSC/IBAN/routing, or UPI QR code when billing in INR) so clients know exactly where to pay.' },
      { label: 'Notes & Authorised Signatory', detail: 'Brief closing appreciation or contractual reference such as Statement of Work (SOW) or Purchase Order ID.' },
    ],
    workedExample: {
      summary:
        'Suppose a freelance product designer in Mumbai bills a Singapore startup in USD using Modern Clean for two deliverables with zero cross-border tax added as an exported digital service:',
      rows: [
        { item: 'Design System Audit & Token Architecture', qty: '1 Project', rate: '$1,200.00', tax: '0%', total: '$1,200.00' },
        { item: 'Interactive Component Prototype (Figma)', qty: '12 Hrs', rate: '$75.00', tax: '0%', total: '$900.00' },
      ],
      conclusion:
        'With subtotal $2,100.00 and 0% tax applied (confirmed against export documentation), the grand total reads $2,100.00 due in 14 days, accompanied by SWIFT/wire remittance details at the bottom.',
    },
    taxNote: 'Tax treatment for cross-border exports or local sales varies by jurisdiction. Verify applicable GST/VAT rules with your Chartered Accountant or tax advisor.',
    faqs: [
      {
        q: 'Can I use the Modern Clean template for Indian GST invoices?',
        a: 'Yes, you can turn on tax fields and INR currency anytime, though businesses needing statutory HSN/SAC codes and explicit CGST/SGST vs IGST column splits often prefer our dedicated India GST layout.',
      },
      {
        q: 'Is Modern Clean free to download without creating an account?',
        a: 'Yes. Modern Clean is included in the free template tier. Anonymous visitors receive a subtle watermark on PDFs and share pages; paid plans remove the watermark cleanly.',
      },
      {
        q: 'Can I customize the blue accent bar to match my brand?',
        a: 'Yes. Inside the invoice studio toolbar, select any brand swatch color or enter a custom hex accent and upload your logo PNG/JPEG before exporting.',
      },
      {
        q: 'Does changing currency change rounding precision automatically?',
        a: 'Yes. Selecting JPY automatically shifts formatting to zero decimals while INR, USD, EUR, and GBP retain two decimal places, with optional nearest-integer round-off.',
      },
    ],
  },

  creative: {
    id: 'creative',
    headline: 'Studio Creative Bold Invoice Template Guide',
    whoItIsFor: [
      'Studio Creative Bold is tailored for design agencies, video production houses, photography studios, architecture practices, and boutique digital consultancies whose documents serve as an extension of their visual identity. Featuring an expressive full-width header color band and clean typographic hierarchy, it elevates routine billing into a cohesive brand touchpoint without sacrificing tabular accounting clarity.',
      'Agencies often bill structured retainers alongside variable pass-through production expenses, and Creative Bold keeps milestone breakdowns easy for brand managers and procurement leads to verify. The color band automatically adapts to any custom studio brand hex code you choose in the editor.',
    ],
    mandatoryFields: [
      { label: 'Distinct Brand Header', detail: 'Studio logo, bold title banner showing document type, and primary contact email or studio website for billing questions.' },
      { label: 'Client & Project Reference', detail: 'Client legal name, attention contact, billing address, and project/PO reference code so marketing teams match invoices quickly.' },
      { label: 'Issue & Milestone Due Dates', detail: 'Exact issue date and payment deadline aligned with contract milestones (e.g., 50% Kickoff or Final Delivery Net 15).' },
      { label: 'Itemized Scope Lines', detail: 'Clear milestone descriptions, quantities or day rates, unit pricing, and tax percentage applied per line item.' },
      { label: 'Subtotal, Tax & Total Due', detail: 'Unambiguous pre-tax total, calculated tax breakdown, any advance deposit already credited, and final balance due.' },
      { label: 'Payment Method Instructions', detail: 'Bank transfer details (IBAN, IFSC, or ACH routing) and scannable UPI QR code for Indian studio retainers.' },
    ],
    workedExample: {
      summary:
        'A boutique video production studio in Bengaluru (`29 - Karnataka`) bills an agency client in the same state for an ad film production sprint with 18% GST:',
      rows: [
        { item: '2-Day Commercial Shoot & Director Crew', qty: '1 Package', rate: '₹95,000.00', tax: '18%', total: '₹1,12,100.00' },
        { item: 'Color Grading & Sound Mastering', qty: '1 Deliverable', rate: '₹35,000.00', tax: '18%', total: '₹41,300.00' },
      ],
      conclusion:
        'Subtotal before tax is ₹1,30,000.00. Adding ₹11,700.00 CGST (9%) and ₹11,700.00 SGST (9%) gives ₹1,53,400.00 total. If ₹50,000.00 advance was collected earlier, Balance Due displays ₹1,03,400.00.',
    },
    taxNote: 'Verify service SAC codes (such as 999613 for audiovisual production) and applicable GST splits with your Chartered Accountant or tax advisor.',
    faqs: [
      {
        q: 'Will the bright color band use too much ink when printed?',
        a: 'Modern color laser and inkjet printers handle the solid header cleanly; if your clients print frequently on black-and-white printers, consider choosing a darker slate or navy swatch or using Modern Clean.',
      },
      {
        q: 'Can I use Studio Creative Bold for estimates before invoicing?',
        a: 'Yes. Switch the document type selector to Estimate at the top of the editor to turn the header into an Estimate while preserving your studio colors and branding.',
      },
      {
        q: 'Are deposits or partial payments supported on this layout?',
        a: 'Yes. Enter an Amount Paid or record a partial payment in the editor and the summary block will automatically subtract it to highlight remaining Balance Due.',
      },
      {
        q: 'Is Studio Creative Bold included on the free plan?',
        a: 'Yes. You can customize, preview, and download it immediately without signing in.',
      },
    ],
  },

  'dark-tech': {
    id: 'dark-tech',
    headline: 'Dark Mode Tech Invoice Template Guide',
    whoItIsFor: [
      'Dark Mode Tech is designed for DevOps consultancies, cybersecurity researchers, AI engineering boutiques, game developers, and SaaS API vendors sending digital-first invoices that are predominantly reviewed on screen rather than filed on paper. Set on deep charcoal canvas with sharp lime highlights and tabular monospace figures, numbers align vertically down to the decimal place.',
      'Software and infrastructure teams appreciate how monospaced numeric columns make hourly engineering logs, cloud compute reimbursements, and multi-tier retainers easy to scan inside PDF viewers, Slack channels, or developer finance portals.',
    ],
    mandatoryFields: [
      { label: 'Monospace Invoice ID & Sprint Period', detail: 'Sequential document identifier plus billing cycle notes (e.g., Sprint 14 / Cloud Retainer — April 2026).' },
      { label: 'Vendor Legal Name & Tax Registration', detail: 'Consultancy name, jurisdiction address, and active tax registration (EIN, VAT, GSTIN, or UEN).' },
      { label: 'Client Organization Details', detail: 'Client legal entity name, AP contact email, and shipping/billing location.' },
      { label: 'Technical Line Items', detail: 'Role, hour count or server cluster unit, hourly/unit rate, discount if offered, and applicable tax percentage.' },
      { label: 'Currency & Exact Total Payable', detail: 'Clearly labeled ISO currency code (USD, EUR, INR, SGD, GBP) alongside net subtotal, tax, and balance due.' },
      { label: 'Payment Routing / Wire Block', detail: 'Digital settlement details such as ACH routing, IBAN/BIC, IFSC, or UPI payment reference.' },
    ],
    workedExample: {
      summary:
        'A cybersecurity consultancy bills a London fintech company in GBP for a smart-contract and API penetration audit at 20% UK VAT:',
      rows: [
        { item: 'API Security Audit & Threat Modeling', qty: '24 Hrs', rate: '£150.00', tax: '20%', total: '£4,320.00' },
        { item: 'Executive Remediation Walkthrough Report', qty: '1 Fixed', rate: '£800.00', tax: '20%', total: '£960.00' },
      ],
      conclusion:
        'Net fees equal £4,400.00, 20% VAT adds £880.00, and total payable equals £5,280.00 due Net 15 via Faster Payments Sort Code and Account Number.',
    },
    taxNote: 'Cross-border digital and B2B consulting tax rules (such as VAT reverse charge or zero-rated software export) depend on residency and registration. Verify with your tax advisor.',
    faqs: [
      {
        q: 'Why is Dark Mode Tech marked as a Pro template?',
        a: 'Dark Mode Tech belongs to our Pro template collection alongside specialized EU reverse-charge and standalone adjustment formats. Signed-in Pro and Enterprise workspaces unlock it across dashboard and web downloads.',
      },
      {
        q: 'Is Dark Mode Tech good for clients who print paper copies?',
        a: 'Because it uses a dark background surface, printing on physical office paper consumes heavy toner. We recommend Dark Mode Tech mainly for electronic PDF workflows and screen review.',
      },
      {
        q: 'Can I still switch the lime highlight accent color?',
        a: 'Yes, the primary accent swatch remains customizable in the studio toolbar while preserving dark surface contrast and monospace numeric alignment.',
      },
    ],
  },

  'hk-no-tax': {
    id: 'hk-no-tax',
    headline: 'No Sales Tax Invoice Template Guide',
    whoItIsFor: [
      'The No Sales Tax template is crafted for businesses operating in zero-VAT/no-sales-tax jurisdictions such as Hong Kong SAR, Delaware or Oregon services billing without state sales tax, and small businesses worldwide whose aggregate turnover falls below mandatory GST or VAT registration thresholds. Its classic serif centering gives formal authority without cluttering the table with empty 0% tax columns.',
      'By omitting GST/VAT split columns when no indirect tax is collected, buyers are never confused into thinking tax was accidentally left blank—making it ideal for unregistered Indian freelancers, cross-border B2B consulting invoices exempt from local sales tax, and Hong Kong trading firms.',
    ],
    mandatoryFields: [
      { label: 'Plain "Invoice" Header', detail: 'Ensure the document is titled Invoice (never "Tax Invoice" unless you hold a valid tax registration certificate permitting tax collection).' },
      { label: 'Unique Invoice Serial & Issue Date', detail: 'Consecutive reference code (e.g., INV-2026-009) and issue/due dates for clear ledger aging.' },
      { label: 'Issuer Legal Identity & Registration', detail: 'Company name or sole proprietor name, business address, and Business Registration Number (BRN in Hong Kong) or PAN (in India for TDS).' },
      { label: 'Recipient Name & Address', detail: 'Full name or legal entity name of the customer, billing address, and PO number if supplied.' },
      { label: 'Clear Description, Quantity & Rate', detail: 'Itemized services or goods with unit rates, optional discount, shipping charges, and clean line amounts.' },
      { label: 'Payment Instructions & Exemption Note', detail: 'Bank wire/FPS/PayMe or local transfer details plus a brief declaration if unregistered under GST/VAT thresholds.' },
    ],
    workedExample: {
      summary:
        'A Hong Kong supply-chain advisory firm invoices an apparel buyer in HKD using No Sales Tax for sourcing inspection:',
      rows: [
        { item: 'Factory Quality Audit & Pre-Shipment Inspection', qty: '3 Days', rate: 'HK$4,200.00', tax: '—', total: 'HK$12,600.00' },
        { item: 'Sample Courier & Handling Pass-Through', qty: '1 Lot', rate: 'HK$950.00', tax: '—', total: 'HK$950.00' },
      ],
      conclusion:
        'With zero indirect tax added, Subtotal equals HK$13,550.00 and Total Payable equals HK$13,550.00, payable via local bank transfer or FPS.',
    },
    taxNote: 'If you cross statutory turnover limits for GST or VAT in your country, stop using No Sales Tax layouts immediately and consult your Chartered Accountant or tax advisor.',
    faqs: [
      {
        q: 'Can Indian freelancers below the ₹20 lakh GST threshold use this template?',
        a: 'Yes! When you are not GST-registered, it is safer to send a clean non-tax Invoice showing your PAN for TDS rather than a "Tax Invoice" layout with empty GSTIN boxes.',
      },
      {
        q: 'Are hidden tax rows automatically disabled here?',
        a: 'Yes, No Sales Tax hides tax rate clutter by default while preserving optional shipping, extra charges, and discount fields.',
      },
      {
        q: 'What if I later register for GST or VAT?',
        a: 'You can switch templates in one click inside the generator toolbar or upgrade your workspace default to India GST, UK VAT, or EU VAT.',
      },
    ],
  },

  proforma: {
    id: 'proforma',
    headline: 'Proforma Invoice Template Guide',
    whoItIsFor: [
      'The Proforma Invoice template is built for exporters, wholesalers, B2B equipment suppliers, and project-based agencies that require advance deposit approval, buyer Purchase Order processing, or customs valuation paperwork before goods actually ship or final tax liability crystallizes. A bold amber badge explicitly labels the page "Not a tax invoice" so finance teams never book it prematurely in tax registers.',
      'Unlike an informal Estimate, a Proforma Invoice captures exact banking instructions, projected tax, shipping terms, and payment schedules once commercial terms are agreed in principle.',
    ],
    mandatoryFields: [
      { label: '"Proforma Invoice" & Non-Tax Notice', detail: 'Clear title and explicit wording stating the document is preliminary and does not serve for Input Tax Credit claims.' },
      { label: 'Distinct Proforma Sequence (`PRO-`)', detail: 'Separate serial numbering from your final statutory Tax Invoices so canceled advance orders never create gaps in your official tax ledger.' },
      { label: 'Seller & Buyer Details', detail: 'Exporter/supplier trading name, address, and Tax ID paired with buyer company details and delivery destination.' },
      { label: 'Estimated Delivery & Shipping Terms', detail: 'Projected dispatch timeframe, Incoterms or freight estimate, and payment deposit requirements (e.g., 50% advance).' },
      { label: 'Proposed Line Items & Estimated Tax', detail: 'Quantities, unit prices, HSN/tariff codes (vital for customs clearance), and estimated tax calculation.' },
      { label: 'Advance Payment Bank / UPI Details', detail: 'Exact wire or UPI account details where the buyer sends the booking deposit prior to shipment.' },
    ],
    workedExample: {
      summary:
        'An industrial packaging manufacturer in Gujarat (`24 - Gujarat`) issues a Proforma Invoice to a food brand in Maharashtra (`27 - Maharashtra`) to release a 50% production deposit:',
      rows: [
        { item: 'Custom Printed Stand-Up Pouches (HSN 392329)', qty: '10,000 NOS', rate: '₹8.50', tax: '18%', total: '₹1,00,300.00' },
        { item: 'Rotogravure Cylinder Tooling Setup', qty: '1 Set', rate: '₹15,000.00', tax: '18%', total: '₹17,700.00' },
      ],
      conclusion:
        'Estimated taxable value is ₹1,00,000.00 plus 18% inter-state IGST (₹18,000.00) = ₹1,18,000.00 gross total. Buyer pays 50% advance (₹59,000.00), after which seller ships goods and issues a final Tax Invoice.',
    },
    taxNote: 'Receiving advances for services in India can trigger GST liability at the time of receipt even before issuing the final Tax Invoice. Always verify advance-payment GST timing with your CA.',
    faqs: [
      {
        q: 'Can my customer claim GST Input Tax Credit (ITC) using a Proforma Invoice?',
        a: 'No. Under Indian GST and global VAT rules, a Proforma Invoice is strictly preliminary and cannot be used to claim ITC or audit deductions. Always follow up with a final Tax Invoice.',
      },
      {
        q: 'Should Proforma Invoices share numbers with my regular invoices?',
        a: 'No. Always maintain a separate prefix such as PRO-2026-001 so your final Tax Invoice sequence stays sequential if a buyer walks away.',
      },
      {
        q: 'What happens when the client approves and I deliver the order?',
        a: 'Duplicate or convert the saved document in the studio, switch the document type to Invoice, choose your Tax Invoice layout, record the deposit paid, and issue your final invoice.',
      },
    ],
  },

  'credit-note': {
    id: 'credit-note',
    headline: 'Credit Note Template Guide',
    whoItIsFor: [
      'The Credit Note template is essential for businesses handling returned merchandise, post-sale volume rebates, milestone fee reductions, or correcting overcharged GST/VAT invoices cleanly without silently altering already-filed accounting documents. Styled with high-contrast crimson accents and clear reference metadata, it signals immediately to AP teams that the document lowers a prior receivable.',
      'Maintaining separate Credit Notes protects both buyer and supplier during financial audits and GST/VAT reconciliations, tying every tax reversal back to the original Tax Invoice serial number.',
    ],
    mandatoryFields: [
      { label: '"Credit Note" Heading & Serial (`CN-`)', detail: 'Distinct sequential document number separate from your Tax Invoice sequence (e.g., CN/26-27/0012).' },
      { label: 'Original Invoice Reference Number & Date', detail: 'Mandatory cross-reference to the specific previously issued Tax Invoice being credited or partially reversed.' },
      { label: 'Supplier & Buyer Tax IDs', detail: 'Both businesses legal names, addresses, state codes, and GSTIN/VAT IDs matching the original invoice.' },
      { label: 'Reason for Adjustment', detail: 'Explicit explanation such as Returned Goods, Quantity Shortage, Post-Sale Discount, or Rate Correction.' },
      { label: 'Credited Line Items & Tax Split', detail: 'Exact taxable value reduction paired with reversed CGST+SGST, IGST, or VAT matching the original invoice tax rule.' },
      { label: 'Authorised Signature', detail: 'Signatory confirmation authorizing the ledger credit or refund settlement.' },
    ],
    workedExample: {
      summary:
        'A Mumbai electronics distributor (`27 - Maharashtra`) issues a Credit Note after a local retailer returns 3 defective monitors from original Tax Invoice `#INV/26-27/0210`:',
      rows: [
        { item: '27" 4K IPS Monitor — Returned Defective Units', qty: '3 NOS', rate: '₹18,000.00', tax: '18%', total: '₹63,720.00' },
      ],
      conclusion:
        'Credited taxable value is ₹54,000.00 plus reversed CGST (9% = ₹4,860.00) and SGST (9% = ₹4,860.00), reducing the client balance owed by ₹63,720.00.',
    },
    taxNote: 'Indian GST Section 34 imposes statutory deadlines (linked to November 30 following the financial year-end or annual return filing) for adjusting output tax via Credit Notes. Confirm cutoff rules with your CA.',
    faqs: [
      {
        q: 'Why should I issue a Credit Note instead of editing the old PDF invoice?',
        a: 'Once a client has received or recorded an invoice in their GST/VAT books, silently editing the PDF breaks audit trails and GSTR-2B matching. A Credit Note records an auditable adjustment.',
      },
      {
        q: 'Can a Credit Note adjust only part of an invoice?',
        a: 'Yes. Enter only the returned units or discount difference (not the full original items unless the entire invoice is being canceled).',
      },
      {
        q: 'When should I choose a Debit Note instead of a Credit Note?',
        a: 'Use a Debit Note when you under-billed price, quantity, or tax on an earlier Tax Invoice and need to increase the customer balance owed.',
      },
    ],
  },

  quotation: {
    id: 'quotation',
    headline: 'Quotation & Estimate Template Guide',
    whoItIsFor: [
      'The Quotation / Estimate template helps contractors, service agencies, manufacturers, and B2B vendors present transparent, itemized pricing proposals before work begins. With dedicated Valid-Until expiration dates and clear scope notes, buyers know exactly what is included in your price and how long the quoted rates stay guaranteed against material or currency changes.',
      'Once a client accepts your estimate, you do not need to re-type anything: converting an approved quote into a final Tax Invoice inside the generator carries every customer detail and line item directly forward.',
    ],
    mandatoryFields: [
      { label: '"Quotation" or "Estimate" Title & ID (`EST-`)', detail: 'Distinct estimate reference code separate from tax invoices so pending proposals never distort revenue metrics.' },
      { label: 'Quote Date & Valid-Until Expiration', detail: 'Clear expiry deadline (such as Valid for 15 Days) protecting your business if supplier costs fluctuate later.' },
      { label: 'Vendor & Prospect Details', detail: 'Your trading name, contact details, and prospect company name, attention contact, and location.' },
      { label: 'Structured Scope & Assumptions', detail: 'Line-by-line deliverables, unit prices, quantities, estimated discounts, and any shipping/travel allowances.' },
      { label: 'Estimated Applicable Taxes', detail: 'Projected GST, VAT, or sales tax rates so buyers budget total cash outflow accurately.' },
      { label: 'Acceptance & Payment Milestones', detail: 'Brief terms specifying deposit requirements, revision limits, and delivery timeline upon approval.' },
    ],
    workedExample: {
      summary:
        'An architectural interiors firm submits an office fit-out Quotation to a commercial tenant in Delhi (`07 - Delhi`) valid for 21 days:',
      rows: [
        { item: 'Modular Workstation Fabrication & Installation', qty: '12 Seats', rate: '₹14,000.00', tax: '18%', total: '₹1,98,240.00' },
        { item: 'Acoustic Glass Partition Supply & Fit', qty: '180 SqFt', rate: '₹1,100.00', tax: '18%', total: '₹2,33,640.00' },
      ],
      conclusion:
        'Total quoted taxable value is ₹3,66,000.00 plus estimated 18% GST (₹65,880.00) = ₹4,31,880.00 estimated budget, subject to 40% advance confirmation.',
    },
    taxNote: 'Quotations do not create GST/VAT tax liability until supply occurs or taxable advance is received. Verify commercial contract terms with your advisor.',
    faqs: [
      {
        q: 'How do I turn an accepted Quotation into a final Tax Invoice?',
        a: 'Open your saved Quotation inside the studio and click Convert to Invoice. It creates a fresh invoice with an INV- number while carrying over customer info, items, and tax rules.',
      },
      {
        q: 'Is there any legal difference between a Quote and an Estimate?',
        a: 'In everyday commercial practice, an Estimate often allows minor variance for time-and-materials jobs while a formal Quotation sets fixed unit pricing for a stated validity window.',
      },
      {
        q: 'Should I put my bank details on a Quotation?',
        a: 'You may keep bank details hidden during initial pitching to keep the quote clean, then display full bank/UPI details once converting to a Proforma or Tax Invoice.',
      },
    ],
  },
};
