// Money is always integer paise held in bigint. Never use number for money.
// Note: tsconfig targets ES2017, so bigint literals (100n) do not compile;
// use BigInt(...) constants instead.

export const ZERO = BigInt(0);
const HUNDRED = BigInt(100);

/**
 * Parses a rupee amount typed by a person into paise.
 * Accepts "10000", "10,000", "₹10,000.50". At most 12 whole-rupee digits and
 * 2 decimal places. Returns null for anything else.
 */
export function parseRupeesToPaise(input: string): bigint | null {
  const cleaned = input.replace(/[\s,₹]/g, "");
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(cleaned);
  if (!match) return null;
  const rupees = BigInt(match[1]);
  const paise = BigInt((match[2] ?? "").padEnd(2, "0") || "0");
  return rupees * HUNDRED + paise;
}

/** Plain rupee string for form inputs, e.g. 1050000n -> "10500", 1050050n -> "10500.50". */
export function paiseToRupeesString(paise: bigint): string {
  const negative = paise < ZERO;
  const abs = negative ? -paise : paise;
  const rupees = abs / HUNDRED;
  const rest = abs % HUNDRED;
  const fraction = rest === ZERO ? "" : `.${rest.toString().padStart(2, "0")}`;
  return `${negative ? "-" : ""}${rupees.toString()}${fraction}`;
}

function groupIndian(digits: string): string {
  if (digits.length <= 3) return digits;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${lastThree}`;
}

/** Display format with Indian digit grouping, e.g. 1200000n -> "₹12,000". */
export function formatPaise(paise: bigint): string {
  const negative = paise < ZERO;
  const abs = negative ? -paise : paise;
  const rupees = groupIndian((abs / HUNDRED).toString());
  const rest = abs % HUNDRED;
  const fraction = rest === ZERO ? "" : `.${rest.toString().padStart(2, "0")}`;
  return `${negative ? "-" : ""}₹${rupees}${fraction}`;
}
