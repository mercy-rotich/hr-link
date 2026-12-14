import { db } from "@/core/db";
import { scopeSql } from "@/core/org";
import type { Employee, EmployeeFilters, EmployeeListItem } from "./types";

export const PAGE_SIZE = 20;

export function listEmployees(f: EmployeeFilters, visibleIds: number[] | null) {
  const where: string[] = [];
  const params: (string | number)[] = [];
  const [scope, scopeParams] = scopeSql("e.id", visibleIds);
  where.push(scope); params.push(...scopeParams);
  if (f.q?.trim()) {
    where.push("(e.first_name || ' ' || e.last_name LIKE ? OR e.staff_no LIKE ? OR e.job_title LIKE ? OR e.national_id LIKE ?)");
    const like = `%${f.q.trim()}%`;
    params.push(like, like, like, like);
  }
  if (f.branch) { where.push("e.branch_id = ?"); params.push(Number(f.branch)); }
  if (f.dept) { where.push("e.department_id = ?"); params.push(Number(f.dept)); }
  const status = f.status ?? "Active";
  if (status !== "All") { where.push("e.status = ?"); params.push(status); }
  const page = Math.max(1, Number(f.page) || 1);
  const sqlWhere = where.join(" AND ");
  const total = (db().prepare(`SELECT COUNT(*) n FROM employees e WHERE ${sqlWhere}`).get(...params) as { n: number }).n;
  const rows = db()
    .prepare(
      `SELECT e.id, e.staff_no, e.first_name || ' ' || e.last_name name, e.job_title, d.name department, b.name branch,
              e.employment_type, e.status, e.hire_date, e.phone, e.email
       FROM employees e JOIN departments d ON d.id = e.department_id JOIN branches b ON b.id = e.branch_id
       WHERE ${sqlWhere} ORDER BY e.first_name, e.last_name LIMIT ? OFFSET ?`,
    )
    .all(...params, PAGE_SIZE, (page - 1) * PAGE_SIZE) as EmployeeListItem[];
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export function getEmployee(id: number) {
  return db()
    .prepare(
      `SELECT e.*, d.name department, b.name branch, m.first_name || ' ' || m.last_name manager_name
       FROM employees e JOIN departments d ON d.id = e.department_id JOIN branches b ON b.id = e.branch_id
       LEFT JOIN employees m ON m.id = e.manager_id WHERE e.id = ?`,
    )
    .get(id) as Employee | undefined;
}

export function managerOptions() {
  return db()
    .prepare(
      `SELECT e.id, e.first_name || ' ' || e.last_name || ' — ' || e.job_title || ', ' || b.name name
       FROM employees e JOIN branches b ON b.id = e.branch_id
       WHERE e.status = 'Active' AND (e.job_title LIKE '%Manager%' OR e.job_title LIKE '%Supervisor%' OR e.job_title LIKE 'Chief%')
       ORDER BY b.id, e.job_title`,
    )
    .all() as { id: number; name: string }[];
}

export function jobTitles() {
  return (db().prepare("SELECT DISTINCT job_title FROM employees ORDER BY job_title").all() as { job_title: string }[]).map((r) => r.job_title);
}

export function directReports(id: number) {
  return db()
    .prepare("SELECT id, first_name || ' ' || last_name name, job_title FROM employees WHERE manager_id = ? AND status = 'Active' ORDER BY first_name")
    .all(id) as { id: number; name: string; job_title: string }[];
}
