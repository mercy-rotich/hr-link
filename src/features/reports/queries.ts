import { db } from "@/core/db";

export function headcountByBranch() {
  return db().prepare(`SELECT b.name branch, COUNT(e.id) total, SUM(e.gender = 'Female') female, SUM(e.gender = 'Male') male,
    SUM(e.employment_type = 'Permanent') permanent, SUM(e.employment_type != 'Permanent') contract
    FROM branches b LEFT JOIN employees e ON e.branch_id = b.id AND e.status = 'Active' GROUP BY b.id ORDER BY b.id`).all() as
    { branch: string; total: number; female: number; male: number; permanent: number; contract: number }[];
}

export function headcountByDepartment() {
  return db().prepare(`SELECT d.name department, COUNT(e.id) total FROM departments d LEFT JOIN employees e ON e.department_id = d.id AND e.status = 'Active'
    GROUP BY d.id ORDER BY total DESC`).all() as { department: string; total: number }[];
}

export function workforceSummary(year: string) {
  return db().prepare(`SELECT SUM(status = 'Active') active, SUM(substr(hire_date,1,4) = ?) hires, SUM(substr(exit_date,1,4) = ?) exits,
    SUM(status = 'Active' AND gender = 'Female') female FROM employees`).get(year, year) as { active: number; hires: number; exits: number; female: number };
}

/** Turnover = leavers this year ÷ average headcount (start + end of year ÷ 2). */
export function turnover(year: string) {
  const s = workforceSummary(year);
  const startHeadcount = (db().prepare("SELECT COUNT(*) n FROM employees WHERE hire_date < ? AND (exit_date IS NULL OR exit_date >= ?)").get(`${year}-01-01`, `${year}-01-01`) as { n: number }).n;
  const avg = (startHeadcount + s.active) / 2;
  const byReason = db().prepare("SELECT exit_reason reason, COUNT(*) n FROM employees WHERE substr(exit_date,1,4) = ? GROUP BY 1 ORDER BY n DESC").all(year) as { reason: string; n: number }[];
  const leavers = db().prepare(`SELECT e.staff_no, e.first_name || ' ' || e.last_name name, e.job_title, b.name branch, e.exit_date, e.exit_reason FROM employees e
    JOIN branches b ON b.id = e.branch_id WHERE substr(e.exit_date,1,4) = ? ORDER BY e.exit_date DESC`).all(year) as Record<string, string>[];
  return { rate: avg ? (s.exits / avg) * 100 : 0, exits: s.exits, hires: s.hires, startHeadcount, endHeadcount: s.active, byReason, leavers };
}

export function payrollByBranch(period: string) {
  return db().prepare(`SELECT b.name branch, COUNT(p.id) staff, SUM(p.gross) gross, SUM(p.paye) paye, SUM(p.nssf + p.employer_nssf) nssf, SUM(p.shif) shif,
    SUM(p.ahl + p.employer_ahl) ahl, SUM(p.net) net, SUM(p.gross + p.employer_nssf + p.employer_ahl) cost
    FROM payslips p JOIN payroll_runs r ON r.id = p.run_id JOIN employees e ON e.id = p.employee_id JOIN branches b ON b.id = e.branch_id
    WHERE r.period = ? GROUP BY b.id ORDER BY b.id`).all(period) as { branch: string; staff: number; gross: number; paye: number; nssf: number; shif: number; ahl: number; net: number; cost: number }[];
}

export function latestFinalisedPeriod() {
  return (db().prepare("SELECT period FROM payroll_runs WHERE status = 'Finalised' ORDER BY period DESC").get() as { period: string } | undefined)?.period;
}

export function leaveUtilisation(year: string) {
  return db().prepare(`SELECT t.name type, COUNT(r.id) requests, COALESCE(SUM(r.days), 0) days FROM leave_types t
    LEFT JOIN leave_requests r ON r.leave_type_id = t.id AND r.status = 'Approved' AND substr(r.start_date,1,4) = ? GROUP BY t.id ORDER BY t.id`).all(year) as { type: string; requests: number; days: number }[];
}

export function trainingSummary(year: string) {
  return db().prepare(`SELECT t.title, t.start_date, COUNT(en.id) enrolled, COALESCE(SUM(en.attended = 1), 0) attended, t.cost_per_person_cents * COUNT(en.id) cost
    FROM trainings t LEFT JOIN training_enrolments en ON en.training_id = t.id WHERE substr(t.start_date,1,4) = ? GROUP BY t.id ORDER BY t.start_date`).all(year) as
    { title: string; start_date: string; enrolled: number; attended: number; cost: number }[];
}

export function upcomingInterviews(days = 14) {
  return db().prepare(`SELECT a.full_name, a.interview_at, v.title FROM applicants a JOIN vacancies v ON v.id = a.vacancy_id
    WHERE a.stage = 'Interview' AND a.interview_at >= date('now') AND a.interview_at <= date('now', ?) ORDER BY a.interview_at`).all(`+${days} days`) as { full_name: string; interview_at: string; title: string }[];
}
