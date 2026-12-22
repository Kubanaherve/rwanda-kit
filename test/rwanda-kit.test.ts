import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parsePhone, isValidPhone, getOperator, formatPhone, maskPhone,
  parseNationalId, isValidNationalId, formatNationalId,
  formatRwf, parseRwf,
} from "../src/index.ts";

test("phone: accepts every common way of writing a number", () => {
  for (const input of [
    "0788123456", "788123456", "+250788123456", "250788123456",
    "00250788123456", "+250 788 123 456", "0788-123-456", "(078) 812.3456", "  0788123456 ",
  ]) {
    assert.equal(formatPhone(input), "+250788123456", input);
  }
});

test("phone: detects the operator", () => {
  assert.equal(getOperator("0788123456"), "MTN");
  assert.equal(getOperator("0798123456"), "MTN");
  assert.equal(getOperator("0728123456"), "Airtel");
  assert.equal(getOperator("0738123456"), "Airtel");
});

test("phone: rejects invalid numbers", () => {
  for (const input of [
    "", "abc", "078812345", "07881234567", "0758123456", "0252123456",
    "+254788123456", "+250 788 123 45a", "1250788123456",
  ]) {
    assert.equal(isValidPhone(input), false, input);
    assert.equal(parsePhone(input), null, input);
  }
  // @ts-expect-error runtime guard for non-string input
  assert.equal(isValidPhone(788123456), false);
});

test("phone: formats", () => {
  assert.equal(formatPhone("0788123456", "international"), "+250 788 123 456");
  assert.equal(formatPhone("0788123456", "local"), "0788 123 456");
  assert.equal(formatPhone("0788123456", "national"), "788123456");
  assert.equal(formatPhone("bad", "local"), null);
  assert.equal(maskPhone("0788123456"), "+250 78* *** 456");
});

test("national id: parses the structure", () => {
  const p = parseNationalId("1 1990 8 0012345 0 12");
  assert.deepEqual(p, { digits: "1199080012345012", category: 1, birthYear: 1990, gender: "male" });
  assert.equal(parseNationalId("1200170012345012")?.gender, "female");
  assert.equal(formatNationalId("1199080012345012"), "1 1990 8 0012345 0 12");
});

test("national id: rejects bad structure", () => {
  const now = new Date("2026-06-01");
  for (const input of [
    "", "119908001234501", "11990800123450123", "0199080012345012", "4199080012345012",
    "1189980012345012", "1203080012345012", "1199050012345012", "11990800123450ab",
  ]) {
    assert.equal(isValidNationalId(input, now), false, input);
  }
});

test("rwf: formats", () => {
  assert.equal(formatRwf(12500), "RWF 12,500");
  assert.equal(formatRwf(12500, { symbol: "Frw" }), "12,500 Frw");
  assert.equal(formatRwf(1234567, { symbol: "none", separator: " " }), "1 234 567");
  assert.equal(formatRwf(999.6), "RWF 1,000");
  assert.equal(formatRwf(-5000), "-RWF 5,000");
  assert.equal(formatRwf(-0.2), "RWF 0");
  assert.equal(formatRwf(0), "RWF 0");
  assert.equal(formatRwf(12500, { compact: true }), "RWF 12.5K");
  assert.equal(formatRwf(3_000_000, { compact: true }), "RWF 3M");
  assert.equal(formatRwf(250_000_000, { compact: true }), "RWF 250M");
  assert.equal(formatRwf(950, { compact: true }), "RWF 950");
  assert.throws(() => formatRwf(Number.NaN), RangeError);
});

test("rwf: parses user input", () => {
  assert.equal(parseRwf("12,500"), 12500);
  assert.equal(parseRwf("RWF 12 500"), 12500);
  assert.equal(parseRwf("12.500 Frw"), 12500);
  assert.equal(parseRwf("15k"), 15000);
  assert.equal(parseRwf("2.5M"), 2500000);
  assert.equal(parseRwf("-3,000"), -3000);
  assert.equal(parseRwf("800"), 800);
  for (const bad of ["", "RWF", "12,50", "abc", "1,2345", "12.5"]) {
    assert.equal(parseRwf(bad), null, bad);
  }
});
