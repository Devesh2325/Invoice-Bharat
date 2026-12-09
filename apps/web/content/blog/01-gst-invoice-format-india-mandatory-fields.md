---
id: md_gst_invoice_format_india
slug: gst-invoice-format-india-mandatory-fields
title: "GST Invoice Format in India: Mandatory Fields Explained"
excerpt: "Every mandatory element on an Indian GST tax invoice—invoice numbering rules, GSTIN, Place of Supply, HSN/SAC codes, CGST/SGST vs IGST columns, and signature."
category: "GST & Taxes"
tags: ["GST", "Tax Invoice", "India", "Rule 46", "Compliance"]
authorName: "{{BRAND_NAME}} Tax Editorial Desk"
authorRole: "GST & Small-Business Billing Guides"
publishedAt: "2026-04-02"
updatedAt: "2026-04-10"
readingTimeMinutes: "6"
isPublished: true
featured: true
keywords: ["gst invoice format india", "mandatory fields gst invoice", "rule 46 cgst rules"]
---

Issuing a clean, complete Goods and Services Tax (GST) invoice does two essential things for an Indian business: it gives your customer everything they need to process payment quickly, and it protects your B2B buyer's ability to claim **Input Tax Credit (ITC)** under the GST Act.

When a supplier omits a key field such as a valid **GSTIN**, the 2-digit **Place of Supply** state code, or the correct **HSN/SAC classification**, the buyer's accounting team will often pause payment until a revised invoice is sent. Below is a practical field-by-field walkthrough of what belongs on a standard GST tax invoice in India.

> **Disclaimer:** Tax regulations and turnover thresholds change through CBIC notifications. Please **verify your specific invoicing requirements with your Chartered Accountant (CA) or tax advisor** before filing returns or finalizing statutory templates.

---

## 1. Clear Document Header: "Tax Invoice"

At the top of the document, state clearly that the bill is a **Tax Invoice** (as opposed to an estimate, quotation, proforma invoice, or Bill of Supply). If you are a Composition Scheme taxpayer who is not permitted to charge GST, your document is typically titled *Bill of Supply* instead.

When exporting goods or printing physical copies for transport, Indian invoices often carry a recipient copy marker such as:
- **Original for Recipient** (for the buyer)
- **Duplicate for Transporter** (for movement of goods)
- **Triplicate for Supplier** (for your records)

---

## 2. Supplier Details and 15-Digit GSTIN

Your seller block should display:
1. **Legal or Trade Name** exactly as shown on your GST Registration Certificate.
2. **Registered Business Address** with PIN code and State.
3. **15-character GSTIN**, where the first two digits denote your home State Code (for example, `27` for Maharashtra, `29` for Karnataka, or `07` for Delhi).

Including an active email address and phone number also helps client finance teams follow up if any line-item detail needs clarification.

---

## 3. Invoice Number and Date of Issue

Under Rule 46 of the CGST Rules, every tax invoice must carry a **consecutive serial number** that is unique for a given Financial Year (`April 1` to `March 31`):
- Maximum length is **16 characters**.
- Permitted characters are letters, numbers, hyphens (`-`), and forward slashes (`/`).
- No spaces or ambiguous punctuation symbols should appear in the serial string.

A clear format such as `INV/26-27/0042` stays well within 16 characters (`14` chars), remains human-readable, and cleanly separates one financial year from the next.

---

## 4. Customer Details and Place of Supply

If your buyer is GST-registered (a **B2B** transaction), record their **Business Name**, **Billing Address**, **Shipping Address** (if goods ship elsewhere), and **15-digit GSTIN**. For unregistered customers (**B2C**), capture the customer's name and state/address where required by invoice value thresholds.

**Place of Supply** is the decisive field that controls which tax columns apply:
- Include both the **2-digit state code and state name** (for example `27 - Maharashtra`).
- When Supplier State matches Place of Supply, GST splits equally into **CGST + SGST/UTGST**.
- When Supplier State differs from Place of Supply, GST is billed as a single **IGST** line.

---

## 5. Line Items: Description, HSN/SAC, Quantity, Discount & Taxable Value

Every product or service row on your tax invoice should break down the arithmetic transparently:

| Column | Purpose | Worked Example |
|---|---|---|
| **Item / Service Description** | Clear plain-English name | Annual Cloud Maintenance |
| **HSN / SAC Code** | Goods (HSN) or Service (SAC) tariff code | `998314` (IT consulting/design) |
| **Qty & Unit** | Count paired with UQC (`NOS`, `HRS`, `PCS`) | `10 HRS` |
| **Rate** | Pre-tax unit price | `₹2,500.00` |
| **Discount** | Line-level discount before tax | `₹1,000.00` |
| **Taxable Value** | Net value after discount | `₹24,000.00` |

### Worked Math Example

Suppose an agency registered in Pune (`27 - Maharashtra`) bills a client in Mumbai (`27 - Maharashtra`) for ₹24,000 taxable web consulting at **18% GST**:
- **Taxable Value:** ₹24,000.00
- **CGST (9%):** ₹2,160.00
- **SGST (9%):** ₹2,160.00
- **Grand Total Payable:** ₹28,320.00

If the same invoice goes to a buyer in Bengaluru (`29 - Karnataka`), both CGST and SGST become `₹0.00`, and **IGST (18%)** is `₹4,320.00`, giving the same `₹28,320.00` total payable while crediting IGST properly.

---

## 6. Reverse Charge Declaration and Signatory

Include an explicit line confirming whether **Tax is payable on Reverse Charge Basis: Yes / No** (usually `No` for standard B2B software, retail, and agency work). At the bottom, include an **Authorised Signatory** block (physical stamp/signature or digital signature) and bank/UPI payment details so the client can settle the invoice immediately.

---

## 7. Practical Boundaries to Know About Software Tools

Using {{BRAND_NAME}}, you can choose the [India GST invoice template](/templates/in-gst), select your supplier and customer states, enter HSN/SAC codes, generate a scan-to-pay UPI QR code, and export an A4 PDF right in your browser without signing up. Note that {{BRAND_NAME}} handles invoice calculation, formatting, and PDF/Excel export; it does **not** generate NIC e-Invoice IRNs for B2B taxpayers above mandatory e-invoicing turnover thresholds or submit GSTR-1 / GSTR-3B returns directly to the GST portal.

Ready to test your layout? Open the [GST Invoice Builder](/create?template=in-gst) or double-check your splits with our [Free GST Calculator](/tools/gst-calculator).
