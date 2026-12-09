# Editorial & Tax Content Review Checklist

Before enabling live monetization (AdSense) or removing preview disclaimers, have a qualified **Chartered Accountant (CA) / tax advisor** and **legal counsel** review each tax/compliance section listed below.

## 1. Blog Guides (`apps/web/content/blog/`)
- [ ] `01-gst-invoice-format-india-mandatory-fields.md` — Review CGST Rule 46 mandatory particulars, recipient copy legends, Reverse Charge wording, and clear boundary statements regarding NIC e-Invoice IRN generation vs PDF generation.
- [ ] `02-cgst-sgst-vs-igst-when-each-applies.md` — Review Intra-state vs Inter-state Place of Supply summary, Bill-To / Ship-To explanation, and UTGST union-territory list (verify against latest CBIC state list).
- [ ] `03-hsn-and-sac-codes-in-simple-words.md` — Review CBIC aggregate turnover thresholds for 4-digit vs 6-digit HSN reporting on B2B/B2C invoices and common service SAC code examples (`998313`, `998314`, `998361`, `998391`, `998231`, `998311`).
- [ ] `04-tax-invoice-vs-proforma-invoice-vs-estimate.md` — Review advance receipt GST timing notes (services vs goods under GST).
- [ ] `05-how-to-number-your-invoices.md` — Review Rule 46 16-character ceiling, allowed character set (`A-Z`, `a-z`, `0-9`, `-`, `/`), financial-year rollover convention, and multi-branch GSTIN series practice.
- [ ] `06-how-to-add-upi-qr-code-to-invoice.md` — Review NPCI UPI transaction cap disclaimers (`₹1,00,000` general P2P/merchant norm vs higher category limits) and VPA liability disclaimers.
- [ ] `07-freelancer-invoice-template-checklist-india.md` — Review Section 194J TDS base vs GST exclusion note, Section 206AA PAN note, GST registration threshold (`₹20L` / `₹10L` special category states), and export LUT / zero-rated supply wording.
- [ ] `08-credit-note-vs-debit-note-when-and-how.md` — Review CGST Section 34 Credit Note cutoff rules (November 30 post-FY or annual return filing) and buyer-vs-supplier terminology.

## 2. Regional & Specialized Template Guides (`apps/web/src/content/template-guides-*.ts`)
- [ ] `in-gst` (India GST) — Place of supply, HSN/SAC, 16-char serial cap, and IRN disclaimer.
- [ ] `au-gst` (Australia GST) — 11-digit ABN, A$1,000+ recipient detail rule, A$75,000 registration threshold mention.
- [ ] `ca-hst` (Canada GST/HST) — CRA Business Number (`RT0001`), federal 5% GST vs provincial 13%/15% HST & QST/PST note.
- [ ] `eu-vat` & `eu-reverse-charge` (EU VAT Directive) — VIES validation advice, Article 196 / Directive 2006/112/EC wording.
- [ ] `jp-qualified` (Japan Qualified Invoice) — `T` + 13-digit NTA issuer number, 10% standard vs 8% reduced rate, single-rounding-per-rate rule note.
- [ ] `sg-gst` (Singapore GST) — IRAS 9% rate, UEN + GST Reg No., S$1,000 simplified tax invoice note.
- [ ] `ch-sidebar` (Switzerland VAT) — Swiss `CHE-... MWST` UID, 8.1% / 2.6% / 3.8% rates, QR-bill note.
- [ ] `ae-vat` (UAE VAT) — 15-digit FTA TRN, 5% VAT, bilingual header, Designated Zone / AED equivalent note.
- [ ] `uk-vat` (UK VAT) — HMRC VAT reg number, Tax Point, 20% / 5% / 0%, CIS Domestic Reverse Charge note.
- [ ] `us-sales-tax` (US Sales Tax) — Economic nexus disclaimer, W-9 / EIN vs SSN guidance.
- [ ] `proforma`, `credit-note`, `quotation`, `hk-no-tax`, `modern`, `creative`, `dark-tech` — Commercial legal distinctions & non-tax disclaimers.

## 3. Free Tools & Studio Explanations
- [ ] `/tools/gst-calculator` — Exclusive vs Inclusive tax formulas & disclaimer.
- [ ] `/tools/invoice-number-generator` — Rule 46 validator & fiscal reset guidance.
- [ ] `/create` explanatory guide — Browser-local storage vs cloud storage accuracy & no-e-invoice IRN boundary.
