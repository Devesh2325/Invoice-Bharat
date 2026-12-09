/**
 * Bot-protection & client export throttling helpers.
 * Never blocks legitimate interactive visitors; cleanly gates automated floods.
 */

export interface SignupBotCheckInput {
  website?: string;
  formLoadedAtMs?: number;
  nowMs?: number;
  captchaToken?: string;
  turnstileSecret?: string;
  remoteIp?: string;
}

export async function verifySignupBotCheck({
  website,
  formLoadedAtMs,
  nowMs = Date.now(),
  captchaToken,
  turnstileSecret,
  remoteIp,
}: SignupBotCheckInput): Promise<{ allowed: boolean; reason?: string }> {
  // 1. Invisible honeypot field filled by naive bots
  if (typeof website === 'string' && website.trim().length > 0) {
    return { allowed: false, reason: 'bot_honeypot' };
  }

  // 2. Programmatic instant-submit timing guard (< 700ms after render)
  if (typeof formLoadedAtMs === 'number' && Number.isFinite(formLoadedAtMs)) {
    const elapsed = nowMs - formLoadedAtMs;
    if (elapsed >= 0 && elapsed < 700) {
      return { allowed: false, reason: 'submitted_too_fast' };
    }
  }

  // 3. Optional Turnstile verification when secret env key is configured
  const secret = (turnstileSecret || '').trim();
  if (secret) {
    if (!captchaToken || captchaToken.trim().length < 10) {
      return { allowed: false, reason: 'captcha_required' };
    }
    try {
      const formData = new URLSearchParams();
      formData.set('secret', secret);
      formData.set('response', captchaToken.trim());
      if (remoteIp) formData.set('remoteip', remoteIp);

      const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString(),
      });
      const json = (await res.json().catch(() => null)) as { success?: boolean } | null;
      if (!json?.success) {
        return { allowed: false, reason: 'captcha_invalid' };
      }
    } catch {
      return { allowed: false, reason: 'captcha_verify_failed' };
    }
  }

  return { allowed: true };
}

const exportTimestamps: number[] = [];

/**
 * Throttles extreme export/PDF automation bursts on the browser while allowing
 * normal multi-format export workflows freely (max 12 exports per 60 seconds).
 */
export function checkClientExportRateLimit(now = Date.now()): { allowed: boolean; retryAfterSec: number } {
  const windowMs = 60_000;
  const maxExports = 12;
  while (exportTimestamps.length > 0 && now - exportTimestamps[0] >= windowMs) {
    exportTimestamps.shift();
  }
  if (exportTimestamps.length >= maxExports) {
    const oldest = exportTimestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec };
  }
  exportTimestamps.push(now);
  return { allowed: true, retryAfterSec: 0 };
}
