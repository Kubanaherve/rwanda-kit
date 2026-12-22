# rwanda-kit

[![CI](https://github.com/Kubanaherve/rwanda-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/Kubanaherve/rwanda-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)

Validate and format the data every Rwandan app handles: **mobile numbers**, **National ID numbers** and **RWF amounts**.

Typed, zero dependencies, under 5 kB. Built for [Sella](https://github.com/Kubanaherve/sella), a POS and credit ledger for shops in Rwanda.

```ts
import { formatPhone, getOperator, formatRwf } from "rwanda-kit";

formatPhone("0788 123 456");        // "+250788123456"
getOperator("0728123456");          // "Airtel"
formatRwf(12500, { symbol: "Frw" }); // "12,500 Frw"
```

## Why

Customers type phone numbers six different ways (`0788…`, `788…`, `+250 788…`, `250788…`). Mobile-money payments, SMS and WhatsApp links all need one clean form, and the right operator. Each project was rewriting the same regexes. This package does it once, with tests.

## Install

```bash
npm install rwanda-kit
```

Works in Node 18+, browsers, React Native and Capacitor. ESM only.

## Phone numbers

```ts
import { parsePhone, isValidPhone, formatPhone, maskPhone } from "rwanda-kit";

parsePhone("+250 788-123-456");
// { e164: "+250788123456", national: "788123456", local: "0788123456", operator: "MTN" }

isValidPhone("0758123456");                     // false (no operator uses 75)
formatPhone("788123456", "international");      // "+250 788 123 456"
formatPhone("+250788123456", "local");          // "0788 123 456"
maskPhone("0788123456");                        // "+250 78* *** 456"
```

| Prefix | Operator |
|---|---|
| 078, 079 | MTN |
| 072, 073 | Airtel |

Accepted input: leading `0`, `250`, `+250` or `00250`, with any spaces, dashes, dots or parentheses. Anything else returns `null` (or `false`), never throws.

## National ID numbers

```ts
import { parseNationalId, formatNationalId } from "rwanda-kit";

parseNationalId("1 1990 8 0012345 0 12");
// { digits: "1199080012345012", category: 1, birthYear: 1990, gender: "male" }

formatNationalId("1199080012345012"); // "1 1990 8 0012345 0 12"
```

Checks the 16-digit layout: category, year of birth, gender digit (8 male, 7 female), sequence, issue count and security code.

> This is a structural check. It catches typos and fake-looking numbers, but only NIDA can confirm that a real person holds a number.

## RWF amounts

```ts
import { formatRwf, parseRwf } from "rwanda-kit";

formatRwf(1250000);                              // "RWF 1,250,000"
formatRwf(1250000, { symbol: "Frw" });           // "1,250,000 Frw"
formatRwf(1250000, { separator: " " });          // "RWF 1 250 000"
formatRwf(1250000, { compact: true });           // "RWF 1.3M"

parseRwf("RWF 12 500"); // 12500
parseRwf("15k");        // 15000
parseRwf("12,50");      // null
```

Amounts are rounded to whole francs: RWF has no coins below 1 franc in use.

## API

| Function | Returns |
|---|---|
| `parsePhone(input)` | `ParsedPhone \| null` |
| `isValidPhone(input)` | `boolean` |
| `getOperator(input)` | `"MTN" \| "Airtel" \| null` |
| `formatPhone(input, format?)` | `string \| null`; format is `e164` (default), `international`, `local` or `national` |
| `maskPhone(input)` | `string \| null` |
| `parseNationalId(input)` | `ParsedNationalId \| null` |
| `isValidNationalId(input)` | `boolean` |
| `formatNationalId(input)` | `string \| null` |
| `formatRwf(amount, options?)` | `string`; throws `RangeError` on `NaN` or `Infinity` |
| `parseRwf(input)` | `number \| null` |

## Development

```bash
npm install
npm test          # node:test, no test framework needed
npm run typecheck
npm run build
```

Contributions are welcome, especially new helpers (district and sector names, TIN format, MoMo codes). Open an issue first for anything large.

## License

[MIT](LICENSE) © Friend Hervé KUBANA
