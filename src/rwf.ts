export interface FormatRwfOptions {
  /**
   * How to label the amount:
   * - `"RWF"` (default): `RWF 12,500`
   * - `"Frw"`: `12,500 Frw`, the form used on Rwandan receipts and price tags
   * - `"none"`: `12,500`
   */
  symbol?: "RWF" | "Frw" | "none";
  /** Thousands separator. Default `","`. */
  separator?: string;
  /** Compact form for dashboards: `12.5K`, `3.2M`, `1.1B`. Default `false`. */
  compact?: boolean;
}

/**
 * Format an amount in Rwandan francs. RWF has no minor unit in use, so the
 * amount is rounded to a whole franc.
 *
 * Throws `RangeError` for `NaN` or infinite amounts.
 */
export function formatRwf(amount: number, options: FormatRwfOptions = {}): string {
  if (!Number.isFinite(amount)) throw new RangeError(`Invalid amount: ${amount}`);
  const { symbol = "RWF", separator = ",", compact = false } = options;

  const negative = amount < 0;
  const abs = Math.abs(Math.round(amount));
  const body = compact ? compactNumber(abs) : groupThousands(abs, separator);
  const sign = negative && abs !== 0 ? "-" : "";

  switch (symbol) {
    case "RWF":
      return `${sign}RWF ${body}`;
    case "Frw":
      return `${sign}${body} Frw`;
    case "none":
      return `${sign}${body}`;
  }
}

/**
 * Parse a user-typed RWF amount such as `"12,500"`, `"RWF 12 500"`,
 * `"12.500 Frw"` or `"15k"`. Returns `null` if it cannot be read.
 */
export function parseRwf(input: string): number | null {
  if (typeof input !== "string") return null;
  let s = input.trim().replace(/^(rwf|frw)\s*/i, "").replace(/\s*(rwf|frw)$/i, "").trim();
  if (!s) return null;

  let negative = false;
  if (s.startsWith("-")) {
    negative = true;
    s = s.slice(1).trim();
  }

  const m = /^(\d+(?:\.\d+)?)\s*([kmb])$/i.exec(s);
  if (m) {
    const mult = { k: 1e3, m: 1e6, b: 1e9 }[m[2].toLowerCase() as "k" | "m" | "b"];
    const v = Math.round(Number(m[1]) * mult);
    return negative ? -v : v;
  }

  // Whole francs only: commas, dots, spaces and apostrophes are group separators.
  if (!/^\d{1,3}([,.\s']\d{3})*$|^\d+$/.test(s)) return null;
  const v = Number(s.replace(/[,.\s']/g, ""));
  return negative ? -v : v;
}

function groupThousands(n: number, sep: string): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

function compactNumber(n: number): string {
  const units: [number, string][] = [
    [1e9, "B"],
    [1e6, "M"],
    [1e3, "K"],
  ];
  for (const [size, suffix] of units) {
    if (n >= size) {
      const v = n / size;
      const text = v >= 100 ? v.toFixed(0) : v.toFixed(1).replace(/\.0$/, "");
      return `${text}${suffix}`;
    }
  }
  return String(n);
}
