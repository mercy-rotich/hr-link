import type { Metadata } from "next";
import { requireCapability } from "@/core/auth";
import { listRuns, RunPayrollForm, RunsTable, suggestedPeriod } from "@/features/payroll";
import { Card, CardBody, CardHeader, Notice, PageHeader } from "@/shared/ui";
import { formatDate } from "@/shared/lib/dates";
import { getRates } from "@/core/payroll";
import Link from "next/link";

export const metadata: Metadata = { title: "Payroll" };

export default async function PayrollPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  await requireCapability("payroll.manage");
  const { notice } = await searchParams;
  const rates = getRates();
  return (
    <>
      <PageHeader eyebrow="Money" title="Payroll" description="Run the monthly payroll. PAYE, NSSF, SHIF and Housing Levy are worked out for every employee using the rates in Settings." />
      {notice === "discarded" && <Notice tone="info">Draft discarded. Nothing was paid.</Notice>}
      <Card>
        <CardHeader title="Run payroll" description={<>Using statutory rates effective {formatDate(rates.effectiveFrom)}. <Link href="/settings" className="font-semibold text-teal-700 underline-offset-2 hover:underline">Check rates</Link></>} />
        <CardBody><RunPayrollForm suggested={suggestedPeriod()} /></CardBody>
      </Card>
      <Card>
        <CardHeader title="Payroll history" />
        <RunsTable runs={listRuns()} />
      </Card>
    </>
  );
}
