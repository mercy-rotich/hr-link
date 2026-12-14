import { can, type SessionUser } from "@/core/auth";
import { db } from "@/core/db";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

function allowedRoutes(user: SessionUser) {
  const r = ["/dashboard", "/me", "/leave", "/performance", "/training"];
  if (can(user.role, "employees.view")) r.push("/employees");
  if (can(user.role, "recruitment.view")) r.push("/recruitment");
  if (can(user.role, "payroll.manage")) r.push("/payroll");
  if (can(user.role, "reports.view")) r.push("/reports");
  if (can(user.role, "settings.manage")) r.push("/settings");
  return r;
}

function pendingLeaveCount(user: SessionUser) {
  if (user.role === "employee") return 0;
  if (user.role === "hr") return (db().prepare("SELECT COUNT(*) n FROM leave_requests WHERE status = 'Pending'").get() as { n: number }).n;
  return (
    db()
      .prepare(
        `WITH RECURSIVE team(id) AS (SELECT id FROM employees WHERE manager_id = ? UNION SELECT e.id FROM employees e JOIN team t ON e.manager_id = t.id)
         SELECT COUNT(*) n FROM leave_requests WHERE status = 'Pending' AND employee_id IN (SELECT id FROM team)`,
      )
      .get(user.employeeId) as { n: number }
  ).n;
}

export function AppShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <Sidebar allowed={allowedRoutes(user)} badges={{ "/leave": pendingLeaveCount(user) }} />
      <div className="min-w-0">
        <TopBar user={user} />
        <main id="main" className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
