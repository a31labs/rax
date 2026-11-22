import { expect, test } from "vitest";
import { accentToHex, hexToAccent } from "./color";

test("a picked colour round-trips through the accent inputs", () => {
  for (const hex of ["#0066ff", "#e4002b", "#2f9e44", "#ffd43b", "#222222"]) expect(accentToHex(hexToAccent(hex))).toBe(hex);
});

test("ink follows the colour: white on dark picks, dark on pale ones", () => {
  expect(hexToAccent("#0055cc").inkL).toBe(0.99);
  expect(hexToAccent("#ffd43b").inkL).toBe(0.16);
});

test("dark-mode lightness stays in the readable band", () => {
  expect(hexToAccent("#1a1a80").alDark).toBe(0.62);
  expect(hexToAccent("#ffffff").alDark).toBe(0.85);
  expect(hexToAccent("#808080").c).toBeLessThan(0.005);
});
