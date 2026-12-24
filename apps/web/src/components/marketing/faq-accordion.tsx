'use client';

import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqEntry } from '@/lib/seo/schema';

interface FaqAccordionProps {
  items: FaqEntry[];
  className?: string;
  itemClassName?: string;
  questionClassName?: string;
  answerClassName?: string;
}

/**
 * Renders every FAQ answer directly into initial server HTML while animating
 * expand/collapse via CSS grid-rows so bots and screen readers always see all answers.
 */
export function FaqAccordion({
  items,
  className = 'divide-y divide-border border-y border-border rounded-xl bg-card overflow-hidden',
  itemClassName = 'p-4 sm:p-5',
  questionClassName = 'flex w-full items-center justify-between gap-4 text-start font-semibold text-sm sm:text-base text-foreground',
  answerClassName = 'text-xs sm:text-sm text-muted-foreground leading-relaxed',
}: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <div className={className}>
      {items.map((item, index) => {
        const open = openIndex === index;
        const panelId = `${baseId}-panel-${index}`;
        const triggerId = `${baseId}-trigger-${index}`;

        return (
          <div key={item.q} className={itemClassName}>
            <button
              id={triggerId}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenIndex(open ? null : index)}
              className={questionClassName}
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                  open ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={`grid transition-all duration-200 ${
                open ? 'grid-rows-[1fr] pt-3 opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className={answerClassName}>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
