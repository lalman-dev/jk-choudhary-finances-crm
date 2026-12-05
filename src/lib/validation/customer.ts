import { z } from "zod";
import {
  parseAadhaar,
  parseMobile,
  parsePan,
  parsePinCode,
} from "@/lib/identity";

const emptyToUndefined = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : v;

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(emptyToUndefined, schema.optional());

const mobile = z
  .string()
  .refine(
    (v) => parseMobile(v) !== null,
    "Enter a valid 10-digit mobile number",
  )
  .transform((v) => parseMobile(v) as string);

export const customerInput = z.object({
  fullName: z.string().trim().min(2, "Enter the full name").max(100),
  fatherOrSpouseName: optional(z.string().trim().max(100)),
  dateOfBirth: optional(
    z.iso
      .date("Enter a valid date")
      .refine(
        (d) => d <= new Date().toISOString().slice(0, 10),
        "Date cannot be in the future",
      ),
  ),
  mobile,
  alternateContact: optional(mobile),
  address: optional(z.string().trim().max(300)),
  city: optional(z.string().trim().max(100)),
  district: optional(z.string().trim().max(100)),
  pinCode: optional(
    z
      .string()
      .refine((v) => parsePinCode(v) !== null, "Enter a valid 6-digit PIN code")
      .transform((v) => parsePinCode(v) as string),
  ),
  shopName: optional(z.string().trim().max(150)),
  businessType: optional(z.string().trim().max(100)),
  shopAddress: optional(z.string().trim().max(300)),
  yearsInOperation: optional(z.coerce.number().int().min(0).max(100)),
  businessContact: optional(mobile),
  aadhaar: optional(
    z
      .string()
      .refine(
        (v) => parseAadhaar(v) !== null,
        "Enter a valid 12-digit Aadhaar number",
      )
      .transform((v) => parseAadhaar(v) as string),
  ),
  pan: optional(
    z
      .string()
      .refine(
        (v) => parsePan(v) !== null,
        "Enter a valid PAN (e.g. ABCDE1234F)",
      )
      .transform((v) => parsePan(v) as string),
  ),
  notes: optional(z.string().trim().max(2000)),
});

export type CustomerInput = z.infer<typeof customerInput>;
