import { db } from "@/core/db";
import { scopeSql } from "@/core/org";
import { todayISO } from "@/shared/lib/dates";
import type { Balance, LeaveRequest, LeaveType } from "./types";

export function leaveTypes() {
  return db().prepare("SELECT * FROM leave_types ORDER BY id").all() as LeaveType[];
}

export function balances(employeeId: number, year = todayISO().slice(0, 4)): Balance[] {
  const usage = db()
    .prepare(`SELECT leave_type_id, SUM(CASE WHEN status = 'Approved' THEN days ELSE 0 END) used, SUM(CASE WHEN status = 'Pending' THEN days ELSE 0 END) pending
              FROM leave_requests WHERE employee_id = ? AND substr(start_date, 1, 4) = ? GROUP BY leave_type_id`)
    .all(employeeId, year) as { leave_type_id: number; used: number; pending: number }[];
  return leaveTypes().map((t) => {
    const u = usage.find((x) => x.leave_type_id === t.id);
    const used = u?.used ?? 0, pending = u?.pending ?? 0;
    return { ...t, used, pending, remaining: Math.max(0, t.days_per_year - used - pending) };
  });
}

const BASE = `SELECT r.*, e.first_name || ' ' || e.last_name name, e.staff_no, e.job_title, b.name branch, t.name type,
  d.first_name || ' ' || d.last_name decided_by_name
  FROM leave_requests r JOIN employees e ON e.id = r.employee_id JOIN branches b ON b.id = e.branch_id
  JOIN leave_types t ON t.id = r.leave_type_id LEFT JOIN employees d ON d.id = r.decided_by`;

export function myRequests(employeeId: number) {
  return db().prepare(`${BASE} WHERE r.employee_id = ? ORDER BY r.start_date DESC`).all(employeeId) as LeaveRequest[];
}

/** Pending requests this approver may decide: their team (managers) or everyone (HR), never their own. */
export function approvalQueue(approverId: number, teamIds: number[] | null) {
  const [scope, params] = scopeSql("r.employee_id", teamIds);
  return db().prepare(`${BASE} WHERE r.status = 'Pending' AND r.employee_id != ? AND ${scope} ORDER BY r.start_date`).all(approverId, ...params) as LeaveRequest[];
}

export function allRequests(f: { status?: string; branch?: string; type?: string }) {
  const where = ["1=1"]; const params: (string | number)[] = [];
  if (f.status) { where.push("r.status = ?"); params.push(f.status); }
  if (f.branch) { where.push("e.branch_id = ?"); params.push(Number(f.branch)); }
  if (f.type) { where.push("r.leave_type_id = ?"); params.push(Number(f.type)); }
  return db().prepare(`${BASE} WHERE ${where.join(" AND ")} ORDER BY r.start_date DESC LIMIT 200`).all(...params) as LeaveRequest[];
}

export function awayToday(teamIds: number[] | null) {
  const [scope, params] = scopeSql("r.employee_id", teamIds);
  const today = todayISO();
  return db().prepare(`${BASE} WHERE r.status = 'Approved' AND r.start_date <= ? AND r.end_date >= ? AND ${scope} ORDER BY r.end_date`).all(today, today, ...params) as LeaveRequest[];
}
