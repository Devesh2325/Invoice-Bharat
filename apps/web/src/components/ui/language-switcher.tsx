'use client';

import React from 'react';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { SUPPORTED_LANGUAGES, findLanguage, preloadDictionary } from '@/lib/i18n/languages';
import { Check, ChevronDown, Globe, Loader2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface LanguageSwitcherProps {
  compact?: boolean;
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  compact = false,
  className = '',
}) => {
  const { language, loadingLanguage, setLanguage } = useTranslation();
  const chosen = findLanguage(loadingLanguage ?? language) ?? SUPPORTED_LANGUAGES[0];

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        // Most people pick a language their browser already prefers, so those words start downloading straight away.
        if (open) navigator.languages.forEach((preferred) => preloadDictionary(preferred.slice(0, 2)));
      }}
    >
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors focus:outline-hidden ${className}`}
          title="Change Language"
          aria-label="Change Language"
          aria-busy={Boolean(loadingLanguage)}
        >
          {loadingLanguage ? (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
          ) : (
            <Globe className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className={compact ? 'font-mono text-[11px] uppercase [@media(max-width:359px)]:hidden' : 'text-xs'} translate="no">
            {compact ? chosen.code : chosen.label}
          </span>
          {!compact && <ChevronDown className="h-3 w-3 shrink-0 opacity-70" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 p-1 border-border bg-card shadow-lg z-50">
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isSelected = chosen.code === lang.code;
          return (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => setLanguage(lang.code)}
              onPointerEnter={() => preloadDictionary(lang.code)}
              onFocus={() => preloadDictionary(lang.code)}
              className={`flex items-center justify-between gap-2 text-sm px-2.5 py-2 rounded-md cursor-pointer ${
                isSelected ? 'font-bold bg-primary/10 text-primary' : 'text-foreground'
              }`}
            >
              <span translate="no" lang={lang.code}>{lang.label}</span>
              {isSelected ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
              ) : (
                lang.code !== 'en' && <span translate="no" className="text-xs text-muted-foreground">{lang.englishName}</span>
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
