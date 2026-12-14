import { db } from "../db";
import type { SessionUser } from "../auth";

/** Everyone who reports to this person, directly or through their supervisors. */
export function teamIds(managerEmployeeId: number): number[] {
  const rows = db()
    .prepare(
      `WITH RECURSIVE team(id) AS (
         SELECT id FROM employees WHERE manager_id = ?
         UNION SELECT e.id FROM employees e JOIN team t ON e.manager_id = t.id)
       SELECT id FROM team`,
    )
    .all(managerEmployeeId) as { id: number }[];
  return rows.map((r) => r.id);
}

/** Employee ids this user may see as a manager: HR sees everyone (null), managers their team. */
export function visibleEmployeeIds(user: SessionUser): number[] | null {
  if (user.role === "hr") return null;
  if (user.role === "manager") return teamIds(user.employeeId);
  return [user.employeeId];
}

export function canManageEmployee(user: SessionUser, employeeId: number) {
  if (user.role === "hr") return true;
  if (user.role === "manager") return employeeId !== user.employeeId && teamIds(user.employeeId).includes(employeeId);
  return false;
}

/** SQL fragment + params restricting a column to the user's visible employees. */
export function scopeSql(column: string, ids: number[] | null): [string, number[]] {
  if (ids === null) return ["1=1", []];
  if (ids.length === 0) return ["0=1", []];
  return [`${column} IN (${ids.map(() => "?").join(",")})`, ids];
}

export type Lookup = { id: number; name: string };

export function branches(): Lookup[] {
  return db().prepare("SELECT id, name FROM branches ORDER BY id").all() as Lookup[];
}

export function departments(): Lookup[] {
  return db().prepare("SELECT id, name FROM departments ORDER BY name").all() as Lookup[];
}
