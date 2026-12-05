import { describe, expect, it } from "vitest";
import {
  last4,
  maskAadhaar,
  maskPan,
  parseAadhaar,
  parseMobile,
  parsePan,
  parsePinCode,
} from "@/lib/identity";

describe("identity helpers", () => {
  it("normalizes Aadhaar and rejects bad input", () => {
    expect(parseAadhaar("2345 6789 0123")).toBe("234567890123");
    expect(parseAadhaar("1234 5678 9012")).toBeNull();
    expect(parseAadhaar("23456789012")).toBeNull();
  });

  it("normalizes PAN and rejects bad input", () => {
    expect(parsePan(" abcde1234f ")).toBe("ABCDE1234F");
    expect(parsePan("ABCDE12345")).toBeNull();
  });

  it("normalizes mobile numbers", () => {
    expect(parseMobile("+91 98765 43210")).toBe("9876543210");
    expect(parseMobile("09876543210")).toBe("9876543210");
    expect(parseMobile("5876543210")).toBeNull();
    expect(parseMobile("98765")).toBeNull();
  });

  it("validates PIN codes", () => {
    expect(parsePinCode("250001")).toBe("250001");
    expect(parsePinCode("050001")).toBeNull();
    expect(parsePinCode("25001")).toBeNull();
  });

  it("masks without exposing full values", () => {
    expect(maskAadhaar(last4("234567890123"))).toBe("XXXX XXXX 0123");
    expect(maskPan(last4("ABCDE1234F"))).toBe("XXXXXX234F");
    expect(maskAadhaar(null)).toBe("—");
  });
});
