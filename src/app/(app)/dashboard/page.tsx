import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, Briefcase, CalendarDays, GraduationCap, Star, TrendingDown, Users } from "lucide-react";
import { ROLE_LABEL, requireUser, type SessionUser } from "@/core/auth";
import { teamIds } from "@/core/org";
import { AttentionList, Greeting, type AttentionItem } from "@/features/dashboard";
import { approvalQueue, AwayList, awayToday, balances, LeaveBalances } from "@/features/leave";
import { employeePayslips, listRuns, payrollTrend, suggestedPeriod } from "@/features/payroll";
import { cycles, cycleStats, myAppraisals } from "@/features/performance";
import { openVacancyStats } from "@/features/recruitment";
import { headcountByBranch, turnover, upcomingInterviews, workforceSummary } from "@/features/reports";
import { myTrainings } from "@/features/training";
import { BarChart, CHART_COLORS } from "@/shared/charts";
import { ButtonLink, Card, CardBody, CardHeader, Notice, StatTile } from "@/shared/ui";
import { formatDate, formatDateTime, formatPeriod, formatPeriodShort, todayISO } from "@/shared/lib/dates";
import { formatKES } from "@/shared/lib/money";

export const metadata: Metadata = { title: "Dashboard" };

function PersonalCards({ user }: { user: SessionUser }) {
  const slips = employeePayslips(user.employeeId);
  const appraisal = myAppraisals(user.employeeId).find((a) => a.cycle_status === "Open");
  const next = myTrainings(user.employeeId).filter((t) => t.start_date >= todayISO()).at(-1);
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card className="xl:col-span-2">
        <CardHeader title="My leave" action={<ButtonLink href="/leave" size="sm">Apply for leave</ButtonLink>} />
        <CardBody><LeaveBalances balances={balances(user.employeeId)} compact /></CardBody>
      </Card>
      <StatTile label={slips[0] ? `Net pay · ${formatPeriod(slips[0].period)}` : "Latest payslip"} value={slips[0] ? formatKES(slips[0].net, { decimals: false }) : "—"} icon={<Banknote className="size-4" />}
        sub={slips[0] ? <Link href={`/payslips/${slips[0].id}`} className="font-semibold text-teal-700 hover:underline">Open payslip →</Link> : "No payslips yet"} />
      <StatTile label="My appraisal" value={appraisal?.status ?? "—"} tone="plum" icon={<Star className="size-4" />}
        sub={appraisal ? <Link href={`/performance/${appraisal.id}`} className="font-semibold text-teal-700 hover:underline">{appraisal.status === "Not started" ? "Start self-assessment →" : "View →"}</Link> : "No open cycle"} />
      {next && (
        <StatTile className="md:col-span-2 xl:col-span-4" label="My next training" value={next.title} tone="sky" icon={<GraduationCap className="size-4" />} sub={`${formatDate(next.start_date)} · ${next.venue}`} />
      )}
    </div>
  );
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const user = await requireUser();
  const { notice } = await searchParams;
  const year = todayISO().slice(0, 4);
  const team = user.role === "hr" ? null : user.role === "manager" ? teamIds(user.employeeId) : [];
  const openCycle = cycles().find((c) => c.status === "Open");

  const attention: AttentionItem[] = [];
  if (user.role !== "employee") {
    const queue = approvalQueue(user.employeeId, team);
    if (queue.length) attention.push({ href: "/leave?tab=approvals", title: `${queue.length} leave request${queue.length > 1 ? "s" : ""} to decide`, detail: queue.slice(0, 3).map((q) => q.name).join(", ") + (queue.length > 3 ? "…" : ""), tone: "amber" });
    const review = openCycle ? cycleStats(openCycle.id, team).self_assessed : 0;
    if (review) attention.push({ href: `/performance?cycle=${openCycle!.id}&status=Self-assessed`, title: `${review} appraisal${review > 1 ? "s" : ""} awaiting review`, detail: openCycle!.name, tone: "plum" });
  }
  if (user.role === "hr") {
    const next = suggestedPeriod();
    const draft = listRuns().find((r) => r.status === "Draft");
    if (draft) attention.push({ href: `/payroll/${draft.period}`, title: `${formatPeriod(draft.period)} payroll is a draft`, detail: "Check the totals and finalise", tone: "teal" });
    else if (next <= todayISO().slice(0, 7)) attention.push({ href: "/payroll", title: `Run ${formatPeriod(next)} payroll`, detail: "Not yet calculated", tone: "teal" });
    upcomingInterviews(10).slice(0, 2).forEach((i) => attention.push({ href: "/recruitment", title: `Interview: ${i.full_name}`, detail: `${i.title} · ${formatDateTime(i.interview_at)}`, tone: "sky" }));
  }

  return (
    <>
      <Greeting firstName={user.firstName} subtitle={`${ROLE_LABEL[user.role]} · ${user.jobTitle}, ${user.branchName}`} />
      {notice === "no-access" && <Notice tone="warning">That page is only for HR. You&apos;ve been brought back to your dashboard.</Notice>}

      {user.role === "hr" && <HrOverview year={year} />}

      {user.role !== "employee" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
          <Card>
            <CardHeader title="Needs your attention" />
            <AttentionList items={attention} />
          </Card>
          <Card>
            <CardHeader title={user.role === "hr" ? "Away today" : "Your team away today"} as="h2" />
            <AwayList rows={awayToday(team)} />
          </Card>
        </div>
      )}

      {user.role === "manager" && team && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatTile label="People in your team" value={team.length} icon={<Users className="size-4" />} sub={<Link href="/employees" className="font-semibold text-teal-700 hover:underline">View team →</Link>} />
          <StatTile label="Away today" value={awayToday(team).length} tone="sky" icon={<CalendarDays className="size-4" />} />
          <StatTile label="Appraisals completed" value={openCycle ? `${cycleStats(openCycle.id, team).completed} of ${cycleStats(openCycle.id, team).total}` : "—"} tone="plum" icon={<Star className="size-4" />} />
        </div>
      )}

      <section aria-labelledby="mine" className="flex flex-col gap-4">
        {user.role !== "employee" && <h2 id="mine" className="font-display text-xl font-semibold">My own HR</h2>}
        {user.role === "employee" && <h2 id="mine" className="sr-only">My HR</h2>}
        <PersonalCards user={user} />
      </section>
    </>
  );
}

function HrOverview({ year }: { year: string }) {
  const w = workforceSummary(year);
  const t = turnover(year);
  const runs = payrollTrend(6);
  const last = runs.at(-1), prev = runs.at(-2);
  const change = last && prev ? ((last.net - prev.net) / prev.net) * 100 : 0;
  const vac = openVacancyStats();
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Active staff" value={w.active} icon={<Users className="size-4" />} sub={`${w.hires} joined and ${w.exits} left in ${year}`} />
        <StatTile label={last ? `Net payroll · ${formatPeriod(last.period)}` : "Net payroll"} value={last ? formatKES(last.net, { decimals: false }) : "—"} tone="sky" icon={<Banknote className="size-4" />} sub={prev ? (Math.abs(change) < 0.05 ? `Same as ${formatPeriod(prev.period)}` : `${change > 0 ? "▲" : "▼"} ${Math.abs(change).toFixed(1)}% on ${formatPeriod(prev.period)}`) : undefined} />
        <StatTile label="Open vacancies" value={vac.vacancies} tone="plum" icon={<Briefcase className="size-4" />} sub={`${vac.applicants} applicants in the pipeline`} />
        <StatTile label={`Turnover ${year}`} value={`${t.rate.toFixed(1)}%`} tone="amber" icon={<TrendingDown className="size-4" />} sub={`${t.exits} leavers so far`} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Payroll, last 6 months" description="Gross pay split into take-home pay and statutory deductions" action={<ButtonLink href="/payroll" variant="ghost" size="sm">Payroll →</ButtonLink>} />
          <CardBody>
            <BarChart ariaLabel="Monthly payroll split" format="kes" stacked xKey="month"
              data={runs.map((r) => ({ month: formatPeriodShort(r.period), Net: Math.round(r.net / 100), PAYE: Math.round(r.paye / 100), NSSF: Math.round(r.nssf / 100), SHIF: Math.round(r.shif / 100), "Housing Levy": Math.round(r.ahl / 100) }))}
              series={[{ key: "Net", label: "Net pay", color: CHART_COLORS.teal }, { key: "PAYE", label: "PAYE", color: CHART_COLORS.amber }, { key: "NSSF", label: "NSSF", color: CHART_COLORS.sky }, { key: "SHIF", label: "SHIF", color: CHART_COLORS.plum }, { key: "Housing Levy", label: "Housing Levy", color: CHART_COLORS.brick }]} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Staff by branch" action={<ButtonLink href="/reports" variant="ghost" size="sm">Reports →</ButtonLink>} />
          <CardBody>
            <BarChart ariaLabel="Active staff by branch" horizontal xKey="branch" data={headcountByBranch().map((b) => ({ branch: b.branch, Staff: b.total }))} series={[{ key: "Staff", label: "Staff", color: CHART_COLORS.teal }]} />
          </CardBody>
        </Card>
      </div>
    </>
  );
}
