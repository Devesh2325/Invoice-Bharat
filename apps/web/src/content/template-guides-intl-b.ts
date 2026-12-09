import type { TemplateGuide } from './template-guides-style';

export const INTL_TEMPLATE_GUIDES_B: Record<string, TemplateGuide> = {
  'sg-gst': {
    id: 'sg-gst',
    headline: 'Singapore GST Tax Invoice Template Guide',
    whoItIsFor: [
      'The Singapore GST template is designed for IRAS GST-registered private limited companies (`Pte. Ltd.`), LLPs, and commercial vendors operating in Singapore. Framed in deep rose accents, it presents your Singapore Unique Entity Number (`UEN`), IRAS GST Registration Number, SGD itemized figures at the prevailing 9% GST rate, and local FAST/PayNow payment instructions cleanly.',
      'Under Inland Revenue Authority of Singapore (IRAS) guidelines, full GST tax invoices issued to GST-registered customers allow your clients to substantiate GST input tax claims on quarterly GST F5 filings.',
    ],
    mandatoryFields: [
      { label: '"Tax Invoice" Title & Serial Number', detail: 'Prominent "Tax Invoice" label paired with a unique identifying serial number.' },
      { label: 'Supplier UEN & GST Registration Number', detail: 'Registered company name, Singapore address, `UEN` (`202412345M`), and IRAS GST Registration Number (`M9-...`).' },
      { label: 'Date of Issue & Customer Info', detail: 'Clear billing date alongside recipient company name and Singapore billing address.' },
      { label: 'Goods/Services Description & Type of Supply', detail: 'Itemized descriptions, quantities, and clear indication whether supplies are standard-rated (`9%`), zero-rated (`0%`), or exempt.' },
      { label: 'SGD Subtotal, 9% GST & Total Payable', detail: 'Total payable excluding GST, applied GST rate and SGD tax amount, and final payable amount including GST.' },
      { label: 'Local Bank / PayNow UEN Details', detail: 'Bank name, account number, SWIFT code, or corporate PayNow UEN instructions for instant FAST settlement.' },
    ],
    workedExample: {
      summary:
        'A Marina Bay software consultancy (`UEN 202412345M`) bills a local logistics client in SGD at Singapore’s standard 9% GST rate:',
      rows: [
        { item: 'Inventory API Sync Implementation', qty: '1 Project', rate: 'S$4,000.00', tax: '9% GST', total: 'S$4,360.00' },
        { item: 'Managed Hosting & SLA Support', qty: '1 Month', rate: 'S$1,000.00', tax: '9% GST', total: 'S$1,090.00' },
      ],
      conclusion:
        'Taxable net total equals S$5,000.00, 9% GST adds S$450.00, bringing final payable total to S$5,450.00 payable via FAST or PayNow UEN.',
    },
    taxNote: 'If you are not GST-registered with IRAS, do not label invoices "Tax Invoice" or charge 9% GST. Verify simplified tax invoice thresholds (S$1,000) and foreign currency GST conversion rules with your Singapore accountant.',
    faqs: [
      {
        q: 'What is the current Singapore GST rate pre-configured in this template?',
        a: 'Selecting SGD or the Singapore GST template pre-sets the standard 9% GST rate, which you can adjust per row to 0% for zero-rated exports.',
      },
      {
        q: 'Can I bill in USD while displaying SGD GST equivalents?',
        a: 'You can switch document currency anytime in the toolbar; if you collect GST in foreign currency, enter the IRAS SGD exchange rate note inside Invoice Notes.',
      },
      {
        q: 'Is Singapore GST included on the free tier?',
        a: 'Yes! Singapore GST is available immediately to use, preview, and download without signing up.',
      },
    ],
  },

  'ch-sidebar': {
    id: 'ch-sidebar',
    headline: 'Switzerland VAT Invoice Template Guide',
    whoItIsFor: [
      'The Switzerland VAT template uses a clean structured sidebar layout crafted for Swiss AG/GmbH companies, independent consultants, and fiduciary practices billing in Swiss Francs (`CHF`). It leaves spacious room for your Swiss Business Identification Number (`UID`, e.g., `CHE-123.456.789 MWST`), Swiss IBAN (`CH...`), and clear item totals aligned to Swiss standard VAT (`8.1%`) or reduced/accommodation tiers.',
      'Structured visual separation between issuer credentials in the left sidebar and itemized accounting rows on the right makes multi-page consulting invoices effortless for Swiss corporate fiduciaries to archive.',
    ],
    mandatoryFields: [
      { label: 'Supplier Name & Swiss UID / MWST Number', detail: 'Legal entity name, Swiss domicile address, and registered VAT ID (`CHE-XXX.XXX.XXX MWST/TVA/IVA`).' },
      { label: 'Recipient Name & Address', detail: 'Full customer legal entity name and Swiss/foreign registered billing address.' },
      { label: 'Invoice Issue Date & Period of Supply', detail: 'Date of issuance paired with exact period during which goods or services were rendered.' },
      { label: 'Swiss VAT Rate & CHF Breakdown', detail: 'Clear distinction of applicable Swiss VAT rate (`8.1%` standard, `2.6%` reduced, or `3.8%` lodging) and CHF tax total.' },
      { label: 'Swiss IBAN Payment Coordinates', detail: '21-character `CH` IBAN number, BIC, and clear payment due term (typically 30 Tage / Net 30).' },
      { label: 'Clean Subtotal & Net/Gross Figures', detail: 'Transparent CHF calculations rounded cleanly to two decimal places.' },
    ],
    workedExample: {
      summary:
        'A Zurich engineering consultancy (`CHE-111.222.333 MWST`) invoices a Basel pharmaceutical client in CHF at the 8.1% Swiss standard VAT rate:',
      rows: [
        { item: 'Compliance Architecture Assessment', qty: '16 Hrs', rate: 'CHF 220.00', tax: '8.1% VAT', total: 'CHF 3,805.12' },
        { item: 'Technical Validation Documentation', qty: '1 Fixed', rate: 'CHF 1,480.00', tax: '8.1% VAT', total: 'CHF 1,599.88' },
      ],
      conclusion:
        'Net subtotal equals CHF 5,000.00, 8.1% Swiss MWST adds CHF 405.00, resulting in Total Payable CHF 5,405.00 payable to the Swiss IBAN account within 30 days.',
    },
    taxNote: 'Switzerland requires standardized QR-bills for specific automated domestic payment workflows (generated via banking ERPs). Verify QR-bill attachment and MWST requirements with your Swiss Treuhand / tax advisor.',
    faqs: [
      {
        q: 'Does this template use Switzerland’s current 8.1% standard VAT rate?',
        a: 'Yes! Picking CHF pre-configures the 8.1% VAT label, and you can adjust individual lines to 2.6%, 3.8%, or 0% as required.',
      },
      {
        q: 'Can I use EUR alongside the Switzerland sidebar design?',
        a: 'Yes, you can pick CHF or EUR in the studio currency menu while preserving the clean Swiss sidebar geometry.',
      },
      {
        q: 'Where should I enter my CHE UID MWST number?',
        a: 'Place your `CHE-123.456.789 MWST` string directly in the Seller Tax ID field inside the invoice canvas or workspace settings.',
      },
      {
        q: 'What if my Swiss turnover is below CHF 100,000?',
        a: 'Small Swiss businesses below the mandatory VAT registration turnover limit do not charge MWST unless voluntarily registered; simply set line taxes to 0% or use the No Sales Tax template.',
      },
    ],
  },

  'ae-vat': {
    id: 'ae-vat',
    headline: 'UAE VAT Tax Invoice Template Guide',
    whoItIsFor: [
      'The UAE VAT template is built for mainland LLCs, Free Zone establishments, contractors, and B2B service providers registered with the Federal Tax Authority (FTA) across Dubai, Abu Dhabi, Sharjah, and the wider Emirates. Designed in calm teal accents with English and Arabic bilingual tax-invoice labeling, it displays your 15-digit Tax Registration Number (`TRN`), AED amounts, IBAN, and UAE `5%` VAT calculations clearly.',
      'Under UAE Executive Regulation rules for Value Added Tax, full tax invoices are critical whenever taxable supplies to registered buyers exceed regulatory simplified-invoice thresholds.',
    ],
    mandatoryFields: [
      { label: '"Tax Invoice / فاتورة ضريبية" Bilingual Header', detail: 'Clear Arabic/English statutory heading distinguishing a formal UAE tax invoice from proforma bills or quotes.' },
      { label: 'Supplier Name, Address & 15-Digit TRN', detail: 'Registered UAE trade name, Emirate address, and FTA-issued 15-digit Tax Registration Number.' },
      { label: 'Recipient Name & Customer TRN', detail: 'Client legal entity name, address, and 15-digit TRN where the customer is VAT-registered.' },
      { label: 'Unique Sequential Number & Issue Date', detail: 'Unbroken serial ID and issue date (plus Date of Supply if different).' },
      { label: '5% UAE VAT Line & AED Total Summary', detail: 'Unit price exclusive of VAT, line quantity, net taxable amount, 5% VAT rate, AED tax value, and gross AED payable.' },
      { label: 'UAE IBAN & Bank Remittance Info', detail: '23-character UAE `AE` IBAN and SWIFT/BIC routing details for local or international dirham wires.' },
    ],
    workedExample: {
      summary:
        'A Dubai Media City creative studio (`TRN 100123456700003`) invoices an Abu Dhabi corporate client in AED with standard 5% UAE VAT:',
      rows: [
        { item: 'Brand Guidelines & Arabic Typography Adaptation', qty: '1 Package', rate: 'AED 12,000.00', tax: '5% VAT', total: 'AED 12,600.00' },
        { item: 'Event Collateral Print Layouts', qty: '4 Assets', rate: 'AED 2,000.00', tax: '5% VAT', total: 'AED 8,400.00' },
      ],
      conclusion:
        'Net subtotal equals AED 20,000.00, 5% FTA VAT adds AED 1,000.00, and Total Payable equals AED 21,000.00 ready for local UAE dirham transfer.',
    },
    taxNote: 'Zero-rated Designated Free Zone supplies, exports outside VAT-implementing GCC states, and reverse-charge imports follow specific FTA rules. Always confirm UAE VAT treatment with your registered FTA tax agent.',
    faqs: [
      {
        q: 'Are USD invoices allowed alongside AED UAE VAT details?',
        a: 'Yes, though FTA regulations generally expect the tax amount payable in AED to be clearly expressed when invoicing in foreign currency; note the CBUAE exchange rate equivalent in Invoice Notes.',
      },
      {
        q: 'Where do I put my 15-digit TRN?',
        a: 'Enter your 15-digit FTA TRN inside the Seller Tax ID field and your buyer TRN inside the Client Tax ID field.',
      },
      {
        q: 'Is UAE VAT available on the free plan?',
        a: 'Yes, UAE VAT is included in the free template tier with no signup needed.',
      },
    ],
  },

  'uk-vat': {
    id: 'uk-vat',
    headline: 'UK VAT Invoice Template Guide',
    whoItIsFor: [
      'The UK VAT template is crafted for UK Limited companies, LLPs, and sole traders registered for Value Added Tax with HM Revenue & Customs (HMRC). Styled in authoritative navy blue, it neatly displays your 9-digit UK VAT Registration Number (`GB...`), Tax Point (time of supply) vs Issue Date, GBP itemized lines at standard `20%` or reduced `5%` VAT rates, and Faster Payments Sort Code + Account Number banking coordinates.',
      'HMRC requires VAT-registered businesses selling to other VAT-registered entities to provide specific statutory particulars so buyers can reclaim input VAT on Making Tax Digital (MTD) VAT returns.',
    ],
    mandatoryFields: [
      { label: 'Unique Sequential Invoice Number & Tax Point', detail: 'Consecutive invoice ID paired with Issue Date and Tax Point (time of supply) date if distinct.' },
      { label: 'Supplier Company Name, Address & UK VAT Number', detail: 'Full Limited company registration name (matching Companies House), address, and HMRC VAT number.' },
      { label: 'Customer Name & Billing Address', detail: 'Full name or trading title and registered UK or international address of your buyer.' },
      { label: 'Itemized Net Prices, Quantity & VAT Rate', detail: 'Clear description of goods/services, unit price excluding VAT, discounts, and explicit `20%`, `5%`, or `0%` VAT rate.' },
      { label: 'Total Excluding VAT, Total VAT & Gross GBP Due', detail: 'Summary totals separating net amount, total VAT payable in GBP, and final gross total.' },
      { label: 'UK Sort Code & 8-Digit Account Number', detail: '6-digit Sort Code (`XX-XX-XX`) and 8-digit Account Number for zero-fee UK BACS / Faster Payments transfers.' },
    ],
    workedExample: {
      summary:
        'A Manchester web engineering consultancy (`VAT GB 123 4567 89`) invoices a London retail group in GBP at standard 20% UK VAT:',
      rows: [
        { item: 'E-Commerce Checkout Performance Audit', qty: '15 Hrs', rate: '£110.00', tax: '20% VAT', total: '£1,980.00' },
        { item: 'PostgreSQL Indexing & Cache Tuning', qty: '1 Sprint', rate: '£1,350.00', tax: '20% VAT', total: '£1,620.00' },
      ],
      conclusion:
        'Net subtotal is £3,000.00, 20% UK VAT adds £600.00, and Total Due is £3,600.00 due Net 14 via UK Faster Payments.',
    },
    taxNote: 'Special HMRC schemes (such as Domestic Reverse Charge for construction CIS services or Flat Rate Scheme accounting) carry specific invoice wording rules. Confirm exact VAT treatment with your UK chartered accountant.',
    faqs: [
      {
        q: 'Can non-VAT-registered UK sole traders use this template?',
        a: 'If you are below the HMRC VAT registration threshold, avoid showing a VAT Registration Number and either set VAT to 0% or use our Modern Clean / No Sales Tax template.',
      },
      {
        q: 'Where do Sort Code and Account Number appear?',
        a: 'Open Payment Details in the invoice builder to fill in Sort Code and Account Number—they appear automatically in the payment box on the PDF.',
      },
      {
        q: 'Is UK VAT free to export as PDF?',
        a: 'Yes! UK VAT is part of our free template library, exportable to A4 PDF, Excel, CSV, or PNG immediately.',
      },
    ],
  },

  'us-sales-tax': {
    id: 'us-sales-tax',
    headline: 'US Sales Tax Invoice Template Guide',
    whoItIsFor: [
      'The US Sales Tax template is designed for US LLCs, S-Corps, sole proprietors, contractors, and retailers billing domestic corporate or consumer clients in US Dollars (`USD`). Styled in slate-teal tones, it cleanly supports Employer Identification Number (`EIN`), state/local Sales Tax percentage calculations, optional shipping/handling lines, and ACH routing + account numbers.',
      'Unlike VAT systems where tax is uniform nationwide, United States sales tax varies across states, counties, and cities—and many B2B SaaS or consulting engagements remain non-taxable depending on nexus rules—so flexible line-level tax rates keep billing accurate.',
    ],
    mandatoryFields: [
      { label: 'Invoice Number, PO Reference & Net Terms', detail: 'Clear sequence ID (`INV-2026-0042`), optional client Purchase Order reference, issue date, and Net 15/30 due date.' },
      { label: 'Vendor Legal Name, Address & Optional EIN', detail: 'LLC/Inc. name, mailing address, and email/phone (note W-9 / EIN is normally exchanged separately or noted for AP onboarding).' },
      { label: 'Client Name & Destination Jurisdiction', detail: 'Buyer company name plus street, city, 2-letter US State, and ZIP code (critical for destination-based sales tax nexus).' },
      { label: 'Taxable vs Non-Taxable Line Items', detail: 'Individual rows allowing `0%` tax on exempt consulting services and state/local percentage rates on taxable goods.' },
      { label: 'Shipping, Discounts & Sales Tax Summary', detail: 'Clean net subtotal, state sales tax amount calculated to nearest cent, shipping if applicable, and USD balance due.' },
      { label: 'ACH Routing (`ABA`) & Account Details', detail: '9-digit ABA routing number and checking account number (or Zelle / wire instructions) for fast domestic ACH settlement.' },
    ],
    workedExample: {
      summary:
        'An Austin hardware vendor invoices a California studio in USD covering taxable physical point-of-sale kits (8.25% sales tax) alongside tax-exempt remote configuration:',
      rows: [
        { item: 'Countertop Barcode Scanner Bundle (5 Units)', qty: '5', rate: '$240.00', tax: '8.25%', total: '$1,299.00' },
        { item: 'Remote Cloud Provisioning Setup (Exempt Service)', qty: '1', rate: '$400.00', tax: '0%', total: '$400.00' },
      ],
      conclusion:
        'Subtotal before tax is $1,600.00, 8.25% sales tax on the $1,200.00 taxable hardware adds $99.00, bringing Grand Total Due to $1,699.00 via ACH.',
    },
    taxNote: 'Economic nexus thresholds and SaaS/services taxability differ dramatically across all 50 US states. Verify state sales-tax collection obligations and resale certificates with your US CPA.',
    faqs: [
      {
        q: 'Should I put my full SSN or EIN on every US invoice?',
        a: 'No! Never print your personal SSN on an invoice PDF. Most US freelancers submit an IRS Form W-9 privately during vendor onboarding and leave Tax ID blank or use a corporate EIN.',
      },
      {
        q: 'Can I charge 0% sales tax on consulting services?',
        a: 'Yes! Simply set line item Tax % to 0% (or delete the tax rate), and the total calculates cleanly without adding sales tax.',
      },
      {
        q: 'Where do ABA Routing and Account numbers go?',
        a: 'Click Payment Settings in the toolbar, choose US Bank / ACH formatting, and enter your 9-digit routing number and account number.',
      },
    ],
  },
};
