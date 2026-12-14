"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, db } from "@/core/db";
import { requireCapability } from "@/core/auth";
import { calculatePayslip, getRates } from "@/core/payroll";
import { formatPeriod } from "@/shared/lib/dates";
import type { FormState } from "@/shared/lib/forms";

const periodSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a month to run");

function lastDay(period: string) {
  const [y, m] = period.split("-").map(Number);
  return `${period}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, "0")}`;
}

/** Calculates (or recalculates) a draft run for the month, for everyone employed during it. */
export async function runPayroll(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("payroll.manage");
  const parsed = periodSchema.safeParse(fd.get("period"));
  if (!parsed.success) return { fieldErrors: { period: parsed.error.issues[0].message } };
  const period = parsed.data;
  const existing = db().prepare("SELECT id, status FROM payroll_runs WHERE period = ?").get(period) as { id: number; status: string } | undefined;
  if (existing?.status === "Finalised") return { fieldErrors: { period: `${formatPeriod(period)} is already finalised and can't be changed.` } };

  const rates = getRates();
  const staff = db()
    .prepare("SELECT id, basic_salary_cents b, house_allowance_cents h FROM employees WHERE hire_date <= ? AND (exit_date IS NULL OR exit_date >= ?)")
    .all(lastDay(period), `${period}-01`) as { id: number; b: number; h: number }[];
  if (!staff.length) return { fieldErrors: { period: "No one was employed in that month." } };

  const insert = db().prepare(`INSERT INTO payslips (run_id, employee_id, basic, house, gross, nssf, shif, ahl, taxable, tax_before_relief, relief, paye, net, employer_nssf, employer_ahl)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  db().transaction(() => {
    let runId = existing?.id;
    if (runId) db().prepare("DELETE FROM payslips WHERE run_id = ?").run(runId);
    else runId = Number(db().prepare("INSERT INTO payroll_runs (period, status, created_by) VALUES (?, 'Draft', ?)").run(period, user.employeeId).lastInsertRowid);
    for (const s of staff) {
      const p = calculatePayslip(s.b, s.h, rates);
      insert.run(runId, s.id, p.basic, p.house, p.gross, p.nssf, p.shif, p.ahl, p.taxable, p.taxBeforeRelief, p.relief, p.paye, p.net, p.employerNssf, p.employerAhl);
    }
  })();
  audit(user.employeeId, "payroll.calculated", `${formatPeriod(period)}: ${staff.length} payslips`);
  revalidatePath("/payroll");
  redirect(`/payroll/${period}?notice=calculated`);
}

export async function finaliseRun(period: string) {
  const user = await requireCapability("payroll.manage");
  db().prepare("UPDATE payroll_runs SET status = 'Finalised', finalised_at = datetime('now') WHERE period = ? AND status = 'Draft'").run(period);
  audit(user.employeeId, "payroll.finalised", formatPeriod(period));
  revalidatePath("/payroll");
  redirect(`/payroll/${period}?notice=finalised`);
}

export async function discardDraft(period: string) {
  const user = await requireCapability("payroll.manage");
  db().prepare("DELETE FROM payroll_runs WHERE period = ? AND status = 'Draft'").run(period);
  audit(user.employeeId, "payroll.discarded", formatPeriod(period));
  revalidatePath("/payroll");
  redirect("/payroll?notice=discarded");
}
