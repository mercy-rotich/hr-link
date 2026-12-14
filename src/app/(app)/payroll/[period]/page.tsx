import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download, Trash2, Lock } from "lucide-react";
import { requireCapability } from "@/core/auth";
import { discardDraft, finaliseRun, getRun, PayslipsTable, RunSummary, runPayslips } from "@/features/payroll";
import { Badge, ButtonLink, Card, CardHeader, ConfirmAction, Notice, PageHeader } from "@/shared/ui";
import { formatPeriod } from "@/shared/lib/dates";

export const metadata: Metadata = { title: "Payroll run" };

export default async function RunPage({ params, searchParams }: { params: Promise<{ period: string }>; searchParams: Promise<{ notice?: string; q?: string }> }) {
  await requireCapability("payroll.manage");
  const { period } = await params;
  const { notice, q } = await searchParams;
  const run = getRun(period);
  if (!run) notFound();
  const draft = run.status === "Draft";
  return (
    <>
      <PageHeader
        eyebrow="Payroll"
        title={formatPeriod(period)}
        description={<Badge tone={draft ? "warning" : "success"}>{draft ? "Draft: check the figures, then finalise" : "Finalised: payslips are visible to staff"}</Badge>}
        actions={
          <>
            <ButtonLink href={`/payroll/${period}/bank-file`} variant="secondary" prefetch={false}><Download className="size-4" aria-hidden /> Bank file (CSV)</ButtonLink>
            <ButtonLink href={`/payroll/${period}/statutory`} variant="secondary" prefetch={false}><Download className="size-4" aria-hidden /> Statutory returns (CSV)</ButtonLink>
            {draft && <ConfirmAction action={discardDraft.bind(null, period)} variant="danger" label={<><Trash2 className="size-4" aria-hidden /> Discard</>} question="Discard this draft?" confirmLabel="Discard draft" />}
            {draft && <ConfirmAction action={finaliseRun.bind(null, period)} label={<><Lock className="size-4" aria-hidden /> Finalise</>} question={`Lock ${formatPeriod(period)}? This can't be undone.`} confirmLabel="Yes, finalise" pendingLabel="Finalising…" />}
          </>
        }
      />
      {notice === "calculated" && <Notice tone="success">Calculated {run.headcount} payslips. Check the totals below, then finalise to release payslips to staff.</Notice>}
      {notice === "finalised" && <Notice tone="success">{formatPeriod(period)} is finalised. Staff can now see their payslips in My HR.</Notice>}
      <RunSummary run={run} />
      <Card>
        <CardHeader title="Payslips" description={`${run.headcount} employees · amounts in KES`} />
        <PayslipsTable rows={runPayslips(run.id, q)} q={q} />
      </Card>
    </>
  );
}
