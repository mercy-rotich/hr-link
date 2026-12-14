import { can, getSessionUser } from "@/core/auth";
import { audit } from "@/core/db";
import { REPORTS, type ReportKey } from "@/features/reports";
import { toCsv } from "@/features/payroll";
import { todayISO } from "@/shared/lib/dates";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user || !can(user.role, "reports.view")) return new Response("Not allowed", { status: 403 });
  const url = new URL(req.url);
  const key = url.searchParams.get("report") as ReportKey;
  const report = REPORTS[key];
  if (!report) return new Response("Unknown report", { status: 404 });
  const year = todayISO().slice(0, 4);
  audit(user.employeeId, "reports.exported", key);
  return new Response(toCsv(report.rows(year)), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="tumaini-${report.file}-${todayISO()}.csv"` },
  });
}
