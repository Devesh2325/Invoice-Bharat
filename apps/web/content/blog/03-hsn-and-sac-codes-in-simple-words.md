---
id: md_hsn_and_sac_codes
slug: hsn-and-sac-codes-in-simple-words
title: "HSN and SAC Codes in Simple Words"
excerpt: "Learn what HSN codes (goods) and SAC codes (services) mean on Indian GST invoices, how many digits you need based on turnover, and common examples."
category: "GST & Taxes"
tags: ["HSN Code", "SAC Code", "GST Classification", "India Invoices"]
authorName: "{{BRAND_NAME}} Tax Editorial Desk"
authorRole: "GST & Small-Business Billing Guides"
publishedAt: "2026-04-06"
updatedAt: "2026-04-10"
readingTimeMinutes: "5"
isPublished: true
featured: false
keywords: ["hsn vs sac code", "hsn digits turnover india", "sac codes for freelancers"]
---

If you have looked at an Indian tax invoice, you have probably noticed a 4-digit, 6-digit, or 8-digit number printed right next to every product or service line item. Those are **HSN** and **SAC** codes—two standardized numbering systems used under GST to classify what you are selling so tax rates stay consistent across the country.

You do not need to memorize thousands of customs tariff entries to use them properly. Here is everything you need to know in plain language.

> **Disclaimer:** HSN/SAC digit thresholds and tax slab notifications are periodically revised by the GST Council. Always **verify exact HSN/SAC classification and GST rates with your Chartered Accountant (CA) or tax advisor**.

---

## 1. HSN vs. SAC: What Is the Difference?

- **HSN (Harmonized System of Nomenclature):** Developed by the World Customs Organization, HSN codes classify **physical goods** (laptops, packaged food, furniture, apparel, hardware components).
- **SAC (Services Accounting Code):** Maintained for GST in India, SAC codes classify **intangible services** (software development, design consulting, marketing, legal retainers, SaaS subscriptions, logistics).

**Quick shortcut:**
- If you are shipping a physical item -> look up an **HSN code** (typically 4, 6, or 8 digits; never starts with `99`).
- If you are billing for time, expertise, or digital work -> look up a **SAC code** (always starts with **`99`** and is typically 6 digits).

---

## 2. How Do HSN Digits Work?

An HSN code reads like a zoom lens going from broad category to narrow product:
- **First 2 digits:** Chapter (e.g., `84` = Machinery / Computers, `61` = Knitted Apparel).
- **4 digits:** Heading (e.g., `8471` = Automatic data processing machines / laptops).
- **6 digits:** Sub-heading standardized globally.
- **8 digits:** Specific Indian tariff item used heavily in import/export customs and large B2B supply chains.

When invoicing B2B customers in India, **showing at least 4 to 6 digits** keeps your bills compatible with standard GSTR-1 HSN summary tables. Check CBIC's current aggregate annual turnover rules with your CA to confirm whether **4 digits** (for turnover up to ₹5 crore on B2B invoices) or **6 digits** (above ₹5 crore across B2B and B2C) are mandatory for your GSTIN.

---

## 3. Common SAC Codes for Indian Freelancers & Agencies

Service providers normally encounter `99` series SAC codes. A few widely used service headings include:

| SAC Code | Service Description | Common Use Case |
|---|---|---|
| `998313` | IT consulting and support services | Cloud setup, audits, technical architecture |
| `998314` | IT design and development services | Web apps, mobile apps, custom software |
| `998361` | Advertising services | Ad campaign management, creative retainers |
| `998391` | Specialty design services | UI/UX, branding, graphic & packaging design |
| `998231` | Accounting and auditing services | Bookkeeping, tax advisory |
| `998311` | Management consulting | Business strategy retainers |

Remember that two businesses in related industries may fall under slightly different sub-codes depending on the exact contractual scope. Confirm your primary SAC with your CA when registering or adding new services.

---

## 4. Practical Worked Example on an Invoice

Suppose an IT consultancy in Bengaluru (`29 - Karnataka`) sends an invoice for two different deliverables:
1. **Custom Web Application Development** (`SAC 998314`) — Qty `1`, Rate `₹80,000`, GST `18%` -> Taxable `₹80,000`, GST `₹14,400`.
2. **USB Security Hardware Tokens** (`HSN 852359`) — Qty `5`, Rate `₹2,000`, GST `18%` -> Taxable `₹10,000`, GST `₹1,800`.

Notice how placing goods and services on the same invoice is completely valid: simply enter each item's respective **HSN or SAC code** in the Code column and check the tax rate per row. At month-end, your accountant uses those codes directly when preparing your HSN-wise summary in GSTR-1.

---

## 5. Practical Lookup Tips and Common Mistakes to Avoid

Before assigning an HSN or SAC code to a new product or service line in your invoice catalog, keep these checks in mind:
1. **Do not rely on supplier guesses blindly:** Check the official CBIC GST Rate & HSN/SAC Search portal or ask your CA if a product has multiple variants (for example, raw components vs assembled electronic accessories).
2. **Watch composite vs mixed supplies:** When bundling delivery freight or installation charges inside an indivisible contract, the GST treatment often follows the principal supply rather than splitting tax rates separately—check composite supply rules with your CA.
3. **Avoid invalid or truncated placeholder numbers:** Entering `0000` or random 4 digits slows down buyer GSTR-2B validation and may cause accounting rejections.
4. **Update catalog defaults annually:** Whenever CBIC notifies revised rate slabs or mandatory HSN digit counts, refresh your saved catalog items so every invoice picks up accurate codes automatically.

---

## 6. How {{BRAND_NAME}} Organizes HSN & SAC Codes

In the [Invoice Generator](/create?template=in-gst), every line item includes an optional **HSN / SAC** input field that automatically prints in the `CODE` column on GST layouts and exports cleanly into Excel (`.xlsx`) and CSV sheets. If you save products or recurring retainers inside a signed-in workspace catalog, your SKU, HSN/SAC code, unit, and default tax rate auto-fill whenever you add that item to a new invoice. Remember that while {{BRAND_NAME}} formats your PDFs and calculates taxes accurately, it does not file GSTR-1 HSN summaries directly with the GST portal.
