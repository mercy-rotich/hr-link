import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { randomBytes } from "node:crypto";
import { db } from "../db";
import { can, type Capability, type Role } from "./permissions";

export const SESSION_COOKIE = "hrlink_session";
const SESSION_HOURS = 8;

export type SessionUser = {
  userId: number;
  email: string;
  role: Role;
  employeeId: number;
  name: string;
  firstName: string;
  jobTitle: string;
  branchId: number;
  branchName: string;
};

export async function createSession(userId: number) {
  const id = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_HOURS * 3600_000);
  db().prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)").run(id, userId, expires.toISOString());
  (await cookies()).set(SESSION_COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires });
}

export async function destroySession() {
  const store = await cookies();
  const id = store.get(SESSION_COOKIE)?.value;
  if (id) db().prepare("DELETE FROM sessions WHERE id = ?").run(id);
  store.delete(SESSION_COOKIE);
}

/** The signed-in user, or null. Cached for one request. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const row = db()
    .prepare(
      `SELECT u.id userId, u.email, u.role, e.id employeeId, e.first_name || ' ' || e.last_name name, e.first_name firstName,
              e.job_title jobTitle, e.branch_id branchId, b.name branchName
       FROM sessions s JOIN users u ON u.id = s.user_id JOIN employees e ON e.id = u.employee_id JOIN branches b ON b.id = e.branch_id
       WHERE s.id = ? AND s.expires_at > ?`,
    )
    .get(id, new Date().toISOString()) as SessionUser | undefined;
  return row ?? null;
});

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in");
  return user;
}

/** Use in pages and server actions. The server checks every request; hiding a button is only comfort. */
export async function requireCapability(capability: Capability) {
  const user = await requireUser();
  if (!can(user.role, capability)) redirect("/dashboard?notice=no-access");
  return user;
}
