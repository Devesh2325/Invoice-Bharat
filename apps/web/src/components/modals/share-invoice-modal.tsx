'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  DocumentModel,
  formatCurrency,
} from '@invoice/core';
import { getSiteUrl } from '@/config/site';
import { trackAnalyticsEvent } from '@/lib/analytics/tracker';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { syncWorkspaceData } from '@/lib/platform/data-sync';
import { buildShareMessages } from '@/lib/document/share-message';
import {
  Share2,
  Mail,
  MessageCircle,
  Copy,
  Printer,
  Download,
  Smartphone,
  Send,
  Check,
  Globe,
} from 'lucide-react';

interface ShareInvoiceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: DocumentModel;
  onDownloadPdf?: () => void;
  onPrint?: () => void;
}

/** Reads links made before links were signed. New links come from the server. */
export function decodePublicShareToken(token: string): { tenantId: string; docId: string } | null {
  try {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    let decoded = '';
    if (typeof window !== 'undefined' && window.atob) {
      decoded = window.atob(base64);
    } else {
      decoded = Buffer.from(base64, 'base64').toString('utf-8');
    }
    const [tenantId, docId] = decoded.split(':');
    if (tenantId && docId) {
      return { tenantId, docId };
    }
    return null;
  } catch {
    return null;
  }
}

export const ShareInvoiceModal: React.FC<ShareInvoiceModalProps> = ({
  open,
  onOpenChange,
  document,
  onDownloadPdf,
  onPrint,
}) => {
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [linkStatus, setLinkStatus] = useState<'none' | 'creating' | 'failed'>('none');
  const latestRequest = useRef(0);

  const docId = document.id;
  const docNumber = document.documentNumber;
  const clientName = document.client?.name || 'Customer';
  const { subject, text, textWithLink, emailBody } = buildShareMessages(document, link || '');

  // Each time this opens it starts without a link, because the document may have changed.
  useEffect(() => {
    latestRequest.current++;
    setLink(null);
    setLinkStatus('none');
    setCopied(false);
  }, [open, docId]);

  /** Nothing leaves this device until the user presses the button that calls this. */
  const createLink = async () => {
    const request = ++latestRequest.current;
    setLinkStatus('creating');
    let token: string | undefined;
    try {
      const { tenantId } = document;
      const hasWorkspace = tenantId && tenantId !== 'default' && tenantId !== 'guest';
      if (hasWorkspace) await syncWorkspaceData(tenantId);
      const res = await fetch(hasWorkspace ? `/api/workspaces/${encodeURIComponent(tenantId)}/share` : '/api/share/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hasWorkspace ? { documentId: docId } : { document }),
      });
      if (res.ok) token = (await res.json()).token;
    } catch {}
    if (latestRequest.current !== request) return;
    setLink(token ? `${getSiteUrl()}/share/${token}` : null);
    setLinkStatus(token ? 'none' : 'failed');
  };
  const handleCopyLink = () => {
    if (!link || !navigator.clipboard) return;
    navigator.clipboard.writeText(link);
    trackAnalyticsEvent('share_click', { channel: 'copy_link' });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (!link) return;
    trackAnalyticsEvent('share_click', { channel: 'native_share' });
    try {
      await navigator.share({ title: subject, text, url: link });
    } catch {
      // Closing the share sheet also ends up here.
    }
  };
  const cleanPhone = (document.client?.phone || '').replace(/[^0-9]/g, '');
  const whatsAppUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(textWithLink)}`
    : `https://wa.me/?text=${encodeURIComponent(textWithLink)}`;

  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(
    link || ''
  )}&text=${encodeURIComponent(text)}`;

  const smsUrl = `sms:${cleanPhone}?body=${encodeURIComponent(textWithLink)}`;
  const mailtoUrl = `mailto:${document.client?.email || ''}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(emailBody)}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-6 sm:p-7 border-border bg-card rounded-xl shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Share2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-foreground">
                <span>Send or share</span> <bdi translate="no">{docNumber}</bdi>
              </h3>
              <p className="text-xs text-muted-foreground" translate="no">
                {clientName} • {formatCurrency(document.summary?.grandTotal || 0, document.currency)}
              </p>
            </div>
          </div>
        </div>

        {!link ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Create a link your customer can open on any device, without signing in. Nothing is shared until you press the button.
            </p>
            {linkStatus === 'failed' && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                We could not create the link. Please try again, or send the PDF instead.
              </p>
            )}
            <Button
              onClick={createLink}
              disabled={linkStatus === 'creating'}
              className="w-full bg-primary text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <Globe className="h-4 w-4 me-2" />
              {linkStatus === 'creating' ? 'Creating secure link...' : 'Create link'}
            </Button>
          </div>
        ) : (
        <>
        <div className="space-y-1.5">
          <label htmlFor="share-link" className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Globe className="h-3.5 w-3.5 text-primary" />
            <span>Link for your customer (read-only)</span>
          </label>
          <div className="flex items-center gap-2">
            <Input
              id="share-link"
              readOnly
              dir="ltr"
              value={link}
              className="text-xs font-mono bg-muted/50 border-border select-all"
            />
            <Button
              size="sm"
              onClick={handleCopyLink}
              className="shrink-0 text-xs font-bold bg-primary hover:bg-primary-hover text-white shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 me-1" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 me-1" /> Copy Link
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-foreground">Instant Send Channels</div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">            {/* WhatsApp */}
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent('share_click', { channel: 'whatsapp' })}
              className="p-3 rounded-xl border border-border bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 transition-all text-center flex flex-col items-center justify-center gap-1.5 group"
            >
              <MessageCircle className="h-5 w-5 text-emerald-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">WhatsApp</span>
            </a>

            {/* Email */}
            <a
              href={mailtoUrl}
              onClick={() => trackAnalyticsEvent('share_click', { channel: 'email' })}
              className="p-3 rounded-xl border border-border bg-blue-500/10 hover:bg-blue-500/15 text-blue-700 dark:text-blue-300 transition-all text-center flex flex-col items-center justify-center gap-1.5 group"
            >
              <Mail className="h-5 w-5 text-blue-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">Email</span>
            </a>

            {/* SMS */}
            <a
              href={smsUrl}
              onClick={() => trackAnalyticsEvent('share_click', { channel: 'sms' })}
              className="p-3 rounded-xl border border-border bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 transition-all text-center flex flex-col items-center justify-center gap-1.5 group"
            >
              <Smartphone className="h-5 w-5 text-amber-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">SMS</span>
            </a>

            {/* Telegram */}
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent('share_click', { channel: 'telegram' })}
              className="p-3 rounded-xl border border-border bg-sky-500/10 hover:bg-sky-500/15 text-sky-700 dark:text-sky-300 transition-all text-center flex flex-col items-center justify-center gap-1.5 group"
            >
              <Send className="h-5 w-5 text-sky-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">Telegram</span>
            </a>
          </div>
        </div>

        {/* Native Web Share API (Mobile) */}
        {typeof navigator !== 'undefined' && 'share' in navigator && (
          <Button
            variant="outline"
            onClick={handleNativeShare}
            className="w-full text-xs font-bold border-border shadow-2xs"
          >
            <Share2 className="h-4 w-4 me-2 text-primary" />
            Share via Mobile Device Apps
          </Button>
        )}
        </>
        )}

        {/* Action Controls: PDF Download & Print */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            {onDownloadPdf && (
              <Button
                variant="outline"
                size="sm"
                onClick={onDownloadPdf}
                className="text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5 me-1 text-primary" /> Download PDF
              </Button>
            )}

            {onPrint && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  setTimeout(() => {
                    onPrint();
                  }, 250);
                }}
                className="text-xs font-semibold"
              >
                <Printer className="h-3.5 w-3.5 me-1" /> Print
              </Button>
            )}
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs text-muted-foreground"
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
