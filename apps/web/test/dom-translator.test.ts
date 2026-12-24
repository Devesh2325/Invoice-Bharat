import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import * as plans from '../src/config/plans';
import { createPhraseTranslator } from '../src/lib/i18n/dom-translator';
import { SUPPORTED_LANGUAGES, loadDictionary } from '../src/lib/i18n/languages';
import phrases from '../src/lib/i18n/locales/hi-phrases.json';

const translate = createPhraseTranslator({
  Save: 'सहेजें',
  'Invoice #': 'इनवॉइस #',
  'Invoice ## saved': 'इनवॉइस $1$2 सहेजा गया',
  'Invoice ## from #': '$3 से इनवॉइस $1$2',
  'Bill in # currencies': '$1 मुद्राएं',
  '# remaining': '$1 बाकी',
  '{n} free invoice remaining': '$1 मुफ़्त इनवॉइस बाकी',
  'All {n}': 'सभी $1',
});

describe('phrase translator', () => {
  it('keeps the spacing around a translated phrase', () => {
    expect(translate('  Save ')).toBe('  सहेजें ');
  });

  it('leaves anything it does not know in English', () => {
    expect(translate('Acme Ltd')).toBe('Acme Ltd');
    expect(translate('1,250.00')).toBe('1,250.00');
  });

  it('carries values through, even when Hindi changes their order', () => {
    expect(translate('Bill in 11 currencies')).toBe('11 मुद्राएं');
    expect(translate('Invoice #INV-7 saved')).toBe('इनवॉइस #INV-7 सहेजा गया');
    expect(translate('Invoice #INV-7 from Acme')).toBe('Acme से इनवॉइस #INV-7');
  });

  it('does not treat a key that only contains a hash as a pattern', () => {
    expect(translate('Invoice #')).toBe('इनवॉइस #');
    expect(translate('Invoice Summary')).toBe('Invoice Summary');
  });

  it('matches a count only against a number, so a name is never changed', () => {
    expect(translate('All 18')).toBe('सभी 18');
    expect(translate('All Purpose Cleaner')).toBe('All Purpose Cleaner');
  });

  it('prefers the most specific phrase', () => {
    expect(translate('1 free invoice remaining')).toBe('1 मुफ़्त इनवॉइस बाकी');
    expect(translate('₹500 remaining')).toBe('₹500 बाकी');
  });
});

describe('loading a language', () => {
  const words = { default: { Save: 'Guardar' } };
  const noWait = () => Promise.resolve();

  it('tries again when the connection drops', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('reset')).mockRejectedValueOnce(new Error('reset')).mockResolvedValue(words);
    expect(await loadDictionary(load, () => true, noWait)).toEqual(words.default);
    expect(load).toHaveBeenCalledTimes(3);
  });

  it('gives up when another language was chosen meanwhile', async () => {
    let wanted = true;
    const load = vi.fn().mockImplementation(async () => {
      wanted = false;
      throw new Error('reset');
    });
    expect(await loadDictionary(load, () => wanted, noWait)).toBeNull();
    expect(load).toHaveBeenCalledTimes(1);
  });
});

describe('every language', () => {
  const hindi = Object.keys(phrases);
  const slots = (text: string) => [...new Set([...text.matchAll(/\$(\d)/g)].map(([, index]) => index))].sort();

  it.each(SUPPORTED_LANGUAGES.filter(({ load }) => load).map((language) => [language.englishName, language] as const))(
    '%s has the same phrases and values as Hindi',
    async (_name, language) => {
      const { default: dictionary } = await language.load!();
      expect(hindi.filter((key) => !(key in dictionary))).toEqual([]);
      expect(Object.keys(dictionary).filter((key) => !(key in phrases))).toEqual([]);
      const wrongValues = hindi.filter(
        (key) => !dictionary[key].trim() || slots(dictionary[key]).join() !== slots((phrases as Record<string, string>)[key]).join()
      );
      expect(wrongValues).toEqual([]);
    }
  );
});

describe('Hindi dictionary', () => {
  const toHindi = createPhraseTranslator(phrases as Record<string, string>);
  const HINDI = /[\u0900-\u097F]/;

  it('uses only values that its key provides', () => {
    for (const [key, value] of Object.entries(phrases as Record<string, string>)) {
      const slots = (key.match(/#|\{n\}/g) || []).length;
      for (const [, index] of value.matchAll(/\$(\d)/g)) {
        expect(Number(index), key).toBeLessThanOrEqual(slots);
      }
    }
  });

  it('covers the plan cards and the comparison table', () => {
    const cards: string[] = [plans.FREE_LIMIT_CLARIFICATION.anonymousSummary, plans.FREE_LIMIT_CLARIFICATION.signedInSummary];
    const collect = (value: unknown, key = '') => {
      if (Array.isArray(value)) value.forEach((item) => collect(item, key));
      else if (value && typeof value === 'object') Object.entries(value).forEach(([name, item]) => collect(item, name));
      else if (typeof value === 'string' && /^(description|cta|features|feature|free|pro|enterprise)$/.test(key)) cards.push(value);
    };
    collect(plans);
    const missing = [...new Set(cards)].filter((text) => /[a-z]{2}/.test(text) && !HINDI.test(toHindi(text)));
    expect(missing).toEqual([]);
  });

  // Fails when someone adds text to a page without its Hindi. Text held in code rather than in the
  // markup isn't checked here.
  it('covers the text written in the pages', () => {
    const src = path.resolve(__dirname, '../src');
    // English only: admin, legal pages, the blog, link preview images and the invoice itself.
    const skipped = /[\\/](admin|api|blog)[\\/]|(opengraph-image|admin-layout|privacy|terms|refund-policy|acceptable-use|blog|inline-document-canvas)[\w-]*(\.tsx$|[\\/])/;
    // Names, codes and formats that read the same in Hindi.
    const sameInHindi = new Set(['CGST (', 'SGST (', 'IGST (', 'CGST (9%)', 'SGST (9%)', 'PRO', 'Pro', 'ESC', 'Ctrl+K', 'Cmd + K / Ctrl + K', 'UPI', 'WhatsApp', 'SMS', 'Telegram', 'Google Docs', 'Google Sheets', 'Microsoft Word', 'Microsoft Excel', 'PDF (A4)', '#INV-2026-001', 'PO: PO-98421', 'Acme Corporation Inc.', '742 Evergreen Terrace', 'billing@acme.com', 'SKU:', 'and']);
    const entities: Record<string, string> = { amp: '&', apos: "'", quot: '"', lt: '<', gt: '>', nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', bull: '•', middot: '·', mdash: '—', ndash: '–', rarr: '→', larr: '←', times: '×', divide: '÷', le: '≤', ge: '≥', copy: '©', hellip: '…' };
    const missing: string[] = [];

    const scan = (file: string) => {
      const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const visit = (node: ts.Node) => {
        if (ts.isJsxElement(node)) {
          const { tagName, attributes } = node.openingElement;
          if (/^(code|pre|style|script|kbd)$/.test(tagName.getText())) return;
          if (attributes.properties.some((item) => item.getText() === 'translate="no"')) return;
        }
        if (ts.isJsxText(node)) {
          const text = node.text.replace(/&(\w+);/g, (all, name) => entities[name] ?? all).replace(/\s+/g, ' ').trim();
          if (/[A-Za-z]{2}/.test(text) && !sameInHindi.has(text) && toHindi(text) === text && !(text in phrases)) {
            missing.push(`${path.relative(src, file)}: ${text}`);
          }
          // A phrase ending in # can sit next to a separate value, so it must work without one.
          if (/\$\d/.test(toHindi(text))) missing.push(`${path.relative(src, file)}: ${text} shows a bare placeholder`);
        }
        ts.forEachChild(node, visit);
      };
      visit(source);
    };
    const walk = (folder: string) => {
      for (const entry of readdirSync(folder, { withFileTypes: true })) {
        const full = path.join(folder, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith('.tsx') && !skipped.test(full)) scan(full);
      }
    };
    walk(src);
    expect(missing).toEqual([]);
  });
});
