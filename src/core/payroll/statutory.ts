import { percentOf } from "@/shared/lib/money";

/**
 * Kenyan statutory deductions. All money is in cents, all rates in basis points (1% = 100).
 * Rates live in the database (Settings page), never hard-coded in calculations,
 * so a change in law is a settings change, not a code change.
 */
export type PayeBand = { upToCents: number | null; rateBp: number };

export type StatutoryRates = {
  effectiveFrom: string;
  payeBands: PayeBand[];
  personalReliefCents: number;
  nssfRateBp: number;
  nssfLowerLimitCents: number;
  nssfUpperLimitCents: number;
  shifRateBp: number;
  shifMinimumCents: number;
  ahlRateBp: number;
};

export const DEFAULT_RATES: StatutoryRates = {
  effectiveFrom: "2025-02-01",
  payeBands: [
    { upToCents: 2_400_000, rateBp: 1000 },
    { upToCents: 3_233_300, rateBp: 2500 },
    { upToCents: 50_000_000, rateBp: 3000 },
    { upToCents: 80_000_000, rateBp: 3250 },
    { upToCents: null, rateBp: 3500 },
  ],
  personalReliefCents: 240_000,
  nssfRateBp: 600,
  nssfLowerLimitCents: 800_000,
  nssfUpperLimitCents: 7_200_000,
  shifRateBp: 275,
  shifMinimumCents: 30_000,
  ahlRateBp: 150,
};

export type PayslipFigures = {
  basic: number;
  house: number;
  gross: number;
  nssf: number;
  shif: number;
  ahl: number;
  taxable: number;
  taxBeforeRelief: number;
  relief: number;
  paye: number;
  net: number;
  employerNssf: number;
  employerAhl: number;
};

export function calculateNssf(gross: number, r: StatutoryRates) {
  const tier1 = percentOf(Math.min(gross, r.nssfLowerLimitCents), r.nssfRateBp);
  const tier2 = percentOf(Math.max(0, Math.min(gross, r.nssfUpperLimitCents) - r.nssfLowerLimitCents), r.nssfRateBp);
  return tier1 + tier2;
}

export function calculateTax(taxable: number, bands: PayeBand[]) {
  let tax = 0;
  let lower = 0;
  for (const band of bands) {
    const upper = band.upToCents ?? Number.POSITIVE_INFINITY;
    const slice = Math.max(0, Math.min(taxable, upper) - lower);
    tax += percentOf(slice, band.rateBp);
    if (taxable <= upper) break;
    lower = upper;
  }
  return tax;
}

export function calculatePayslip(basic: number, house: number, r: StatutoryRates): PayslipFigures {
  const gross = basic + house;
  const nssf = calculateNssf(gross, r);
  const shif = Math.max(percentOf(gross, r.shifRateBp), r.shifMinimumCents);
  const ahl = percentOf(gross, r.ahlRateBp);
  // Since Dec 2024, NSSF, SHIF and Housing Levy are deducted before PAYE is worked out.
  const taxable = Math.max(0, gross - nssf - shif - ahl);
  const taxBeforeRelief = calculateTax(taxable, r.payeBands);
  const relief = Math.min(r.personalReliefCents, taxBeforeRelief);
  const paye = taxBeforeRelief - relief;
  const net = gross - nssf - shif - ahl - paye;
  return { basic, house, gross, nssf, shif, ahl, taxable, taxBeforeRelief, relief, paye, net, employerNssf: nssf, employerAhl: ahl };
}
