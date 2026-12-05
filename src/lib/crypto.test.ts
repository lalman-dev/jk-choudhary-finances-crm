import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decryptField, encryptField } from "@/lib/crypto";

const key = randomBytes(32);

describe("field encryption", () => {
  it("round-trips a value", () => {
    expect(decryptField(encryptField("TEST-000-111", key), key)).toBe(
      "TEST-000-111",
    );
  });

  it("produces different ciphertext each time", () => {
    expect(encryptField("same", key)).not.toBe(encryptField("same", key));
  });

  it("rejects tampered data", () => {
    const enc = encryptField("secret", key);
    const bad = enc.slice(0, -2) + (enc.endsWith("AA") ? "BB" : "AA");
    expect(() => decryptField(bad, key)).toThrow();
  });

  it("rejects the wrong key", () => {
    expect(() =>
      decryptField(encryptField("secret", key), randomBytes(32)),
    ).toThrow();
  });

  it("rejects a key of the wrong length", () => {
    expect(() => encryptField("x", randomBytes(16))).toThrow("32 bytes");
  });
});
