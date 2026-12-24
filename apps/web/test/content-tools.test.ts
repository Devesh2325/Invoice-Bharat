import { describe, expect, it } from 'vitest';
import { validateGstInvoiceNumber } from '@invoice/core';
import { TEMPLATES } from '@invoice/theme';
import { getMarkdownBlogPosts, getMarkdownBlogPostBySlug } from '@/lib/content/blog-loader';
import { countWords, parseMarkdownBlocks } from '@/lib/content/markdown';
import { countTemplateGuideWords, TEMPLATE_GUIDES } from '@/content/template-guides';
import {
  computeGstBreakdown,
  generateInvoiceNumberSeries,
} from '@/lib/tools/calculators';

describe('Phase 3 editorial content coverage & word counts', () => {
  it('loads all 8 markdown blog guides with >= 700 words each', () => {
    const posts = getMarkdownBlogPosts();
    expect(posts.length).toBeGreaterThanOrEqual(8);

    for (const post of posts) {
      const words = countWords(post.content);
      expect(words, `Post "${post.slug}" had only ${words} words`).toBeGreaterThanOrEqual(700);
      expect(post.title.length).toBeGreaterThan(10);
      expect(post.category.length).toBeGreaterThan(2);
      expect(post.readingTimeMinutes).toBeGreaterThanOrEqual(1);
      expect(parseMarkdownBlocks(post.content).length).toBeGreaterThan(5);
    }

    expect(getMarkdownBlogPostBySlug('gst-invoicing-rules-india-guide')?.slug).toBe(
      'gst-invoice-format-india-mandatory-fields'
    );
  });

  it('provides unique 400-600 word guides with 3-4 FAQs for every template', () => {
    const templateIds = Object.keys(TEMPLATES);
    const outOfRange: string[] = [];
    for (const id of templateIds) {
      const guide = TEMPLATE_GUIDES[id];
      expect(guide, `Missing guide for template ${id}`).toBeDefined();
      expect(guide.faqs.length).toBeGreaterThanOrEqual(3);
      expect(guide.faqs.length).toBeLessThanOrEqual(4);

      const words = countTemplateGuideWords(guide);
      if (words < 400 || words > 600) {
        outOfRange.push(`${id}: ${words}`);
      }
    }
    expect(outOfRange, `Guides outside 400-600 words: ${outOfRange.join(', ')}`).toEqual([]);
  });
});

describe('Phase 3 mini tool calculators', () => {
  it('computes GST exclusive and inclusive intra/inter-state breakdowns', () => {
    const intraExcl = computeGstBreakdown({
      amount: 10000,
      gstRatePercent: 18,
      mode: 'exclusive',
      supplyType: 'intra',
    });
    expect(intraExcl.taxableValue).toBe(10000);
    expect(intraExcl.cgstAmount).toBe(900);
    expect(intraExcl.sgstAmount).toBe(900);
    expect(intraExcl.igstAmount).toBe(0);
    expect(intraExcl.totalAmount).toBe(11800);

    const interIncl = computeGstBreakdown({
      amount: 11800,
      gstRatePercent: 18,
      mode: 'inclusive',
      supplyType: 'inter',
    });
    expect(interIncl.taxableValue).toBe(10000);
    expect(interIncl.igstAmount).toBe(1800);
    expect(interIncl.cgstAmount).toBe(0);
    expect(interIncl.totalAmount).toBe(11800);
  });

  it('gives CGST and SGST the same amount', () => {
    for (const mode of ['exclusive', 'inclusive'] as const) {
      const gst = computeGstBreakdown({ amount: 299.97, gstRatePercent: 18, mode, supplyType: 'intra' });
      expect(gst.cgstAmount).toBe(gst.sgstAmount);
      expect(gst.taxableValue + gst.cgstAmount + gst.sgstAmount).toBeCloseTo(gst.totalAmount, 2);
    }
    expect(computeGstBreakdown({ amount: 299.97, gstRatePercent: 18, mode: 'exclusive', supplyType: 'intra' }).cgstAmount).toBe(27);
  });

  it('generates sequential invoice numbers and validates Rule 46 constraints', () => {
    const list = generateInvoiceNumberSeries({
      prefix: 'INV',
      separator: '/',
      yearSegment: '26-27',
      padding: 4,
      startSeq: 9,
      count: 3,
    });
    expect(list).toEqual(['INV/26-27/0009', 'INV/26-27/0010', 'INV/26-27/0011']);
    expect(validateGstInvoiceNumber(list[0]).valid).toBe(true);
    expect(validateGstInvoiceNumber('LONGER-COMPANY/FY2026-27/00001').within16Chars).toBe(false);
    expect(validateGstInvoiceNumber('INV 2026').allowedCharsOnly).toBe(false);
  });
});
