// Money is always an integer number of cents. Never use floats for money.
const full = new Intl.NumberFormat("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 });

export function formatKES(cents: number, opts: { symbol?: boolean; decimals?: boolean } = {}) {
  const { symbol = true, decimals = true } = opts;
  const value = decimals ? full.format(cents / 100) : whole.format(Math.round(cents / 100));
  return symbol ? `KES ${value}` : value;
}

export function formatKESCompact(cents: number) {
  const shillings = cents / 100;
  if (Math.abs(shillings) >= 1_000_000) return `KES ${(shillings / 1_000_000).toFixed(2)}M`;
  if (Math.abs(shillings) >= 1_000) return `KES ${(shillings / 1_000).toFixed(0)}K`;
  return `KES ${whole.format(shillings)}`;
}

/** Parses "45,000" or "45000.50" into cents without float arithmetic. Returns null if invalid. */
export function parseKESToCents(input: string): number | null {
  const clean = input.replace(/[,\s]/g, "").replace(/^KES/i, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const [shillings, fraction = ""] = clean.split(".");
  return Number(shillings) * 100 + Number(fraction.padEnd(2, "0"));
}

/** Percentage of an amount in cents, where rate is in basis points (1% = 100 bp). */
export function percentOf(cents: number, basisPoints: number) {
  return Math.round((cents * basisPoints) / 10_000);
}
