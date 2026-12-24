export interface FormatCheck {
  valid: boolean;
  /** Set when the value is wrong. An empty value is fine, because these fields are optional. */
  error?: string;
}

const EMAIL_FORMAT = /^[^\s@,;<>()]+@[^\s@,;<>()]+\.[^\s@,;<>().]{2,}$/;

/** One address, or several separated by commas or semicolons. */
export function validateEmail(email?: string): FormatCheck {
  const value = (email || '').trim();
  if (!value) return { valid: true };
  const valid = value.split(/[,;]/).every((address) => EMAIL_FORMAT.test(address.trim()));
  return valid ? { valid } : { valid, error: 'Enter a valid email, such as name@example.com.' };
}

const PHONE_FORMAT = /^[+(\d][\d\s()+.\-/,]*(?:(?:x|ext\.?)\s*\d+)?$/i;

export function validatePhone(phone?: string): FormatCheck {
  const value = (phone || '').trim();
  if (!value) return { valid: true };
  const digits = value.replace(/\D/g, '').length;
  return PHONE_FORMAT.test(value) && digits >= 5
    ? { valid: true }
    : { valid: false, error: 'Enter a valid phone number.' };
}
