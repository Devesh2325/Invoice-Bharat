import { getCurrencyTaxProfile } from '@invoice/core';

export interface TaxPlace {
  state: string;
  country: string;
  taxId: string;
}

interface ItemCodes {
  hsnCode: string;
  taxRate: number;
}

export interface CurrencyFields {
  sender: TaxPlace;
  client: TaxPlace & { name: string };
  items: Record<string, ItemCodes>;
}

/** What each field held in every currency used so far, and what the last switch left in it. */
export type CurrencyMemory = Map<string, { applied: string; saved: Record<string, unknown> }>;

type Profile = ReturnType<typeof getCurrencyTaxProfile>;

const isIndianState = (state: string) => /^\d{2} - /.test(state);
// The Indian state decides the GST, so it's asked for and never assumed.
const defaultState = (profile: Profile) => (profile.isIndiaGst ? '' : profile.defaultState);

/** A business in the old currency's own country moves to the new one. Its tax ID means nothing there. */
function movePlace<T extends TaxPlace>(place: T, from: Profile, to: Profile): T {
  const isLocal =
    !place.country ||
    place.country.toLowerCase() === from.defaultCountry.toLowerCase() ||
    (from.isIndiaGst && isIndianState(place.state));
  return isLocal ? { ...place, state: defaultState(to), country: to.defaultCountry, taxId: '' } : place;
}

/**
 * Tax details that go with a currency. Going back to a currency brings back what was there, unless the
 * field was edited in between. `cleared` is true when something the user entered is no longer shown.
 */
export function switchCurrencyFields({
  from,
  to,
  fields,
  memory,
  keepSender,
}: {
  from: string;
  to: string;
  fields: CurrencyFields;
  memory: CurrencyMemory;
  /** The seller's own details are known, so billing in another currency doesn't move the business. */
  keepSender: boolean;
}): { fields: CurrencyFields; cleared: boolean } {
  const fromProfile = getCurrencyTaxProfile(from);
  const toProfile = getCurrencyTaxProfile(to);

  const change = <T>(key: string, value: T, rule: (value: T) => T): T => {
    const past = memory.get(key);
    const saved = past?.applied === JSON.stringify(value) ? past.saved : {};
    const next = (saved[to] as T | undefined) ?? rule(value);
    memory.set(key, { applied: JSON.stringify(next), saved: { ...saved, [from]: value } });
    return next;
  };

  const next: CurrencyFields = {
    sender: change('sender', fields.sender, (place) => (keepSender ? place : movePlace(place, fromProfile, toProfile))),
    client: change('client', fields.client, (place) => movePlace(place, fromProfile, toProfile)),
    items: Object.fromEntries(
      Object.entries(fields.items).map(([id, item]) => [
        id,
        change(`item:${id}`, item, ({ hsnCode, taxRate }) => ({
          hsnCode: fromProfile.isIndiaGst && !toProfile.isIndiaGst ? '' : hsnCode,
          taxRate: taxRate === fromProfile.defaultTaxRate ? toProfile.defaultTaxRate : taxRate,
        })),
      ])
    ),
  };

  const lostPlace = (before: TaxPlace, after: TaxPlace) =>
    Boolean(before.taxId && !after.taxId) ||
    Boolean(before.state && before.state !== defaultState(fromProfile) && before.state !== after.state);
  const cleared =
    lostPlace(fields.sender, next.sender) ||
    lostPlace(fields.client, next.client) ||
    Object.entries(fields.items).some(([id, item]) => item.hsnCode && !next.items[id].hsnCode);
  return { fields: next, cleared };
}
