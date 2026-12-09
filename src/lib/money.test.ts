import { describe, expect, it } from "vitest";
import {
  formatPaise,
  paiseToRupeesString,
  parseRupeesToPaise,
} from "@/lib/money";

describe("parseRupeesToPaise", () => {
  it("parses whole rupees, commas and the rupee sign", () => {
    expect(parseRupeesToPaise("10000")).toBe(BigInt(1000000));
    expect(parseRupeesToPaise("10,000")).toBe(BigInt(1000000));
    expect(parseRupeesToPaise(" ₹1,00,000 ")).toBe(BigInt(10000000));
  });

  it("parses paise exactly, without floating point", () => {
    expect(parseRupeesToPaise("100.5")).toBe(BigInt(10050));
    expect(parseRupeesToPaise("100.05")).toBe(BigInt(10005));
    expect(parseRupeesToPaise("0.1")).toBe(BigInt(10));
    expect(parseRupeesToPaise("19.99")).toBe(BigInt(1999));
  });

  it("stays exact beyond Number.MAX_SAFE_INTEGER", () => {
    expect(parseRupeesToPaise("99999999999.99")).toBe(BigInt("9999999999999"));
    expect(parseRupeesToPaise("999999999999.99")).toBe(
      BigInt("99999999999999"),
    );
  });

  it("rejects invalid input", () => {
    for (const bad of [
      "",
      "abc",
      "-100",
      "1e5",
      "10.123",
      "10.",
      ".5",
      "1,0,0.0.0",
      "1234567890123",
    ])
      expect(parseRupeesToPaise(bad), bad).toBeNull();
  });
});

describe("formatPaise", () => {
  it("uses Indian digit grouping", () => {
    expect(formatPaise(BigInt(0))).toBe("₹0");
    expect(formatPaise(BigInt(500000))).toBe("₹5,000");
    expect(formatPaise(BigInt(1200000))).toBe("₹12,000");
    expect(formatPaise(BigInt(10000000))).toBe("₹1,00,000");
    expect(formatPaise(BigInt(1000000000))).toBe("₹1,00,00,000");
  });

  it("shows paise only when non-zero", () => {
    expect(formatPaise(BigInt(1050))).toBe("₹10.50");
    expect(formatPaise(BigInt(1005))).toBe("₹10.05");
    expect(formatPaise(BigInt(-1050))).toBe("-₹10.50");
  });
});

describe("paiseToRupeesString", () => {
  it("round-trips with parseRupeesToPaise", () => {
    for (const p of [BigInt(0), BigInt(100), BigInt(1050), BigInt(1005)])
      expect(parseRupeesToPaise(paiseToRupeesString(p))).toBe(p);
    expect(paiseToRupeesString(BigInt(1000000))).toBe("10000");
    expect(paiseToRupeesString(BigInt(1005))).toBe("10.05");
  });
});
