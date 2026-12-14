import { db } from "@/core/db";

const cell = (v: string | number) => {
  const s = String(v);
  // Quote everything and neutralise spreadsheet formulas.
  return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
};
const shillings = (cents: number) => (cents / 100).toFixed(2);

export function toCsv(rows: (string | number)[][]) {
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}

export function bankFileRows(period: string) {
  const rows = db()
    .prepare(`SELECT e.staff_no, e.first_name || ' ' || e.last_name name, e.bank_name, e.bank_account, p.net FROM payslips p
              JOIN payroll_runs r ON r.id = p.run_id JOIN employees e ON e.id = p.employee_id WHERE r.period = ? ORDER BY e.bank_name, e.staff_no`)
    .all(period) as { staff_no: string; name: string; bank_name: string; bank_account: string; net: number }[];
  return [["Staff no", "Name", "Bank", "Account number", "Net pay (KES)", "Narration"], ...rows.map((r) => [r.staff_no, r.name, r.bank_name, r.bank_account, shillings(r.net), `Salary ${period}`])];
}

export function statutoryRows(period: string) {
  const rows = db()
    .prepare(`SELECT e.staff_no, e.first_name || ' ' || e.last_name name, e.kra_pin, e.nssf_no, e.shif_no, p.gross, p.paye, p.nssf, p.employer_nssf, p.shif, p.ahl, p.employer_ahl
              FROM payslips p JOIN payroll_runs r ON r.id = p.run_id JOIN employees e ON e.id = p.employee_id WHERE r.period = ? ORDER BY e.staff_no`)
    .all(period) as Record<string, string | number>[];
  return [
    ["Staff no", "Name", "KRA PIN", "NSSF no", "SHIF no", "Gross pay", "PAYE", "NSSF (employee)", "NSSF (employer)", "SHIF", "Housing Levy (employee)", "Housing Levy (employer)"],
    ...rows.map((r) => [r.staff_no, r.name, r.kra_pin, r.nssf_no, r.shif_no, ...["gross", "paye", "nssf", "employer_nssf", "shif", "ahl", "employer_ahl"].map((k) => shillings(Number(r[k])))]),
  ];
}
