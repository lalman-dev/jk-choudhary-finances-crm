import { ZERO } from "@/lib/money";

export type RepaymentFrequency = "daily" | "monthly";

// Standard daily product agreed with the owner:
// installment = principal / 100, 120 scheduled collection entries,
// total repayment = installment x 120.
const DEFAULT_DAILY_DIVISOR = BigInt(100);
export const DEFAULT_DAILY_INSTALLMENT_COUNT = 120;

/** Longest schedule the form accepts. A typo guard only, not a business rule. */
export const MAX_INSTALLMENT_COUNT = 1000;

export type LoanTermsInput = {
  principalPaise: bigint;
  repaymentFrequency: RepaymentFrequency;
  useDefaultTerms: boolean;
  installmentAmountPaise?: bigint;
  installmentCount?: number;
};

export type LoanTerms = {
  principalPaise: bigint;
  installmentAmountPaise: bigint;
  installmentCount: number;
  totalRepaymentPaise: bigint;
  financingChargePaise: bigint;
};

export type LoanTermsResult =
  | { ok: true; terms: LoanTerms }
  | { ok: false; errors: Record<string, string> };

/** Standard daily terms, or null when principal / 100 is not a whole number of paise. */
export function defaultDailyTerms(
  principalPaise: bigint,
): { installmentAmountPaise: bigint; installmentCount: number } | null {
  if (principalPaise <= ZERO) return null;
  if (principalPaise % DEFAULT_DAILY_DIVISOR !== ZERO) return null;
  return {
    installmentAmountPaise: principalPaise / DEFAULT_DAILY_DIVISOR,
    installmentCount: DEFAULT_DAILY_INSTALLMENT_COUNT,
  };
}

/**
 * Single source of truth for loan arithmetic. Used by the form preview and by
 * the server action, so what the owner sees is what gets saved.
 * Total repayment = installment x count. Financing charge = total - principal.
 * No rounding rule is applied: final-installment rounding is not decided yet.
 */
export function computeLoanTerms(input: LoanTermsInput): LoanTermsResult {
  let installmentAmountPaise: bigint;
  let installmentCount: number;

  if (input.useDefaultTerms) {
    if (input.repaymentFrequency !== "daily") {
      return {
        ok: false,
        errors: {
          repaymentFrequency:
            "Standard terms are for daily repayment. Turn them off to enter monthly terms.",
        },
      };
    }
    const defaults = defaultDailyTerms(input.principalPaise);
    if (!defaults) {
      return {
        ok: false,
        errors: {
          principal:
            "Standard daily terms need a whole-rupee amount. Turn them off to enter custom terms.",
        },
      };
    }
    installmentAmountPaise = defaults.installmentAmountPaise;
    installmentCount = defaults.installmentCount;
  } else {
    const errors: Record<string, string> = {};
    if (input.installmentAmountPaise === undefined)
      errors.installmentAmount = "Enter the installment amount.";
    if (input.installmentCount === undefined)
      errors.installmentCount = "Enter the number of installments.";
    if (
      input.installmentAmountPaise === undefined ||
      input.installmentCount === undefined
    )
      return { ok: false, errors };
    installmentAmountPaise = input.installmentAmountPaise;
    installmentCount = input.installmentCount;
  }

  const totalRepaymentPaise =
    installmentAmountPaise * BigInt(installmentCount);
  const financingChargePaise = totalRepaymentPaise - input.principalPaise;

  if (financingChargePaise < ZERO) {
    return {
      ok: false,
      errors: {
        installmentAmount:
          "The installments add up to less than the money lent. Increase the installment amount or count.",
      },
    };
  }

  return {
    ok: true,
    terms: {
      principalPaise: input.principalPaise,
      installmentAmountPaise,
      installmentCount,
      totalRepaymentPaise,
      financingChargePaise,
    },
  };
}
