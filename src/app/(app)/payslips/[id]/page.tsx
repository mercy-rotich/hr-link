import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { can, requireUser } from "@/core/auth";
import { getPayslip, PayslipDocument } from "@/features/payroll";
import { ButtonLink, PrintButton } from "@/shared/ui";

export const metadata: Metadata = { title: "Payslip" };

export default async function PayslipPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const p = getPayslip(Number((await params).id));
  const isOwner = p?.employee_id === user.employeeId;
  // HR sees any payslip; staff see only their own finalised payslips. Anything else is "not found".
  if (!p || !(can(user.role, "payroll.manage") || (isOwner && p.run_status === "Finalised"))) notFound();
  return (
    <>
      <div className="no-print flex flex-wrap justify-between gap-2">
        <ButtonLink href={isOwner && !can(user.role, "payroll.manage") ? "/me" : `/payroll/${p.period}`} variant="ghost"><ArrowLeft className="size-4" aria-hidden /> Back</ButtonLink>
        <PrintButton label="Print payslip" />
      </div>
      <PayslipDocument p={p} />
    </>
  );
}
