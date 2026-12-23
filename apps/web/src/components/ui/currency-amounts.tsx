import React from 'react';
import { CurrencyTotals, formatCurrency } from '@invoice/core';

/** One amount per currency, leaving out currencies with nothing to show. */
export function getCurrencyAmounts(
  totals: CurrencyTotals[],
  field: Exclude<keyof CurrencyTotals, 'currency'>,
  mainCurrency: string,
  showSign = false
): string[] {
  const rows = totals.filter((row) => row[field] !== 0);
  if (rows.length === 0) return [formatCurrency(0, mainCurrency)];
  return rows.map((row) => formatCurrency(row[field], row.currency, showSign ? { showSign } : undefined));
}

/** A long amount gets a smaller size so it stays on one line. Cards are narrowest on phones, and at `lg` beside the menu. */
function sizeFor(length: number): string {
  if (length <= 9) return 'text-lg sm:text-2xl lg:text-xl xl:text-2xl';
  if (length <= 11) return 'text-base sm:text-xl lg:text-base xl:text-xl';
  if (length <= 13) return 'text-sm sm:text-lg lg:text-sm xl:text-lg';
  if (length <= 15) return 'text-xs sm:text-base lg:text-xs xl:text-base';
  return 'text-[11px] sm:text-sm lg:text-[11px] xl:text-sm';
}

interface CurrencyAmountsProps {
  totals: CurrencyTotals[];
  field: Exclude<keyof CurrencyTotals, 'currency'>;
  mainCurrency: string;
  /** Large figures for summary cards. Otherwise the text size comes from the parent. */
  large?: boolean;
  showSign?: boolean;
  className?: string;
}

/** Shows money with one line per currency, because rupees and dollars can't be added together. */
export function CurrencyAmounts({ totals, field, mainCurrency, large, showSign, className = '' }: CurrencyAmountsProps) {
  const amounts = getCurrencyAmounts(totals, field, mainCurrency, showSign);
  const size = large ? sizeFor(Math.max(...amounts.map((amount) => amount.length))) : '';
  return (
    <div className={`tabular-nums ${size} ${className}`}>
      {amounts.map((amount) => (
        <div key={amount} className="whitespace-nowrap">
          {amount}
        </div>
      ))}
    </div>
  );
}
