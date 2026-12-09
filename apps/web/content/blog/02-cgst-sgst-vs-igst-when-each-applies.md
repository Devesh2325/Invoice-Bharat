---
id: md_cgst_sgst_vs_igst
slug: cgst-sgst-vs-igst-when-each-applies
title: "CGST + SGST vs IGST: When Each Applies"
excerpt: "Understand intra-state vs inter-state GST in India with simple rules, worked CGST/SGST vs IGST invoice examples, Bill-To Ship-To cases, and UTGST notes."
category: "GST & Taxes"
tags: ["CGST", "SGST", "IGST", "Place of Supply", "India GST"]
authorName: "{{BRAND_NAME}} Tax Editorial Desk"
authorRole: "GST & Small-Business Billing Guides"
publishedAt: "2026-04-04"
updatedAt: "2026-04-10"
readingTimeMinutes: "6"
isPublished: true
featured: false
keywords: ["cgst sgst vs igst", "intra state vs inter state gst", "place of supply examples"]
---

One of the very first questions Indian founders, freelancers, and shop owners run into when creating their first GST bill is whether to show **CGST and SGST** or **IGST** on the invoice. Although the total tax percentage paid by the customer is identical in both cases, picking the wrong tax split can cause reconciliation mismatches in GSTR-1 and delay your client's Input Tax Credit (ITC).

Here is a plain-English breakdown of when **CGST + SGST** applies, when **IGST** applies, and how real billing scenarios work.

> **Disclaimer:** Place of Supply rules under the IGST Act contain special provisions for immovable property, passenger transport, events, and cross-border exports. Always **verify edge cases with your Chartered Accountant (CA) or tax advisor**.

---

## The Core Rule: Compare Two States

Every GST transaction asks two questions:
1. **Location of Supplier:** The state or Union Territory where *your* GSTIN is registered.
2. **Place of Supply:** The state or Union Territory where the supply legally takes place (often your buyer's state, or where goods are delivered).

Once you compare those two state codes, the decision is mechanical:

| Comparison | Supply Type | Tax Split Charged on Invoice |
|---|---|---|
| Supplier State **=** Place of Supply | **Intra-State Supply** | **50% CGST + 50% SGST** (or CGST + UTGST in UTs without legislature) |
| Supplier State **≠** Place of Supply | **Inter-State Supply** | **100% IGST** |
| Supply **outside India** / SEZ | **Inter-State (Zero-Rated)** | **IGST** (with LUT or tax payment — consult CA) |

Notice that a transaction at **18% GST** never charges 18% CGST + 18% SGST (which would wrongly total 36%). Instead, an 18% GST item splits into **9% CGST + 9% SGST** intra-state, or **18% IGST** inter-state.

---

## Scenario A: Intra-State Sale (CGST + SGST)

**Worked Example:**
- **Seller:** Design Studio registered in Jaipur (`08 - Rajasthan`).
- **Buyer:** Retail Brand registered in Udaipur (`08 - Rajasthan`).
- **Line Item:** UI/UX Package Design (`SAC 998391`), Qty `1`, Taxable Rate `₹50,000.00`, GST Rate `18%`.

Because both Seller (`08`) and Place of Supply (`08`) are inside Rajasthan:
- **Taxable Amount:** ₹50,000.00
- **CGST (9%):** ₹4,500.00
- **SGST (9%):** ₹4,500.00
- **Total Tax:** ₹9,000.00
- **Invoice Total:** ₹59,000.00

Half of the tax accrues to the Central Government (CGST) and half to the Rajasthan State Government (SGST).

---

## Scenario B: Inter-State Sale (IGST)

**Worked Example:**
- **Seller:** Design Studio registered in Jaipur (`08 - Rajasthan`).
- **Buyer:** Tech Startup registered in Gurugram (`06 - Haryana`).
- **Line Item:** UI/UX Package Design (`SAC 998391`), Qty `1`, Taxable Rate `₹50,000.00`, GST Rate `18%`.

Because Seller is in Rajasthan (`08`) and Place of Supply is Haryana (`06`), the two states differ:
- **Taxable Amount:** ₹50,000.00
- **IGST (18%):** ₹9,000.00
- **CGST / SGST:** ₹0.00
- **Invoice Total:** ₹59,000.00

Notice the total paid by the buyer (`₹59,000.00`) stays exactly the same, while the tax type is consolidated into IGST so the Haryana buyer claims IGST credit seamlessly.

---

## Scenario C: What About "Bill-To, Ship-To" Deliveries?

Suppose your company in **Maharashtra (27)** invoices a corporate head office in **Delhi (07)**, while asking you to ship physical hardware directly to their branch warehouse in **Pune, Maharashtra (27)**. Which tax applies?

Under GST's "Bill-To Ship-To" rule for movement of goods:
- For your invoice to the third party (the ordering Delhi head office), the **Place of Supply** is generally determined by the principal place of business of the party who directed delivery (Delhi `07`), making your bill an **IGST** transaction!
- Meanwhile, the separate movement between the ordering party and final branch may have its own tax treatment.

Because Bill-To / Ship-To and services linked to immovable property (like interior renovation in another state) follow specific statutory subsections, confirm non-standard shipping addresses with your CA before finalizing the invoice.

---

## What Happens in Union Territories (UTGST)?

India divides Union Territories into two categories under GST:
- **UTs with a Legislature** (Delhi `07`, Puducherry `34`, Jammu & Kashmir `01`): Intra-state bills charge **CGST + SGST**.
- **UTs without a Legislature** (Chandigarh `04`, Dadra & Nagar Haveli and Daman & Diu `26`, Ladakh `38`, Andaman & Nicobar `35`, Lakshadweep `31`): Intra-state bills charge **CGST + UTGST** at 50/50 split.

---

## Common Mistakes to Avoid

1. **Ignoring buyer state changes:** When an existing client opens a new branch in another state with a second GSTIN, update the invoice's Place of Supply and GSTIN to match the state actually billed.
2. **Splitting IGST in B2B exports:** Services exported abroad under a valid Letter of Undertaking (LUT) are treated as inter-state zero-rated supplies (0% tax) rather than domestic intra-state sales.
3. **Leaving out the 2-digit State Code:** Always print `27 - Maharashtra` rather than just `"Maharashtra"` so data entry operators avoid state mismatches.

You can preview both splits side-by-side right now with our [GST Calculator](/tools/gst-calculator) or generate a compliant layout in the [India GST Invoice Maker](/create?template=in-gst).
