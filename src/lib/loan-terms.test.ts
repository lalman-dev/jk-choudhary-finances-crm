import { describe, expect, it } from "vitest";
import { computeLoanTerms, defaultDailyTerms } from "@/lib/loan-terms";
import { parseRupeesToPaise } from "@/lib/money";

const paise = (rupees: string) => parseRupeesToPaise(rupees) as bigint;

describe("defaultDailyTerms", () => {
  // Worked examples from the product specification.
  it.each([
    ["5000", "50", "6000"],
    ["10000", "100", "12000"],
    ["15000", "150", "18000"],
    ["20000", "200", "24000"],
    ["25000", "250", "30000"],
  ])("₹%s -> ₹%s daily -> ₹%s total", (principal, daily, total) => {
    const r = computeLoanTerms({
      principalPaise: paise(principal),
      repaymentFrequency: "daily",
      useDefaultTerms: true,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.terms.installmentAmountPaise).toBe(paise(daily));
    expect(r.terms.installmentCount).toBe(120);
    expect(r.terms.totalRepaymentPaise).toBe(paise(total));
    expect(r.terms.financingChargePaise).toBe(
      paise(total) - paise(principal),
    );
  });

  it("is unavailable when principal / 100 is not whole paise", () => {
    expect(defaultDailyTerms(BigInt(1000050))).toBeNull();
    expect(defaultDailyTerms(BigInt(0))).toBeNull();
    expect(defaultDailyTerms(BigInt(1000000))).not.toBeNull();
  });
});

describe("computeLoanTerms", () => {
  it("rejects standard terms for monthly loans", () => {
    const r = computeLoanTerms({
      principalPaise: paise("10000"),
      repaymentFrequency: "monthly",
      useDefaultTerms: true,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.repaymentFrequency).toBeDefined();
  });

  it("rejects standard terms for a principal with paise", () => {
    const r = computeLoanTerms({
      principalPaise: paise("10000.50"),
      repaymentFrequency: "daily",
      useDefaultTerms: true,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.principal).toBeDefined();
  });

  it("calculates custom monthly terms", () => {
    const r = computeLoanTerms({
      principalPaise: paise("10000"),
      repaymentFrequency: "monthly",
      useDefaultTerms: false,
      installmentAmountPaise: paise("1100"),
      installmentCount: 12,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.terms.totalRepaymentPaise).toBe(paise("13200"));
    expect(r.terms.financingChargePaise).toBe(paise("3200"));
  });

  it("ignores submitted installment values when standard terms are on", () => {
    const r = computeLoanTerms({
      principalPaise: paise("10000"),
      repaymentFrequency: "daily",
      useDefaultTerms: true,
      installmentAmountPaise: paise("1"),
      installmentCount: 1,
    });
    expect(r.ok && r.terms.installmentAmountPaise).toBe(paise("100"));
  });

  it("requires installment fields for custom terms", () => {
    const r = computeLoanTerms({
      principalPaise: paise("10000"),
      repaymentFrequency: "daily",
      useDefaultTerms: false,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.installmentAmount).toBeDefined();
      expect(r.errors.installmentCount).toBeDefined();
    }
  });

  it("rejects terms that repay less than the money lent", () => {
    const r = computeLoanTerms({
      principalPaise: paise("10000"),
      repaymentFrequency: "daily",
      useDefaultTerms: false,
      installmentAmountPaise: paise("50"),
      installmentCount: 100,
    });
    expect(r.ok).toBe(false);
  });

  it("allows a zero financing charge (total equals principal)", () => {
    const r = computeLoanTerms({
      principalPaise: paise("10000"),
      repaymentFrequency: "daily",
      useDefaultTerms: false,
      installmentAmountPaise: paise("100"),
      installmentCount: 100,
    });
    expect(r.ok && r.terms.financingChargePaise).toBe(BigInt(0));
  });

  it("keeps total = principal + financing charge exactly", () => {
    const r = computeLoanTerms({
      principalPaise: paise("12345.67"),
      repaymentFrequency: "monthly",
      useDefaultTerms: false,
      installmentAmountPaise: paise("1111.11"),
      installmentCount: 13,
    });
    expect(r.ok).toBe(true);
    if (r.ok)
      expect(r.terms.totalRepaymentPaise).toBe(
        r.terms.principalPaise + r.terms.financingChargePaise,
      );
  });
});
