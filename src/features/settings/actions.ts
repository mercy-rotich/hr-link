"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit } from "@/core/db";
import { requireCapability } from "@/core/auth";
import { getRates, saveRates, type StatutoryRates } from "@/core/payroll";
import { parseKESToCents } from "@/shared/lib/money";
import { formValues, type FormState } from "@/shared/lib/forms";

/** "2.75" (%) → 275 basis points. Returns null if not a valid percentage. */
function percentToBp(v: string) {
  if (!/^\d{1,2}(\.\d{1,2})?$/.test(v.trim())) return null;
  const [whole, frac = ""] = v.trim().split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}

export async function updateRates(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("settings.manage");
  const errors: Record<string, string> = {};
  const pct = (k: string) => { const bp = percentToBp(String(fd.get(k) ?? "")); if (bp === null) errors[k] = "Enter a percentage, e.g. 2.75"; return bp ?? 0; };
  const kes = (k: string) => { const c = parseKESToCents(String(fd.get(k) ?? "")); if (c === null) errors[k] = "Enter an amount in shillings, e.g. 8000"; return c ?? 0; };
  const date = z.iso.date().safeParse(fd.get("effectiveFrom"));
  if (!date.success) errors.effectiveFrom = "Pick the date these rates apply from";

  const current = getRates();
  const rates: StatutoryRates = {
    effectiveFrom: date.success ? date.data : current.effectiveFrom,
    personalReliefCents: kes("personalRelief"),
    nssfRateBp: pct("nssfRate"),
    nssfLowerLimitCents: kes("nssfLower"),
    nssfUpperLimitCents: kes("nssfUpper"),
    shifRateBp: pct("shifRate"),
    shifMinimumCents: kes("shifMin"),
    ahlRateBp: pct("ahlRate"),
    payeBands: current.payeBands.map((b, i) => ({ upToCents: b.upToCents === null ? null : kes(`band${i}Upto`), rateBp: pct(`band${i}Rate`) })),
  };
  if (rates.nssfUpperLimitCents <= rates.nssfLowerLimitCents && !errors.nssfUpper) errors.nssfUpper = "The upper limit must be above the lower limit";
  for (let i = 1; i < rates.payeBands.length - 1; i++) {
    if ((rates.payeBands[i].upToCents ?? 0) <= (rates.payeBands[i - 1].upToCents ?? 0)) errors[`band${i}Upto`] = "Each band must end above the previous one";
  }
  if (Object.keys(errors).length) return { error: "Please fix the highlighted rates.", fieldErrors: errors, values: formValues(fd) };
  saveRates(rates);
  audit(user.employeeId, "settings.rates_updated", `Statutory rates effective ${rates.effectiveFrom}`);
  revalidatePath("/settings");
  return { ok: true, message: "Rates saved. They apply to the next payroll you run. Finalised months are not changed." };
}
