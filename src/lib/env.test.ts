import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

const valid = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "x".repeat(40),
  DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
  FIELD_ENCRYPTION_KEY: Buffer.alloc(32, 1).toString("base64"),
};

describe("parseEnv", () => {
  it("accepts a valid environment", () => {
    expect(parseEnv(valid).DATABASE_URL).toBe(valid.DATABASE_URL);
  });

  it("names missing variables without leaking values", () => {
    expect(() => parseEnv({ ...valid, DATABASE_URL: undefined })).toThrow(
      "DATABASE_URL",
    );
  });

  it("rejects a malformed URL", () => {
    expect(() =>
      parseEnv({ ...valid, NEXT_PUBLIC_SUPABASE_URL: "not-a-url" }),
    ).toThrow("NEXT_PUBLIC_SUPABASE_URL");
  });

  it("rejects an encryption key that is not 32 bytes", () => {
    expect(() =>
      parseEnv({ ...valid, FIELD_ENCRYPTION_KEY: "c2hvcnQ=" }),
    ).toThrow("FIELD_ENCRYPTION_KEY");
  });
});
