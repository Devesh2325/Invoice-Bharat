---
id: md_add_upi_qr_to_invoice
slug: how-to-add-upi-qr-code-to-invoice
title: "How to Add a UPI QR Code to Your Invoice and Get Paid Faster"
excerpt: "Stop waiting days for NEFT beneficiary cooling periods. Learn how NPCI UPI deep links work on A4 invoices, how amounts pre-fill, and bank/transaction limits to note."
category: "Fintech & Payments"
tags: ["UPI QR", "NPCI", "Payments", "Cash Flow", "India"]
authorName: "{{BRAND_NAME}} Payments Team"
authorRole: "Fintech & Billing Systems"
publishedAt: "2026-04-10"
updatedAt: "2026-04-12"
readingTimeMinutes: "6"
isPublished: true
featured: false
keywords: ["add upi qr code to invoice", "upi payment invoice india", "upi deep link qr format"]
---

Ask any Indian consultant, agency owner, or local supplier why receivables slip 10 to 20 days past their due date, and you rarely hear "the client couldn't afford it." Far more often, payment stalls because busy customers must open their banking portal, manually type a 16-digit account number and IFSC code, wait 30 minutes to 24 hours for NEFT beneficiary activation, and key in the invoice reference by hand.

Adding a **scannable UPI QR code directly onto your PDF invoice** collapses that entire multi-step ordeal into a 5-second camera scan inside Google Pay, PhonePe, Paytm, CRED, or BHIM.

---

## How a UPI Invoice QR Code Actually Works

Under the National Payments Corporation of India (NPCI) UPI deep-link standard, a payment QR code encodes a concise URI payload right inside an ISO/IEC 18004 matrix barcode:

```text
upi://pay?pa=business@okicici&pn=Studio%20Alpha&am=11800.00&cu=INR&tn=INV-2026-0042
```

Each parameter tells the customer's UPI app exactly what to pre-fill before they enter their UPI PIN:
- **`pa` (Payee Address / VPA):** Your verified UPI ID or merchant VPA (`yourname@bank`).
- **`pn` (Payee Name):** Your business or legal payee name displayed for customer confirmation before approving payment.
- **`am` (Amount):** Pre-populates the **exact Balance Due** down to the paise—preventing accidental short payments or typing errors.
- **`cu` (Currency):** Set cleanly to `INR`.
- **`tn` (Transaction Note):** Embeds the invoice number so bank statements automatically show which bill was paid!

Funds settle **bank-to-bank in real time** with zero payment-gateway commission taken by your invoicing software.

---

## Step-by-Step: Adding a UPI QR Code in {{BRAND_NAME}}

1. Open the [Invoice Generator](/create?template=in-gst) and verify currency is set to **`INR`**.
2. Click **Payment & UPI** in the options toolbar (or scroll to Payment Details on the canvas).
3. Enable **Show UPI ID** and **Show QR Code**.
4. Enter your **UPI VPA** (e.g., `acme@hdfcbank` or your merchant VPA) and **Payee Name**.
5. Notice {{BRAND_NAME}} encodes the QR SVG directly in your browser using error-corrected vector paths so the code stays razor-sharp on 100% digital PDFs as well as laser-printed paper copies.
6. Optionally enter your **Bank Account Name, Account Number, and IFSC Code** alongside UPI, because enterprise accounts paying amounts above UPI caps will still pay by NEFT/RTGS.

---

## Bank Account Details + UPI Side-by-Side: The Best Combination

While UPI QR codes dramatically speed up payments from founders, store owners, and solo professionals for invoices up to your bank's daily UPI cap, larger corporate finance teams routinely disburse funds through **Maker-Checker internet banking** using NEFT, RTGS, or IMPS—especially for retainers above `₹1,00,000`.

Printing **both** in your payment block guarantees zero payment friction regardless of invoice size:
1. **Account Holder Name** (matching your business PAN / GSTIN)
2. **Current Account Number & Bank Name**
3. **11-character IFSC Code & Branch**
4. **Verified UPI ID & Scannable QR Code** pre-filled with exact remaining Balance Due

Also avoid scanning third-party unverified QR image screenshots you cropped years ago—if your company bank account changes, old screenshots fail or route to closed accounts. Generating the QR dynamically per invoice ensures the latest active VPA, exact balance due, and invoice reference always stay in sync.

---

## Real-World Tips & Limits to Know

1. **Mind NPCI daily UPI caps:** For standard peer-to-peer and many merchant UPI categories, typical daily per-transaction limits sit around **₹1,00,000** (higher limits of ₹2,00,000–₹5,00,000 apply selectively to verified merchant categories like education, healthcare, tax, or capital markets depending on the bank). Always print NEFT/RTGS bank details next to your QR code on large B2B invoices!
2. **Double-check VPA spelling:** Always send yourself a ₹1 test scan the first time you save a workspace VPA. A single typo in the handle (`@okaxis` vs `@oksbi`) sends or fails the transfer.
3. **Show the *Balance Due*, not an already-paid gross amount:** If a client already paid a 50% booking deposit of `₹25,000` on a `₹59,000` invoice, recording that partial payment updates the QR code amount to the remaining **`₹34,000`**.
4. **Add WhatsApp sharing for mobile buyers:** Many solo clients pay fastest from their phone. Clicking **Send via WhatsApp** alongside a downloadable PDF lets buyers open the document or scan right on screen.

> **Note:** Payment QRs generated in {{BRAND_NAME}} encode your own bank/UPI VPA directly in your browser; {{BRAND_NAME}} never intercepts, holds, or processes customer funds. Check current GST or TDS compliance on receipts with your CA or tax advisor.

Ready to try it? Launch the [Free Invoice Generator](/create?template=in-gst) or compare [India GST Invoices vs Proforma Bills](/blog/tax-invoice-vs-proforma-invoice-vs-estimate).
