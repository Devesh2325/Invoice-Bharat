'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, AlertTriangle, X } from 'lucide-react';
import { computeEffectiveInvoiceStatus, type DocumentModel } from '@invoice/core';
import { TenantApi } from '@invoice/api';
import { useTenant } from '@/lib/auth/tenant-context';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from './dropdown-menu';

/** What the person has read or dismissed, as `invoice ID:due date`, so a new due date can remind them again. */
interface Seen {
  read: string[];
  dismissed: string[];
}

const NOTHING_SEEN: Seen = { read: [], dismissed: [] };
const seenKey = (tenantId: string) => `billcraft_notifications_seen_${tenantId}`;
const reminderId = (doc: DocumentModel) => `${doc.id}:${doc.dueDate}`;

function loadSeen(tenantId: string): Seen {
  try {
    return { ...NOTHING_SEEN, ...JSON.parse(window.localStorage.getItem(seenKey(tenantId)) || '{}') };
  } catch {
    return NOTHING_SEEN;
  }
}

/** Reminders for the workspace's own overdue invoices. */
export const NotificationCenter: React.FC = () => {
  const { activeTenant } = useTenant();
  const tenantId = activeTenant?.id;
  const [overdue, setOverdue] = useState<DocumentModel[]>([]);
  const [seen, setSeen] = useState<Seen>(NOTHING_SEEN);

  useEffect(() => {
    setOverdue([]);
    if (!tenantId) return;
    setSeen(loadSeen(tenantId));
    let cancelled = false;
    const load = async () => {
      try {
        const docs = await TenantApi.getDocuments(tenantId);
        if (cancelled) return;
        setOverdue(
          docs
            .filter((doc) => doc.type === 'invoice' && computeEffectiveInvoiceStatus(doc) === 'overdue')
            .sort((a, b) => (b.dueDate || '').localeCompare(a.dueDate || ''))
        );
      } catch (err) {
        console.error('Failed to load notifications:', err);
      }
    };
    load();
    window.addEventListener('billcraft-data-changed', load);
    window.addEventListener('billcraft-data-synced', load);
    return () => {
      cancelled = true;
      window.removeEventListener('billcraft-data-changed', load);
      window.removeEventListener('billcraft-data-synced', load);
    };
  }, [tenantId]);

  const notifications = useMemo(
    () => overdue.filter((doc) => !seen.dismissed.includes(reminderId(doc))),
    [overdue, seen]
  );
  const unreadCount = notifications.filter((doc) => !seen.read.includes(reminderId(doc))).length;

  const updateSeen = (next: Seen) => {
    setSeen(next);
    if (!tenantId) return;
    try {
      window.localStorage.setItem(seenKey(tenantId), JSON.stringify(next));
    } catch {}
  };

  const markAllRead = () => updateSeen({ ...seen, read: notifications.map(reminderId) });
  const dismiss = (id: string) => updateSeen({ ...seen, dismissed: [...seen.dismissed, id] });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors focus:outline-hidden"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-80 p-0 border-border bg-card shadow-xl rounded-xl overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5 bg-muted/40">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-foreground">Notifications</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-rose-500/10 px-1.5 py-0.2 text-[10px] font-bold text-rose-600">
                {`${unreadCount} unread`}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-[11px] font-semibold text-primary hover:underline"
            >
              Mark all as read
            </button>
          )}
        </div>

        <div className="max-h-72 overflow-y-auto divide-y divide-border/50">
          {notifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              No notifications at this time.
            </div>
          ) : (
            notifications.map((doc) => {
              const id = reminderId(doc);
              return (
                <div
                  key={id}
                  className={`p-3 text-xs transition-colors relative flex items-start gap-2.5 ${
                    seen.read.includes(id) ? 'bg-card' : 'bg-primary/5 font-medium'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-500" />
                  <Link href={`/edit/${doc.id}`} className="flex-1 pr-4 hover:underline">
                    <div className="text-foreground font-semibold text-[11px] leading-normal">
                      {`Invoice #${doc.documentNumber} for ${doc.client?.name || 'Customer'} is past due.`}
                    </div>
                    <div className="text-muted-foreground text-[10px] mt-0.5">{`Was due on ${doc.dueDate}`}</div>
                  </Link>
                  <button
                    onClick={() => dismiss(id)}
                    className="text-muted-foreground/50 hover:text-foreground text-[10px] p-0.5 absolute top-2 right-2"
                    title="Dismiss"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
