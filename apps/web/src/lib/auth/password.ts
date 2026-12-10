/**
 * Salted PBKDF2 hashing for the passwords this app keeps in browser storage.
 * This keeps passwords from being stored as readable text. It does not replace
 * server-side accounts: anyone with access to the browser can still alter local data.
 */

const ITERATIONS = 210_000;
const PREFIX = 'pbkdf2';

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  return Uint8Array.from(hex.match(/.{2}/g) || [], (h) => parseInt(h, 16));
}

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    key,
    256
  );
  return new Uint8Array(bits);
}

export function isHashedPassword(stored: string): boolean {
  return stored.startsWith(`${PREFIX}$`);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, ITERATIONS);
  return `${PREFIX}$${ITERATIONS}$${toHex(salt)}$${toHex(hash)}`;
}

function timingSafeEqualText(a: string, b: string): boolean {
  const bytesA = new TextEncoder().encode(a);
  const bytesB = new TextEncoder().encode(b);
  const maxLen = Math.max(bytesA.length, bytesB.length, 1);
  let diff = bytesA.length ^ bytesB.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (bytesA[i % bytesA.length] ?? 0) ^ (bytesB[i % bytesB.length] ?? 0);
  }
  return diff === 0;
}

/** Also accepts older plain-text values in constant time, so existing accounts can sign in and upgrade. */
export async function verifyPassword(stored: string, password: string): Promise<boolean> {
  if (!stored || !password) return false;
  if (!isHashedPassword(stored)) return timingSafeEqualText(stored, password);

  const parts = stored.split('$');
  if (parts.length !== 4) return false;
  const [, iterRaw, saltHex, expected] = parts;
  const iterations = Number(iterRaw);
  if (
    !Number.isInteger(iterations) ||
    iterations < 100_000 ||
    iterations > 1_000_000 ||
    !/^[0-9a-f]{32}$/i.test(saltHex) ||
    !/^[0-9a-f]{64}$/i.test(expected)
  ) {
    return false;
  }
  const actual = toHex(await derive(password, fromHex(saltHex), iterations));
  return timingSafeEqualText(actual, expected);
}
