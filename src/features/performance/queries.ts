import { db } from "@/core/db";
import { scopeSql } from "@/core/org";
import type { Appraisal, Cycle } from "./types";

export function cycles() {
  return db().prepare("SELECT * FROM appraisal_cycles ORDER BY start_date DESC").all() as Cycle[];
}

const BASE = `SELECT a.*, c.name cycle_name, c.status cycle_status, e.first_name || ' ' || e.last_name name, e.staff_no, e.job_title, e.manager_id, b.name branch,
  r.first_name || ' ' || r.last_name reviewer_name
  FROM appraisals a JOIN appraisal_cycles c ON c.id = a.cycle_id JOIN employees e ON e.id = a.employee_id JOIN branches b ON b.id = e.branch_id
  LEFT JOIN employees r ON r.id = a.reviewer_id`;

export function appraisals(cycleId: number, ids: number[] | null, status?: string) {
  const [scope, params] = scopeSql("a.employee_id", ids);
  const statusSql = status ? "AND a.status = ?" : "";
  return db().prepare(`${BASE} WHERE a.cycle_id = ? AND ${scope} ${statusSql} ORDER BY CASE a.status WHEN 'Self-assessed' THEN 0 WHEN 'Not started' THEN 1 ELSE 2 END, e.first_name`)
    .all(cycleId, ...params, ...(status ? [status] : [])) as Appraisal[];
}

export function cycleStats(cycleId: number, ids: number[] | null) {
  const [scope, params] = scopeSql("employee_id", ids);
  return db().prepare(`SELECT COUNT(*) total, SUM(status = 'Not started') not_started, SUM(status = 'Self-assessed') self_assessed, SUM(status = 'Completed') completed,
    ROUND(AVG(manager_score), 2) avg_score FROM appraisals WHERE cycle_id = ? AND ${scope}`).get(cycleId, ...params) as
    { total: number; not_started: number; self_assessed: number; completed: number; avg_score: number | null };
}

export function getAppraisal(id: number) {
  return db().prepare(`${BASE} WHERE a.id = ?`).get(id) as Appraisal | undefined;
}

export function myAppraisals(employeeId: number) {
  return db().prepare(`${BASE} WHERE a.employee_id = ? ORDER BY c.start_date DESC`).all(employeeId) as Appraisal[];
}

export function scoreDistribution(cycleId: number) {
  return db().prepare("SELECT manager_score score, COUNT(*) n FROM appraisals WHERE cycle_id = ? AND manager_score IS NOT NULL GROUP BY 1 ORDER BY 1").all(cycleId) as { score: number; n: number }[];
}
