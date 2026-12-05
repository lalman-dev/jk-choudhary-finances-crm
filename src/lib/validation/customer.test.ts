import { describe, expect, it } from "vitest";
import { customerInput } from "@/lib/validation/customer";

describe("customerInput", () => {
  it("accepts the minimum required fields and normalizes", () => {
    const r = customerInput.parse({
      fullName: "Test Person",
      mobile: "+91 98765 43210",
    });
    expect(r.mobile).toBe("9876543210");
    expect(r.aadhaar).toBeUndefined();
  });

  it("treats empty optional fields as missing", () => {
    const r = customerInput.parse({
      fullName: "Test Person",
      mobile: "9876543210",
      pan: "",
      pinCode: "",
      yearsInOperation: "",
    });
    expect(r.pan).toBeUndefined();
    expect(r.yearsInOperation).toBeUndefined();
  });

  it("normalizes identity fields", () => {
    const r = customerInput.parse({
      fullName: "Test Person",
      mobile: "9876543210",
      aadhaar: "2345 6789 0123",
      pan: "abcde1234f",
    });
    expect(r.aadhaar).toBe("234567890123");
    expect(r.pan).toBe("ABCDE1234F");
  });

  it("rejects invalid values", () => {
    expect(
      customerInput.safeParse({ fullName: "T", mobile: "9876543210" }).success,
    ).toBe(false);
    expect(
      customerInput.safeParse({ fullName: "Test Person", mobile: "123" })
        .success,
    ).toBe(false);
    expect(
      customerInput.safeParse({
        fullName: "Test Person",
        mobile: "9876543210",
        dateOfBirth: "2999-01-01",
      }).success,
    ).toBe(false);
  });
});
