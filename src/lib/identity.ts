export function parseAadhaar(input: string): string | null {
  const digits = input.replace(/[\s-]/g, "");
  return /^[2-9]\d{11}$/.test(digits) ? digits : null;
}

export function parsePan(input: string): string | null {
  const pan = input.replace(/\s/g, "").toUpperCase();
  return /^[A-Z]{5}\d{4}[A-Z]$/.test(pan) ? pan : null;
}

export function parseMobile(input: string): string | null {
  const digits = input
    .replace(/[\s-]/g, "")
    .replace(/^(\+91|91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function parsePinCode(input: string): string | null {
  const pin = input.replace(/\s/g, "");
  return /^[1-9]\d{5}$/.test(pin) ? pin : null;
}

export function last4(value: string): string {
  return value.slice(-4);
}

export function maskAadhaar(lastFour: string | null): string {
  return lastFour ? `XXXX XXXX ${lastFour}` : "—";
}

export function maskPan(lastFour: string | null): string {
  return lastFour ? `XXXXXX${lastFour}` : "—";
}
