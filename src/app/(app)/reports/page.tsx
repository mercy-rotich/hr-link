import type { Metadata } from "next";
import { Download } from "lucide-react";
import { requireCapability } from "@/core/auth";
import { headcountByBranch, headcountByDepartment, latestFinalisedPeriod, leaveUtilisation, payrollByBranch, trainingSummary, turnover } from "@/features/reports";
import { payrollTrend } from "@/features/payroll";
import { BarChart, CHART_COLORS } from "@/shared/charts";
import { ButtonLink, Card, CardBody, CardHeader, PageHeader, StatTile, Table, TableWrap, Td, Th, Tr } from "@/shared/ui";
import { formatDate, formatPeriod, formatPeriodShort, todayISO } from "@/shared/lib/dates";
import { formatKES } from "@/shared/lib/money";

export const metadata: Metadata = { title: "Reports" };

function Export({ report }: { report: string }) {
  return <ButtonLink href={`/reports/export?report=${report}`} variant="ghost" size="sm" prefetch={false}><Download className="size-4" aria-hidden /> CSV</ButtonLink>;
}

export default async function ReportsPage() {
  await requireCapability("reports.view");
  const year = todayISO().slice(0, 4);
  const branches = headcountByBranch();
  const t = turnover(year);
  const period = latestFinalisedPeriod();
  const payroll = period ? payrollByBranch(period) : [];
  const leave = leaveUtilisation(year);
  const trainings = trainingSummary(year);
  const trend = payrollTrend(6);
  const total = branches.reduce((n, b) => n + b.total, 0);
  const female = branches.reduce((n, b) => n + b.female, 0);
  const trainingCost = trainings.reduce((n, x) => n + x.cost, 0);

  return (
    <>
      <PageHeader eyebrow="Insight" title="Reports" description={`Workforce, payroll, leave and training figures for ${year}. Every table can be downloaded as CSV for Excel.`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Active staff" value={total} sub={`${Math.round((female / Math.max(1, total)) * 100)}% women · ${t.hires} joined in ${year}`} />
        <StatTile label={`Staff turnover ${year}`} value={`${t.rate.toFixed(1)}%`} tone="amber" sub={`${t.exits} leavers ÷ average headcount ${Math.round((t.startHeadcount + t.endHeadcount) / 2)}`} />
        <StatTile label="Leave days taken" value={leave.reduce((n, l) => n + l.days, 0)} tone="sky" sub={`${leave.reduce((n, l) => n + l.requests, 0)} approved requests`} />
        <StatTile label={`Training spend ${year}`} value={formatKES(trainingCost, { decimals: false })} tone="plum" sub={`${trainings.reduce((n, x) => n + x.attended, 0)} attendances`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Headcount by branch" action={<Export report="headcount" />} />
          <CardBody>
            <BarChart ariaLabel="Active staff by branch, split by gender" data={branches.map((b) => ({ branch: b.branch, Women: b.female, Men: b.male }))} xKey="branch" horizontal stacked
              series={[{ key: "Women", label: "Women", color: CHART_COLORS.teal }, { key: "Men", label: "Men", color: CHART_COLORS.amber }]} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Monthly payroll cost" description="Gross pay split into net pay and deductions (KES)" />
          <CardBody>
            <BarChart ariaLabel="Payroll per month" format="kes" stacked xKey="month"
              data={trend.map((r) => ({ month: formatPeriodShort(r.period), Net: Math.round(r.net / 100), PAYE: Math.round(r.paye / 100), NSSF: Math.round(r.nssf / 100), SHIF: Math.round(r.shif / 100), "Housing Levy": Math.round(r.ahl / 100) }))}
              series={[{ key: "Net", label: "Net pay", color: CHART_COLORS.teal }, { key: "PAYE", label: "PAYE", color: CHART_COLORS.amber }, { key: "NSSF", label: "NSSF", color: CHART_COLORS.sky }, { key: "SHIF", label: "SHIF", color: CHART_COLORS.plum }, { key: "Housing Levy", label: "Housing Levy", color: CHART_COLORS.brick }]} />
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title={`Payroll by branch${period ? `: ${formatPeriod(period)}` : ""}`} description="Includes employer NSSF and Housing Levy in total cost." action={<Export report="payroll" />} />
        <TableWrap>
          <Table className="min-w-[880px]">
            <thead><tr><Th sticky>Branch</Th><Th numeric>Staff</Th><Th numeric>Gross</Th><Th numeric>PAYE</Th><Th numeric>NSSF</Th><Th numeric>SHIF</Th><Th numeric>Housing Levy</Th><Th numeric>Total cost</Th></tr></thead>
            <tbody>
              {payroll.map((r) => (
                <Tr key={r.branch}><Td sticky className="font-semibold">{r.branch}</Td><Td numeric>{r.staff}</Td><Td numeric>{formatKES(r.gross, { symbol: false })}</Td><Td numeric>{formatKES(r.paye, { symbol: false })}</Td><Td numeric>{formatKES(r.nssf, { symbol: false })}</Td><Td numeric>{formatKES(r.shif, { symbol: false })}</Td><Td numeric>{formatKES(r.ahl, { symbol: false })}</Td><Td numeric className="font-semibold">{formatKES(r.cost, { symbol: false })}</Td></Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title={`Leave taken in ${year}`} action={<Export report="leave" />} />
          <CardBody>
            <BarChart ariaLabel="Leave days taken by type" xKey="type" data={leave.map((l) => ({ type: l.type, Days: l.days }))} series={[{ key: "Days", label: "Days", color: CHART_COLORS.sky }]} height={240} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={`Leavers in ${year}`} description={t.byReason.map((r) => `${r.reason} ${r.n}`).join(" · ")} action={<Export report="turnover" />} />
          <TableWrap className="max-h-72 overflow-y-auto">
            <Table className="min-w-[520px]">
              <thead className="sticky top-0 z-20"><tr><Th sticky>Name</Th><Th>Branch</Th><Th>Left</Th><Th>Reason</Th></tr></thead>
              <tbody>{t.leavers.map((l) => <Tr key={l.staff_no}><Td sticky><span className="font-semibold">{l.name}</span><span className="block text-xs text-muted">{l.job_title}</span></Td><Td>{l.branch}</Td><Td className="whitespace-nowrap">{formatDate(l.exit_date)}</Td><Td>{l.exit_reason}</Td></Tr>)}</tbody>
            </Table>
          </TableWrap>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Staff by department" />
          <CardBody>
            <BarChart ariaLabel="Active staff by department" horizontal xKey="department" data={headcountByDepartment().map((d) => ({ department: d.department, Staff: d.total }))} series={[{ key: "Staff", label: "Staff", color: CHART_COLORS.teal }]} height={300} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={`Training in ${year}`} />
          <TableWrap>
            <Table className="min-w-[520px]">
              <thead><tr><Th sticky>Programme</Th><Th numeric>Enrolled</Th><Th numeric>Attended</Th><Th numeric>Cost</Th></tr></thead>
              <tbody>{trainings.map((x) => <Tr key={x.title}><Td sticky><span className="font-semibold">{x.title}</span><span className="block text-xs text-muted">{formatDate(x.start_date)}</span></Td><Td numeric>{x.enrolled}</Td><Td numeric>{x.attended}</Td><Td numeric>{formatKES(x.cost, { decimals: false })}</Td></Tr>)}</tbody>
            </Table>
          </TableWrap>
        </Card>
      </div>
    </>
  );
}
