export type Gender = "male" | "female";

export interface ParsedNationalId {
  /** The 16 digits with no separators. */
  digits: string;
  /** First digit: the holder category (1 is a Rwandan citizen). */
  category: number;
  birthYear: number;
  gender: Gender;
}

/**
 * Parse a Rwandan National ID number (Indangamuntu).
 *
 * The 16 digits follow the publicly described layout
 * `C YYYY G NNNNNNN F SS`:
 *
 * | Part | Digits | Meaning |
 * |---|---|---|
 * | C | 1 | holder category (1 = Rwandan citizen) |
 * | YYYY | 4 | year of birth |
 * | G | 1 | 8 = male, 7 = female |
 * | NNNNNNN | 7 | sequence number |
 * | F | 1 | how many times the card has been issued |
 * | SS | 2 | security code |
 *
 * This is a **structural** check only. It cannot tell whether a real person
 * holds the number; only NIDA can do that.
 *
 * Spaces and dashes are ignored. Returns `null` if the structure is wrong.
 */
export function parseNationalId(input: string, now: Date = new Date()): ParsedNationalId | null {
  if (typeof input !== "string") return null;
  const digits = input.replace(/[\s-]/g, "");
  if (!/^\d{16}$/.test(digits)) return null;

  const category = Number(digits[0]);
  if (category < 1 || category > 3) return null;

  const birthYear = Number(digits.slice(1, 5));
  if (birthYear < 1900 || birthYear > now.getFullYear()) return null;

  const g = digits[5];
  if (g !== "7" && g !== "8") return null;

  return { digits, category, birthYear, gender: g === "8" ? "male" : "female" };
}

/** `true` if `input` has the structure of a Rwandan National ID number. */
export function isValidNationalId(input: string, now?: Date): boolean {
  return parseNationalId(input, now) !== null;
}

/** Format as `1 1990 8 0012345 0 12` for display. Returns `null` if invalid. */
export function formatNationalId(input: string): string | null {
  const p = parseNationalId(input);
  if (!p) return null;
  const d = p.digits;
  return `${d[0]} ${d.slice(1, 5)} ${d[5]} ${d.slice(6, 13)} ${d[13]} ${d.slice(14)}`;
}
