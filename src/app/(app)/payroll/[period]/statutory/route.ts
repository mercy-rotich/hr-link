import { getSessionUser, can } from "@/core/auth";
import { audit } from "@/core/db";
import { statutoryRows, toCsv } from "@/features/payroll";

export async function GET(_req: Request, { params }: { params: Promise<{ period: string }> }) {
  const user = await getSessionUser();
  if (!user || !can(user.role, "payroll.manage")) return new Response("Not allowed", { status: 403 });
  const { period } = await params;
  audit(user.employeeId, "payroll.statutory_file", period);
  return new Response(toCsv(statutoryRows(period)), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="tumaini-statutory-returns-${period}.csv"` },
  });
}
