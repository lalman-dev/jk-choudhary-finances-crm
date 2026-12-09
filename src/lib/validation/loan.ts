import { z } from "zod";
import { MAX_INSTALLMENT_COUNT } from "@/lib/loan-terms";
import { parseRupeesToPaise, ZERO } from "@/lib/money";

const emptyToUndefined = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : v;

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(emptyToUndefined, schema.optional());

const rupees = (message: string) =>
  z
    .string()
    .refine((v) => parseRupeesToPaise(v) !== null, message)
    .transform((v) => parseRupeesToPaise(v) as bigint)
    .refine((v) => v > ZERO, "Amount must be greater than zero.");

/**
 * Field-level parsing only. Cross-field arithmetic (default terms, totals,
 * financing charge) lives in computeLoanTerms.
 */
export const loanInput = z.object({
  customerId: z.uuid(),
  principal: rupees("Enter the amount in rupees, for example 10000."),
  repaymentFrequency: z.enum(["daily", "monthly"], {
    error: "Choose daily or monthly.",
  }),
  useDefaultTerms: z
    .string()
    .optional()
    .transform((v) => v === "on"),
  installmentAmount: optional(
    rupees("Enter the installment in rupees, for example 100."),
  ),
  installmentCount: optional(
    z
      .string()
      .trim()
      .regex(/^\d{1,4}$/, "Enter a whole number of installments.")
      .transform(Number)
      .refine(
        (n) => n >= 1 && n <= MAX_INSTALLMENT_COUNT,
        `Enter a number between 1 and ${MAX_INSTALLMENT_COUNT}.`,
      ),
  ),
  firstCollectionDate: optional(z.iso.date("Enter a valid date.")),
  negotiatedTerms: optional(z.string().trim().max(2000)),
});

export type LoanInput = z.infer<typeof loanInput>;
