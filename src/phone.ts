/** Mobile network operators in Rwanda. */
export type Operator = "MTN" | "Airtel";

export interface ParsedPhone {
  /** E.164 form, e.g. `+250788123456`. */
  e164: string;
  /** The 9-digit national number without the leading 0, e.g. `788123456`. */
  national: string;
  /** Local dialing form with the leading 0, e.g. `0788123456`. */
  local: string;
  operator: Operator;
}

/**
 * Mobile prefixes (first two digits of the 9-digit national number).
 * 78/79 are MTN Rwanda; 72/73 are Airtel Rwanda (72 came from Tigo after
 * Airtel's 2018 acquisition of Tigo Rwanda).
 */
const PREFIXES: Record<string, Operator> = {
  "78": "MTN",
  "79": "MTN",
  "72": "Airtel",
  "73": "Airtel",
};

/**
 * Reduce any common way of writing a Rwandan mobile number to its 9-digit
 * national number, or `null` if it is not one.
 *
 * Accepts `0788123456`, `788123456`, `+250788123456`, `250788123456`,
 * `00250788123456`, with any spaces, dashes, dots or parentheses.
 */
function toNational(input: string): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!/^\+?[\d\s\-.()]+$/.test(trimmed)) return null;
  let digits = trimmed.replace(/\D/g, "");

  if (digits.startsWith("00250")) digits = digits.slice(5);
  else if (digits.startsWith("250") && digits.length === 12) digits = digits.slice(3);
  else if (digits.startsWith("0") && digits.length === 10) digits = digits.slice(1);

  if (!/^7\d{8}$/.test(digits)) return null;
  return digits;
}

/** Parse a Rwandan mobile number. Returns `null` if it is not a valid MTN or Airtel number. */
export function parsePhone(input: string): ParsedPhone | null {
  const national = toNational(input);
  if (!national) return null;
  const operator = PREFIXES[national.slice(0, 2)];
  if (!operator) return null;
  return { e164: `+250${national}`, national, local: `0${national}`, operator };
}

/** `true` if `input` is a valid Rwandan MTN or Airtel mobile number. */
export function isValidPhone(input: string): boolean {
  return parsePhone(input) !== null;
}

/** The operator of a Rwandan mobile number, or `null` if it is not valid. */
export function getOperator(input: string): Operator | null {
  return parsePhone(input)?.operator ?? null;
}

export type PhoneFormat = "e164" | "international" | "local" | "national";

/**
 * Format a Rwandan mobile number.
 *
 * - `e164`: `+250788123456` (default; use this for storage and APIs)
 * - `international`: `+250 788 123 456`
 * - `local`: `0788 123 456`
 * - `national`: `788123456`
 *
 * Returns `null` if the number is not valid.
 */
export function formatPhone(input: string, format: PhoneFormat = "e164"): string | null {
  const p = parsePhone(input);
  if (!p) return null;
  const n = p.national;
  const grouped = `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
  switch (format) {
    case "e164":
      return p.e164;
    case "international":
      return `+250 ${grouped}`;
    case "local":
      return `0${grouped}`;
    case "national":
      return n;
  }
}

/**
 * Mask the middle of a number for display, e.g. `+250 78* *** 456`.
 * Useful on receipts and in logs. Returns `null` if the number is not valid.
 */
export function maskPhone(input: string): string | null {
  const p = parsePhone(input);
  if (!p) return null;
  const n = p.national;
  return `+250 ${n.slice(0, 2)}* *** ${n.slice(6)}`;
}
