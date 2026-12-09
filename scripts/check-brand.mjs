#!/usr/bin/env node
/**
 * Brand centralization guard script (`pnpm check:brand`).
 * Fails if any legacy brand string or hardcoded legacy domain appears outside
 * the single config file (`packages/core/src/config/site.ts`), `RENAME.md`,
 * and historical Phase 0 notes (`docs/PLAN.md`).
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const LEGACY_BRAND_A = ['inv', 'oxa'].join('');
const LEGACY_DOMAIN_A = ['inv', 'oxa', '.io'].join('');
const LEGACY_DOMAIN_B = ['bill', 'craft', '.io'].join('');
const LEGACY_VERCEL_DOMAIN = ['invoice-generator-web-xi', '.vercel.app'].join('');
const LEGACY_DISPLAY_B = ['Bill', 'Craft'].join('');

const PATTERNS = [
  { label: 'legacy brand name', regex: new RegExp(LEGACY_BRAND_A, 'i') },
  { label: 'legacy domain', regex: new RegExp(LEGACY_DOMAIN_A.replace(/\./g, '\\.'), 'i') },
  { label: 'legacy domain (older)', regex: new RegExp(LEGACY_DOMAIN_B.replace(/\./g, '\\.'), 'i') },
  { label: 'hardcoded Vercel URL', regex: new RegExp(LEGACY_VERCEL_DOMAIN.replace(/\./g, '\\.'), 'i') },
  { label: 'legacy display brand', regex: new RegExp(`\\b${LEGACY_DISPLAY_B}\\b`) },
];

const ALLOWED_EXACT_FILES = new Set([
  'packages/core/src/config/site.ts',
  'RENAME.md',
  'docs/PLAN.md',
]);

const IGNORED_DIRS = new Set([
  '.git',
  'node_modules',
  '.next',
  '.turbo',
  'dist',
  '.dart_tool',
  'backups',
  '.data',
  'coverage',
  'test-results',
  'playwright-report',
  'mobile_flutter',
]);

const IGNORED_FILES = new Set([
  'pnpm-lock.yaml',
  '.env',
  '.env.local',
]);

const TEXT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
  '.json', '.md', '.mdx', '.css', '.html', '.txt',
  '.yaml', '.yml', '.example', '.sql',
]);

function shouldCheckFile(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  if (ALLOWED_EXACT_FILES.has(norm)) return false;
  const base = path.basename(norm);
  if (IGNORED_FILES.has(base) || base.startsWith('.env.local')) return false;
  if (norm.startsWith('apps/mobile_flutter/')) return false;
  if (base === '.env.example') return true;
  const ext = path.extname(base).toLowerCase();
  return TEXT_EXTENSIONS.has(ext);
}

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full).replace(/\\/g, '/');
    if (rel.startsWith('apps/mobile_flutter')) continue;
    if (entry.isDirectory()) {
      walk(full, results);
    } else if (entry.isFile() && shouldCheckFile(rel)) {
      results.push({ full, rel });
    }
  }
  return results;
}

const files = walk(ROOT);
const violations = [];

for (const { full, rel } of files) {
  const content = fs.readFileSync(full, 'utf8');
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    for (const rule of PATTERNS) {
      if (rule.regex.test(line)) {
        violations.push({
          file: rel,
          line: i + 1,
          rule: rule.label,
          snippet: line.trim().slice(0, 140),
        });
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`\n[check:brand] FAILED — found ${violations.length} hardcoded brand/domain reference(s):\n`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line} (${v.rule}) -> ${v.snippet}`);
  }
  console.error('\nMove brand/domain references into packages/core/src/config/site.ts (re-exported via apps/web/src/config/site.ts).\n');
  process.exit(1);
}

console.log(`[check:brand] PASSED — checked ${files.length} files with 0 hardcoded brand/domain leaks.`);
