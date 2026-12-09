import { describe, expect, it } from "vitest";
import { loanInput } from "@/lib/validation/loan";

const customerId = "2f6c3c1e-8b0a-4f55-9a3e-6f4d1c9b7a10";
const base = { customerId, principal: "10,000", repaymentFrequency: "daily" };

describe("loanInput", () => {
  it("parses money to bigint paise", () => {
    const r = loanInput.parse({
      ...base,
      installmentAmount: "100.50",
      installmentCount: "120",
    });
    expect(r.principal).toBe(BigInt(1000000));
    expect(r.installmentAmount).toBe(BigInt(10050));
    expect(r.installmentCount).toBe(120);
    expect(r.useDefaultTerms).toBe(false);
  });

  it("reads the standard-terms checkbox", () => {
    expect(loanInput.parse({ ...base, useDefaultTerms: "on" }).useDefaultTerms).toBe(
      true,
    );
  });

  it("treats empty optional fields as missing", () => {
    const r = loanInput.parse({
      ...base,
      installmentAmount: "",
      installmentCount: "",
      firstCollectionDate: "",
      negotiatedTerms: "  ",
    });
    expect(r.installmentAmount).toBeUndefined();
    expect(r.installmentCount).toBeUndefined();
    expect(r.firstCollectionDate).toBeUndefined();
    expect(r.negotiatedTerms).toBeUndefined();
  });

  it("rejects bad values", () => {
    const bad = [
      { ...base, principal: "0" },
      { ...base, principal: "abc" },
      { ...base, principal: "-5" },
      { ...base, repaymentFrequency: "weekly" },
      { ...base, installmentCount: "0" },
      { ...base, installmentCount: "1001" },
      { ...base, installmentCount: "12.5" },
      { ...base, installmentAmount: "0" },
      { ...base, firstCollectionDate: "31/12/2026" },
      { ...base, customerId: "not-a-uuid" },
    ];
    for (const input of bad)
      expect(loanInput.safeParse(input).success, JSON.stringify(input)).toBe(
        false,
      );
  });

  it("never accepts a loan reference or status from the form", () => {
    const r = loanInput.parse({
      ...base,
      loanReference: "JKF-99999",
      status: "approved",
    });
    expect("loanReference" in r).toBe(false);
    expect("status" in r).toBe(false);
  });
});
