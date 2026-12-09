import React from 'react';
import Link from 'next/link';
import { parseMarkdownBlocks } from '@/lib/content/markdown';

function isSafeLinkHref(href: string): boolean {
  return href.startsWith('/') || href.startsWith('https://') || href.startsWith('http://');
}

function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*]+\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[13px] text-foreground"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeLinkHref(linkMatch[2])) {
        const [, label, href] = linkMatch;
        if (href.startsWith('/')) {
          tokens.push(
            <Link key={key++} href={href} className="font-medium text-primary underline underline-offset-4 hover:opacity-85">
              {label}
            </Link>
          );
        } else {
          tokens.push(
            <a
              key={key++}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-4 hover:opacity-85"
            >
              {label}
            </a>
          );
        }
      } else {
        tokens.push(token);
      }
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIdx = pattern.lastIndex;
  }

  if (lastIdx < text.length) {
    tokens.push(text.slice(lastIdx));
  }
  return tokens;
}

export function MarkdownContent({ content }: { content: string }) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className="space-y-5 text-[15px] leading-relaxed text-foreground/90">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          if (block.level === 1) {
            // Skip duplicate H1 inside article body if title H1 is rendered in header
            return index === 0 ? null : (
              <h2 key={index} className="pt-4 text-2xl font-semibold tracking-tight text-foreground">
                {renderInline(block.text)}
              </h2>
            );
          }
          if (block.level === 2) {
            return (
              <h2 key={index} className="pt-4 text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                {renderInline(block.text)}
              </h2>
            );
          }
          return (
            <h3 key={index} className="pt-2 text-lg font-semibold text-foreground">
              {renderInline(block.text)}
            </h3>
          );
        }

        if (block.type === 'paragraph') {
          return <p key={index}>{renderInline(block.text)}</p>;
        }

        if (block.type === 'ul') {
          return (
            <ul key={index} className="list-disc pl-6 space-y-2">
              {block.items.map((item, idx) => (
                <li key={idx}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={index} className="list-decimal pl-6 space-y-2">
              {block.items.map((item, idx) => (
                <li key={idx}>{renderInline(item)}</li>
              ))}
            </ol>
          );
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote
              key={index}
              className="rounded-r-lg border-l-4 border-amber-500/70 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-sm text-foreground/90"
            >
              {renderInline(block.text)}
            </blockquote>
          );
        }

        if (block.type === 'code') {
          return (
            <pre
              key={index}
              className="overflow-x-auto rounded-lg border border-border bg-slate-950 p-4 text-xs text-slate-100"
            >
              <code>{block.code}</code>
            </pre>
          );
        }

        if (block.type === 'hr') {
          return <hr key={index} className="border-border my-6" />;
        }

        if (block.type === 'table') {
          return (
            <div key={index} className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/60 text-xs font-semibold uppercase text-muted-foreground">
                  <tr>
                    {block.headers.map((head, hi) => (
                      <th key={hi} className="px-4 py-2.5 border-b border-border">
                        {renderInline(head)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {block.rows.map((row, ri) => (
                    <tr key={ri} className="hover:bg-muted/20">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-4 py-2.5">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
