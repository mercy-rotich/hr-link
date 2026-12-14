import { db } from "@/core/db";
import { addMonths, currentPeriod } from "@/shared/lib/dates";
import type { PayslipDetail, PayslipRow, RunTotals } from "./types";

const TOTALS = `r.id, r.period, r.status, r.created_at, r.finalised_at, COUNT(p.id) headcount, COALESCE(SUM(p.gross),0) gross, COALESCE(SUM(p.paye),0) paye,
  COALESCE(SUM(p.nssf),0) nssf, COALESCE(SUM(p.shif),0) shif, COALESCE(SUM(p.ahl),0) ahl, COALESCE(SUM(p.net),0) net,
  COALESCE(SUM(p.employer_nssf),0) employer_nssf, COALESCE(SUM(p.employer_ahl),0) employer_ahl`;

export function listRuns() {
  return db().prepare(`SELECT ${TOTALS} FROM payroll_runs r LEFT JOIN payslips p ON p.run_id = r.id GROUP BY r.id ORDER BY r.period DESC`).all() as RunTotals[];
}

export function getRun(period: string) {
  return db().prepare(`SELECT ${TOTALS} FROM payroll_runs r LEFT JOIN payslips p ON p.run_id = r.id WHERE r.period = ? GROUP BY r.id`).get(period) as RunTotals | undefined;
}

const SLIP = `p.id, p.employee_id, e.staff_no, e.first_name || ' ' || e.last_name name, e.job_title, b.name branch, p.basic, p.house, p.gross, p.nssf, p.shif, p.ahl,
  p.taxable, p.tax_before_relief, p.relief, p.paye, p.net, p.employer_nssf, p.employer_ahl`;

export function runPayslips(runId: number, q?: string) {
  const like = `%${q?.trim() ?? ""}%`;
  return db()
    .prepare(`SELECT ${SLIP} FROM payslips p JOIN employees e ON e.id = p.employee_id JOIN branches b ON b.id = e.branch_id
              WHERE p.run_id = ? AND (e.first_name || ' ' || e.last_name LIKE ? OR e.staff_no LIKE ?) ORDER BY e.first_name, e.last_name`)
    .all(runId, like, like) as PayslipRow[];
}

export function getPayslip(id: number) {
  return db()
    .prepare(`SELECT ${SLIP}, r.period, r.status run_status, d.name department, e.kra_pin, e.nssf_no, e.shif_no, e.bank_name, e.bank_account, e.hire_date
              FROM payslips p JOIN payroll_runs r ON r.id = p.run_id JOIN employees e ON e.id = p.employee_id
              JOIN branches b ON b.id = e.branch_id JOIN departments d ON d.id = e.department_id WHERE p.id = ?`)
    .get(id) as PayslipDetail | undefined;
}

export function employeePayslips(employeeId: number) {
  return db()
    .prepare(`SELECT p.id, r.period, p.gross, p.net, p.paye FROM payslips p JOIN payroll_runs r ON r.id = p.run_id
              WHERE p.employee_id = ? AND r.status = 'Finalised' ORDER BY r.period DESC`)
    .all(employeeId) as { id: number; period: string; gross: number; net: number; paye: number }[];
}

/** The month HR is most likely to run next: the month after the latest finalised run, or this month. */
export function suggestedPeriod() {
  const last = db().prepare("SELECT period FROM payroll_runs WHERE status = 'Finalised' ORDER BY period DESC").get() as { period: string } | undefined;
  const next = last ? addMonths(last.period, 1) : currentPeriod();
  return next;
}

export function payrollTrend(months = 6) {
  return (listRuns().filter((r) => r.status === "Finalised").slice(0, months).reverse());
}
