import { describe, it, expect } from 'vitest';
import { calculateDocument } from '../src/calculations/financial-engine';
import {
  getCurrencyConfig,
  getCurrencyTaxProfile,
  formatCurrency,
  CURRENCIES,
} from '../src/types/currency';
import { generateVerifiedUpiQrSvgDataUrl } from '../src/types/document';
import type { DocumentModel } from '../src/types/document';

describe('Global Multi-Country User Simulation & Tax Calculations', () => {
  // =========================================================================
  // 1. INDIA (INR) — Goods & Services Tax (GST)
  // =========================================================================
  describe('User Persona: India (INR — GSTIN, CGST/SGST/IGST, HSN, UPI)', () => {
    it('accurately computes intra-state GST (50% CGST + 50% SGST) with HSN codes', () => {
      const doc = calculateDocument({
        currency: 'INR',
        senderState: '27 - Maharashtra',
        clientState: '27 - Maharashtra',
        items: [
          {
            description: 'Cloud Infrastructure Setup',
            hsnCode: '998313',
            quantity: 1,
            unitPrice: 50000,
            taxRate: 18,
          },
          {
            description: 'Hardware Server Maintenance',
            hsnCode: '998717',
            quantity: 2,
            unitPrice: 15000,
            taxRate: 18,
          },
        ],
      });

      expect(doc.summary.subtotal).toBe(80000);
      expect(doc.summary.taxableSubtotal).toBe(80000);
      expect(doc.summary.gstSupplyType).toBe('intra');
      expect(doc.summary.cgstTotal).toBe(7200); // 9% of 80,000
      expect(doc.summary.sgstTotal).toBe(7200); // 9% of 80,000
      expect(doc.summary.igstTotal).toBe(0);
      expect(doc.summary.totalTax).toBe(14400); // 18% of 80,000
      expect(doc.summary.grandTotal).toBe(94400);
      expect(formatCurrency(doc.summary.grandTotal, 'INR')).toBe('₹94,400.00');
    });

    it('accurately computes inter-state GST (100% IGST) between different Indian states', () => {
      const doc = calculateDocument({
        currency: 'INR',
        senderState: '27 - Maharashtra',
        clientState: '09 - Uttar Pradesh',
        items: [
          {
            description: 'Digital Marketing & Content Strategy',
            hsnCode: '998365',
            quantity: 1,
            unitPrice: 100000,
            taxRate: 18,
          },
        ],
      });

      expect(doc.summary.gstSupplyType).toBe('inter');
      expect(doc.summary.cgstTotal).toBe(0);
      expect(doc.summary.sgstTotal).toBe(0);
      expect(doc.summary.igstTotal).toBe(18000); // 18% of 100,000
      expect(doc.summary.grandTotal).toBe(118000);
    });

    it('generates valid compliant UPI QR code for instant mobile payments', () => {
      const svg = generateVerifiedUpiQrSvgDataUrl({
        upiId: 'merchant@okaxis',
        payeeName: 'Shiv Logistics Pvt Ltd',
        amount: 118000,
        currency: 'INR',
        invoiceNumber: 'INV-2026-0001',
      });
      expect(svg).toBeDefined();
      expect(typeof svg).toBe('string');
      expect(svg.startsWith('data:image/svg+xml')).toBe(true);
    });
  });

  // =========================================================================
  // 2. UNITED STATES (USD) — US Sales Tax & ACH
  // =========================================================================
  describe('User Persona: United States (USD — Sales Tax, Net 30, ACH Routing)', () => {
    it('handles US Sales Tax (e.g. 8.25% California local district tax) with discounts and shipping', () => {
      const profile = getCurrencyTaxProfile('USD');
      expect(profile.taxLabel).toBe('Sales Tax');
      expect(profile.taxIdLabel).toBe('EIN / Tax ID');
      expect(profile.routingLabel).toBe('Routing number');

      const doc = calculateDocument({
        currency: 'USD',
        items: [
          {
            description: 'Enterprise Web Application Consulting',
            quantity: 40, // 40 hours
            unitPrice: 150, // $6,000
            discountType: 'percentage',
            discountValue: 10, // 10% discount -> $5,400
            taxRate: 8.25, // 8.25% Sales tax
          },
        ],
        shippingFee: 50, // $50 courier
        extraCharges: 25, // $25 processing fee
      });

      expect(doc.summary.subtotal).toBe(6000);
      expect(doc.summary.discountTotal).toBe(600);
      expect(doc.summary.taxableSubtotal).toBe(5400);
      expect(doc.summary.totalTax).toBe(445.5); // 8.25% of 5,400
      expect(doc.summary.shippingFee).toBe(50);
      expect(doc.summary.extraCharges).toBe(25);
      expect(doc.summary.grandTotal).toBe(5920.5);
      expect(formatCurrency(doc.summary.grandTotal, 'USD')).toBe('$5,920.50');
    });

    it('handles tax-exempt B2B services in the US (0% tax rate)', () => {
      const doc = calculateDocument({
        currency: 'USD',
        items: [
          {
            description: 'Software Architecture Review',
            quantity: 1,
            unitPrice: 12500,
            taxRate: 0,
          },
        ],
      });

      expect(doc.summary.totalTax).toBe(0);
      expect(doc.summary.grandTotal).toBe(12500);
    });
  });

  // =========================================================================
  // 3. UNITED KINGDOM (GBP) — UK Value Added Tax (VAT 20%)
  // =========================================================================
  describe('User Persona: United Kingdom (GBP — VAT 20%, Sort Code)', () => {
    it('applies standard 20% UK VAT with Sort Code and Account Number', () => {
      const profile = getCurrencyTaxProfile('GBP');
      expect(profile.taxLabel).toBe('VAT');
      expect(profile.taxIdLabel).toBe('VAT Reg No.');
      expect(profile.routingLabel).toBe('Sort code');
      expect(profile.defaultTaxRate).toBe(20);

      const doc = calculateDocument({
        currency: 'GBP',
        items: [
          {
            description: 'Creative Brand Direction & UX',
            quantity: 1,
            unitPrice: 4500,
            taxRate: 20,
          },
        ],
      });

      expect(doc.summary.subtotal).toBe(4500);
      expect(doc.summary.totalTax).toBe(900); // 20% of 4,500
      expect(doc.summary.grandTotal).toBe(5400);
      expect(formatCurrency(doc.summary.grandTotal, 'GBP')).toBe('£5,400.00');
    });
  });

  // =========================================================================
  // 4. EUROPEAN UNION (EUR) — EU VAT (19% Germany, 20% France) & Reverse Charge
  // =========================================================================
  describe('User Persona: European Union (EUR — EU VAT & Reverse Charge Mechanism)', () => {
    it('handles German domestic standard VAT (19%) with IBAN/BIC', () => {
      const profile = getCurrencyTaxProfile('EUR');
      expect(profile.taxLabel).toBe('VAT');
      expect(profile.routingLabel).toBe('IBAN / BIC');

      const doc = calculateDocument({
        currency: 'EUR',
        items: [
          {
            description: 'Industrie 4.0 IoT Gateway Beratung',
            quantity: 1,
            unitPrice: 8000,
            taxRate: 19,
          },
        ],
      });

      expect(doc.summary.subtotal).toBe(8000);
      expect(doc.summary.totalTax).toBe(1520); // 19% of 8,000
      expect(doc.summary.grandTotal).toBe(9520);
      expect(formatCurrency(doc.summary.grandTotal, 'EUR')).toContain('9,520.00');
    });

    it('calculates B2B intra-community reverse charge supply (0% VAT rate with invoice note)', () => {
      const doc = calculateDocument({
        currency: 'EUR',
        items: [
          {
            description: 'Cross-Border B2B Consulting (Germany to France)',
            quantity: 1,
            unitPrice: 15000,
            taxRate: 0,
          },
        ],
      });

      expect(doc.summary.totalTax).toBe(0);
      expect(doc.summary.grandTotal).toBe(15000);
    });
  });

  // =========================================================================
  // 5. CANADA (CAD) — GST/HST (13% Ontario, 5% Alberta)
  // =========================================================================
  describe('User Persona: Canada (CAD — Harmonized Sales Tax HST / GST)', () => {
    it('calculates Ontario 13% HST accurately', () => {
      const profile = getCurrencyTaxProfile('CAD');
      expect(profile.taxLabel).toBe('GST/HST');
      expect(profile.routingLabel).toBe('Transit No.');

      const doc = calculateDocument({
        currency: 'CAD',
        items: [
          {
            description: 'Toronto Financial Audit Services',
            quantity: 1,
            unitPrice: 10000,
            taxRate: 13,
          },
        ],
      });

      expect(doc.summary.totalTax).toBe(1300);
      expect(doc.summary.grandTotal).toBe(11300);
      expect(formatCurrency(doc.summary.grandTotal, 'CAD')).toBe('CA$11,300.00');
    });
  });

  // =========================================================================
  // 6. AUSTRALIA (AUD) — Goods and Services Tax (GST 10%) & ABN
  // =========================================================================
  describe('User Persona: Australia (AUD — ABN, BSB, GST 10%)', () => {
    it('applies 10% Australian GST with ABN identifier', () => {
      const profile = getCurrencyTaxProfile('AUD');
      expect(profile.taxLabel).toBe('GST');
      expect(profile.taxIdLabel).toBe('ABN');
      expect(profile.routingLabel).toBe('BSB');
      expect(profile.defaultTaxRate).toBe(10);

      const doc = calculateDocument({
        currency: 'AUD',
        items: [
          {
            description: 'Sydney Architecture & Design Consultation',
            quantity: 5,
            unitPrice: 600,
            taxRate: 10,
          },
        ],
      });

      expect(doc.summary.subtotal).toBe(3000);
      expect(doc.summary.totalTax).toBe(300);
      expect(doc.summary.grandTotal).toBe(3300);
      expect(formatCurrency(doc.summary.grandTotal, 'AUD')).toBe('AU$3,300.00');
    });
  });

  // =========================================================================
  // 7. UNITED ARAB EMIRATES (AED) — UAE Value Added Tax (VAT 5%) & TRN
  // =========================================================================
  describe('User Persona: United Arab Emirates (AED — TRN, 5% VAT)', () => {
    it('calculates 5% UAE VAT with TRN', () => {
      const profile = getCurrencyTaxProfile('AED');
      expect(profile.taxLabel).toBe('VAT');
      expect(profile.taxIdLabel).toBe('TRN');
      expect(profile.defaultTaxRate).toBe(5);

      const doc = calculateDocument({
        currency: 'AED',
        items: [
          {
            description: 'Dubai Logistics & Freight Forwarding',
            quantity: 1,
            unitPrice: 20000,
            taxRate: 5,
          },
        ],
      });

      expect(doc.summary.totalTax).toBe(1000);
      expect(doc.summary.grandTotal).toBe(21000);
      expect(formatCurrency(doc.summary.grandTotal, 'AED')).toBe('AED 21,000.00');
    });
  });

  // =========================================================================
  // 8. SINGAPORE (SGD) — Singapore GST 9% (Current Standard IRAS Rate)
  // =========================================================================
  describe('User Persona: Singapore (SGD — GST 9%, UEN)', () => {
    it('calculates current 9% Singapore GST with UEN', () => {
      const profile = getCurrencyTaxProfile('SGD');
      expect(profile.taxLabel).toBe('GST');
      expect(profile.taxIdLabel).toBe('UEN / GST Reg No.');
      expect(profile.defaultTaxRate).toBe(9);

      const doc = calculateDocument({
        currency: 'SGD',
        items: [
          {
            description: 'Marina Bay Financial Technology Consulting',
            quantity: 1,
            unitPrice: 10000,
            taxRate: 9,
          },
        ],
      });

      expect(doc.summary.totalTax).toBe(900);
      expect(doc.summary.grandTotal).toBe(10900);
      expect(formatCurrency(doc.summary.grandTotal, 'SGD')).toBe('S$10,900.00');
    });
  });

  // =========================================================================
  // 9. JAPAN (JPY) — Japanese Consumption Tax (10%) & 0 Decimals
  // =========================================================================
  describe('User Persona: Japan (JPY — Qualified Invoice T+13, 0 Decimals)', () => {
    it('calculates 10% Japanese Consumption Tax with integer Yen amounts (0 decimals)', () => {
      const cfg = getCurrencyConfig('JPY');
      expect(cfg.decimalPlaces).toBe(0);

      const profile = getCurrencyTaxProfile('JPY');
      expect(profile.taxLabel).toBe('Consumption Tax');
      expect(profile.taxIdLabel).toContain('T+13');
      expect(profile.defaultTaxRate).toBe(10);

      const doc = calculateDocument({
        currency: 'JPY',
        items: [
          {
            description: 'Tokyo Cloud Solutions & Support',
            quantity: 1,
            unitPrice: 250000,
            taxRate: 10,
          },
        ],
      });

      expect(doc.summary.subtotal).toBe(250000);
      expect(doc.summary.totalTax).toBe(25000);
      expect(doc.summary.grandTotal).toBe(275000);
      expect(formatCurrency(doc.summary.grandTotal, 'JPY')).toBe('¥275,000');
    });
  });

  // =========================================================================
  // 10. SWITZERLAND (CHF) — Swiss VAT (MWST 8.1%)
  // =========================================================================
  describe('User Persona: Switzerland (CHF — Swiss MWST 8.1%)', () => {
    it('applies current Swiss VAT rate of 8.1% with CHE-UID number', () => {
      const profile = getCurrencyTaxProfile('CHF');
      expect(profile.taxLabel).toBe('MWST/TVA');
      expect(profile.taxIdLabel).toBe('CHE-UID / MWST');
      expect(profile.defaultTaxRate).toBe(8.1);

      const doc = calculateDocument({
        currency: 'CHF',
        items: [
          {
            description: 'Zurich Private Wealth Advisory Report',
            quantity: 1,
            unitPrice: 10000,
            taxRate: 8.1,
          },
        ],
      });

      expect(doc.summary.totalTax).toBe(810);
      expect(doc.summary.grandTotal).toBe(10810);
      expect(formatCurrency(doc.summary.grandTotal, 'CHF')).toBe('CHF 10’810.00');
    });
  });

  // =========================================================================
  // 11. KUWAIT (KWD) — 3 Decimal Places Precision
  // =========================================================================
  describe('User Persona: Kuwait (KWD — 3 Decimals, KD symbol)', () => {
    it('correctly handles 3-digit decimal precision without floating point errors', () => {
      const cfg = getCurrencyConfig('KWD');
      expect(cfg.decimalPlaces).toBe(3);

      const doc = calculateDocument({
        currency: 'KWD',
        items: [
          {
            description: 'Petroleum Logistics & Freight Support',
            quantity: 1,
            unitPrice: 125.75, // 125.750 KD
            taxRate: 0,
          },
        ],
      });

      expect(doc.summary.grandTotal).toBe(125.75);
      expect(formatCurrency(doc.summary.grandTotal, 'KWD')).toBe('KD 125.750');
    });
  });
});
