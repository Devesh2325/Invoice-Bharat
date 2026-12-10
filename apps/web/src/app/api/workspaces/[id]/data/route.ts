import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { calculateDocument } from '@invoice/core';
import { canAccessWorkspace, csrfForbidden, handleErrors, isRateLimited, isSameOriginRequest, json, rateLimitedJson, stripDangerousKeys } from '@/lib/server/api-helpers';
import { DATA_COLLECTIONS, listItems, putItem } from '@/lib/server/workspace-data';

export const dynamic = 'force-dynamic';

const MAX_ITEM_BYTES = 3_000_000;
const ItemIdSchema = z.string().regex(/^[A-Za-z0-9._:-]{1,200}$/);
const WriteSchema = z.object({
  items: z
    .array(
      z.object({
        collection: z.enum(DATA_COLLECTIONS),
        id: ItemIdSchema,
        deleted: z.boolean().optional(),
        data: z.unknown().optional(),
      })
    )
    .max(100),
});

/** Everything changed since the last sync. Takes the time first, so a change made during the read isn't missed next time. */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  if (isRateLimited(request, 'workspace-data-get', 120, 60 * 1000)) {
    return rateLimitedJson('Too many sync requests. Please wait a moment.', 30);
  }
  if (!(await canAccessWorkspace(request, params.id))) return json({ error: 'Please sign in.' }, 401);
  return handleErrors(async () => {
    const serverTime = new Date().toISOString();
    const rawSince = new URL(request.url).searchParams.get('since') || undefined;
    const since = rawSince && !Number.isNaN(Date.parse(rawSince)) ? rawSince : undefined;
    return json({ items: await listItems(params.id, since), serverTime }, 200, { 'Cache-Control': 'no-store' });
  });
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  if (!isSameOriginRequest(request)) return csrfForbidden();
  if (isRateLimited(request, 'workspace-data-post', 120, 60 * 1000)) {
    return rateLimitedJson('Too many write requests. Please wait a moment.', 30);
  }
  if (!(await canAccessWorkspace(request, params.id))) return json({ error: 'Please sign in.' }, 401);
  const parsed = WriteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Invalid data.' }, 400);
  return handleErrors(async () => {
    const updatedAt = new Date().toISOString();
    const rejected: string[] = [];
    for (const item of parsed.data.items) {
      let itemData = stripDangerousKeys(item.data);
      if (!item.deleted && JSON.stringify(itemData ?? null).length > MAX_ITEM_BYTES) {
        rejected.push(`${item.collection}:${item.id}`);
        continue;
      }

      // Server-side calculation enforcement for invoice documents
      if (item.collection === 'documents' && itemData && typeof itemData === 'object' && !item.deleted) {
        try {
          const doc = itemData as any;
          if (Array.isArray(doc.items)) {
            const calculated = calculateDocument({
              currency: doc.currency,
              senderState: doc.sender?.address?.state,
              clientState: doc.client?.billingAddress?.state,
              items: doc.items,
              documentDiscountType: doc.documentDiscountType,
              documentDiscountValue: doc.documentDiscountValue,
              shippingFee: doc.shippingFee,
              extraCharges: doc.extraCharges,
              amountPaid: doc.amountPaid,
              refundedAmount: doc.refundedAmount,
              enableRoundOff: doc.enableRoundOff,
              roundingMode: doc.roundingMode,
              decimalPrecision: doc.decimalPrecision,
            });
            itemData = {
              ...doc,
              items: calculated.items,
              summary: calculated.summary,
            };
          }
        } catch (calcErr) {
          console.warn('Server recalculation fallback:', calcErr);
        }
      }

      await putItem(params.id, {
        collection: item.collection,
        id: item.id,
        updatedAt,
        ...(item.deleted ? { deleted: true } : { data: itemData }),
      });
    }
    return json({ ok: true, rejected });
  });
}
