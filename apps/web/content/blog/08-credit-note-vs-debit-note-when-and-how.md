---
id: md_credit_note_vs_debit_note
slug: credit-note-vs-debit-note-when-and-how
title: "Credit Note vs Debit Note: When and How to Issue"
excerpt: "Learn when Indian and international businesses must issue a Credit Note vs a Debit Note instead of editing old invoices, plus mandatory linkage fields and examples."
category: "GST & Taxes"
tags: ["Credit Note", "Debit Note", "Section 34 GST", "Invoice Adjustments"]
authorName: "{{BRAND_NAME}} Tax Editorial Desk"
authorRole: "GST & Small-Business Billing Guides"
publishedAt: "2026-04-12"
updatedAt: "2026-04-12"
readingTimeMinutes: "6"
isPublished: true
featured: false
keywords: ["credit note vs debit note", "when to issue credit note gst", "section 34 cgst credit note"]
---

What should you do when a customer returns three damaged cartons out of ten, rejects a milestone after you already issued the Tax Invoice, or discovers you under-billed freight by ₹4,000 last month?

**Do not overwrite or delete the original finalized Tax Invoice.** Once a tax invoice has been shared with your buyer (and especially if it has been accounted for in GSTR-1 / VAT returns), silently editing its total creates conflicting documents between seller and buyer ledgers. Instead, businesses use two structured adjustment documents: a **Credit Note** and a **Debit Note**.

> **Disclaimer:** Under Section 34 of the CGST Act, statutory time limits apply to issuing GST Credit Notes for reducing outward tax liability. Always **verify exact tax-adjustment cutoffs and GSTR-1 reporting rules with your Chartered Accountant (CA) or tax advisor**.

---

## Core Rule in One Sentence

- **Credit Note (Seller -> Buyer):** **Reduces** the amount owed by the customer (and reduces the seller's revenue and tax liability when valid).
- **Debit Note (Seller -> Buyer):** **Increases** the amount owed by the customer (for supplementary billing, price revisions upward, or missed items).

*Note on accounting terminology:* Buyers sometimes issue an internal "buyer debit note" when requesting a return; however, for **GST tax adjustments in India under Section 34**, the **supplier** issues the formal Credit Note or Debit Note against the original Tax Invoice!

---

## When to Issue a Credit Note

Issue a supplier **Credit Note (`CN-`)** whenever the taxable value or tax charged on an earlier Tax Invoice turns out to be **higher** than what the transaction finally requires:
1. **Goods returned:** Customer buys 10 monitors, returns 2 defective units.
2. **Post-sale discount agreed per prior contract:** Volume rebate earned at quarter-end.
3. **Rate or quantity overcharged:** Invoice billed `₹1,200/unit` instead of agreed `₹1,000/unit`.
4. **Partial project cancellation / deficiency of service:** Client and agency agree to waive 20% of an issued milestone invoice.
5. **Wrong excess GST rate applied:** Invoice mistakenly billed 18% instead of 12% GST.

### Worked Credit Note Example

Suppose you issued **Tax Invoice #INV/26-27/0105** on `10 Apr 2026` to a buyer in the same state (`27 - Maharashtra`) for:
- `10 units` at `₹10,000` each = `₹1,00,000` Taxable Value
- CGST (9%): `₹9,000` + SGST (9%): `₹9,000` -> **Original Invoice Total: `₹1,18,000`**

On `18 Apr 2026`, the client returns **2 damaged units**. You issue **Credit Note #CN/26-27/0014**:
- **Original Invoice Reference:** `#INV/26-27/0105` (dated `10 Apr 2026`)
- **Reason:** Goods returned (`2 units`)
- **Credit Value:** `-₹20,000` Taxable Value
- **Tax Reversal:** `-₹1,800` CGST (9%) + `-₹1,800` SGST (9%)
- **Net Credit Issued:** **`-₹23,600.00`**

Net receivable from the customer drops cleanly from `₹1,18,000` to `₹94,400`, with a transparent paper trail for both auditors.

---

## When to Issue a Debit Note

Issue a supplier **Debit Note (`DN-`)** when an earlier Tax Invoice billed **less** than the final agreed value or tax:
1. **Price escalation clause triggered:** Raw material surcharge added retroactively per contract.
2. **Additional quantity delivered** on the same order without wanting a disjointed invoice.
3. **Rate or tax undercharged:** Billed 5% GST instead of applicable 12% GST on an item—issue a Debit Note for the extra 7% differential tax + value.

---

## Mandatory Details Every Credit or Debit Note Must Carry

To tie cleanly back to your general ledger and GST filing, include:
1. Prominent document title (**Credit Note** or **Debit Note**)
2. Own distinct sequential serial number (`CN/26-27/0014` or `DN/26-27/0003`, <= 16 chars)
3. Issue date
4. Complete Seller & Buyer details (Names, Addresses, GSTINs, State Codes)
5. **Reference Number and Date of the original Tax Invoice** being adjusted
6. Taxable value difference and exact CGST/SGST or IGST difference
7. Clear reason note (`Returned units`, `Rate adjustment`, etc.) + Authorized Signatory

---

## How Credit and Debit Notes Affect GST Liability

Understanding how each document changes GST payable helps prevent compliance surprises at return-filing time:
- **Credit Note impact:** Reduces the supplier's output tax liability in the period reported, *provided* the recipient proportionally reverses any Input Tax Credit (ITC) previously claimed on that excess value—and provided the note is issued within statutory Section 34 deadlines.
- **Debit Note impact:** Increases the supplier's output tax liability, and lets a GST-registered buyer claim additional Input Tax Credit against that supplementary debit note (subject to general Section 16 ITC conditions).

Keep both linked Credit Notes and Debit Notes filed neatly against their parent invoices so year-end audits and GSTR-2B/GSTR-3B reconciliations take minutes instead of days.

---

## Create Credit & Debit Notes in {{BRAND_NAME}}

Inside {{BRAND_NAME}}, switch the document type selector at the top of the [Document Builder](/create) to **Credit Note** or **Debit Note**, enter the original invoice reference in the Reference field, and calculate exact line-item tax differences automatically—or preview the dedicated [Credit Note template](/templates/credit-note) before downloading. Note that {{BRAND_NAME}} calculates and formats these adjustment PDFs for you; return reporting in GSTR-1 stays with you and your CA.
