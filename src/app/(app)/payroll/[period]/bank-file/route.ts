import { getSessionUser, can } from "@/core/auth";
import { audit } from "@/core/db";
import { bankFileRows, toCsv } from "@/features/payroll";

export async function GET(_req: Request, { params }: { params: Promise<{ period: string }> }) {
  const user = await getSessionUser();
  if (!user || !can(user.role, "payroll.manage")) return new Response("Not allowed", { status: 403 });
  const { period } = await params;
  audit(user.employeeId, "payroll.bank_file", period);
  return new Response(toCsv(bankFileRows(period)), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="tumaini-bank-file-${period}.csv"` },
  });
}
