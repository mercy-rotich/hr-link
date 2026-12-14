import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { can, requireUser } from "@/core/auth";
import { teamIds } from "@/core/org";
import { APPRAISAL_TONE, AppraisalTable, appraisals, closeCycle, cycles, cycleStats, myAppraisals, RATINGS, StartCycleForm } from "@/features/performance";
import { Badge, Card, CardBody, CardHeader, ConfirmAction, Meter, PageHeader, StatTile, TabLinks } from "@/shared/ui";
import { formatDate } from "@/shared/lib/dates";

export const metadata: Metadata = { title: "Performance" };

export default async function PerformancePage({ searchParams }: { searchParams: Promise<{ cycle?: string; status?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const mine = myAppraisals(user.employeeId);
  const reviewer = can(user.role, "performance.review");
  const all = cycles();
  const cycle = all.find((c) => String(c.id) === sp.cycle) ?? all.find((c) => c.status === "Open") ?? all[0];
  const scope = user.role === "hr" ? null : teamIds(user.employeeId);
  const stats = reviewer && cycle ? cycleStats(cycle.id, scope) : null;
  const statusFilter = ["Self-assessed", "Not started", "Completed"].includes(sp.status ?? "") ? sp.status : undefined;
  const base = `/performance?cycle=${cycle?.id}`;

  return (
    <>
      <PageHeader eyebrow="People" title="Performance" description="Goals, self-assessments and manager reviews for each appraisal cycle." />

      <Card>
        <CardHeader title="Your appraisals" />
        <ul className="divide-y divide-line">
          {mine.length === 0 && <li className="px-5 py-4 text-sm text-muted">You have no appraisals yet.</li>}
          {mine.map((a) => (
            <li key={a.id}>
              <Link href={`/performance/${a.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-teal-50">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{a.cycle_name}</span>
                  <span className="block text-xs text-muted">{a.status === "Not started" && a.cycle_status === "Open" ? "Your self-assessment is due. Open to start." : a.manager_score ? `Final rating ${a.manager_score}: ${RATINGS[a.manager_score - 1].label}` : "Waiting for your manager's review"}</span>
                </span>
                <Badge tone={APPRAISAL_TONE[a.status]}>{a.status}</Badge>
                <ChevronRight className="size-4 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      {reviewer && cycle && stats && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold">{user.role === "hr" ? "Organisation" : "Your team"}: {cycle.name}</h2>
              <p className="text-sm text-muted">{formatDate(cycle.start_date)} – {formatDate(cycle.end_date)} · <Badge tone={cycle.status === "Open" ? "success" : "neutral"}>{cycle.status}</Badge></p>
            </div>
            <div className="flex flex-wrap gap-2">
              {all.length > 1 && <TabLinks label="Appraisal cycles" tabs={all.map((c) => ({ href: `/performance?cycle=${c.id}`, label: c.name, active: c.id === cycle.id }))} />}
              {user.role === "hr" && cycle.status === "Open" && <ConfirmAction action={closeCycle.bind(null, cycle.id)} variant="danger" label="Close cycle" question="Close this cycle? Reviews will be locked." confirmLabel="Close cycle" />}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile label="Completed" value={`${Math.round((stats.completed / Math.max(1, stats.total)) * 100)}%`} sub={<Meter className="mt-2" value={stats.completed} max={stats.total} label="Appraisals completed" />} />
            <StatTile label="Awaiting your review" value={stats.self_assessed} tone="amber" sub="Self-assessment done" />
            <StatTile label="Not started" value={stats.not_started} tone="sky" sub="Employee hasn't self-assessed" />
            <StatTile label="Average rating" value={stats.avg_score ?? "—"} tone="plum" sub={stats.avg_score ? RATINGS[Math.round(stats.avg_score) - 1].label : "No reviews yet"} />
          </div>
          <Card>
            <div className="border-b border-line p-4">
              <TabLinks label="Filter by status" tabs={[
                { href: base, label: "All", count: stats.total, active: !statusFilter },
                { href: `${base}&status=Self-assessed`, label: "Awaiting review", count: stats.self_assessed, active: statusFilter === "Self-assessed" },
                { href: `${base}&status=Not started`, label: "Not started", count: stats.not_started, active: statusFilter === "Not started" },
                { href: `${base}&status=Completed`, label: "Completed", count: stats.completed, active: statusFilter === "Completed" },
              ]} />
            </div>
            <AppraisalTable rows={appraisals(cycle.id, scope, statusFilter)} />
          </Card>
        </>
      )}

      {user.role === "hr" && (
        <Card>
          <CardHeader title="Start a new appraisal cycle" />
          <CardBody><StartCycleForm /></CardBody>
        </Card>
      )}
    </>
  );
}
