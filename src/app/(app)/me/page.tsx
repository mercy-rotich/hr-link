import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, GraduationCap, Wallet } from "lucide-react";
import { requireUser } from "@/core/auth";
import { directReports, EmployeeProfile, getEmployee } from "@/features/employees";
import { balances, LeaveBalances } from "@/features/leave";
import { employeePayslips } from "@/features/payroll";
import { ContactForm } from "@/features/self-service";
import { myTrainings } from "@/features/training";
import { Badge, ButtonLink, Card, CardBody, CardHeader, EmptyState, PageHeader } from "@/shared/ui";
import { formatDate, formatPeriod } from "@/shared/lib/dates";
import { formatKES } from "@/shared/lib/money";

export const metadata: Metadata = { title: "My HR" };

export default async function MyHrPage() {
  const user = await requireUser();
  const me = getEmployee(user.employeeId)!;
  const slips = employeePayslips(user.employeeId);
  const trainings = myTrainings(user.employeeId);
  return (
    <>
      <PageHeader eyebrow="Self-service" title="My HR" description="Your payslips, leave, training and personal details in one place." actions={<ButtonLink href="/leave">Apply for leave</ButtonLink>} />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader title="Payslips" description="Finalised months only" />
          {slips.length ? (
            <ul className="max-h-80 divide-y divide-line overflow-y-auto">
              {slips.map((s) => (
                <li key={s.id}>
                  <Link href={`/payslips/${s.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-teal-50">
                    <Wallet className="size-4 text-teal-700" aria-hidden />
                    <span className="flex-1 text-sm font-semibold">{formatPeriod(s.period)}</span>
                    <span className="text-sm tabular">{formatKES(s.net, { decimals: false })}</span>
                    <ChevronRight className="size-4 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No payslips yet" body="Your payslip appears here once HR finalises the month's payroll." />}
        </Card>
        <Card>
          <CardHeader title="Leave balance" action={<ButtonLink href="/leave" variant="ghost" size="sm">History →</ButtonLink>} />
          <CardBody><LeaveBalances balances={balances(user.employeeId)} compact /></CardBody>
        </Card>
        <Card>
          <CardHeader title="My training" action={<ButtonLink href="/training" variant="ghost" size="sm">Browse →</ButtonLink>} />
          {trainings.length ? (
            <ul className="divide-y divide-line">
              {trainings.map((t) => (
                <li key={t.id}>
                  <Link href={`/training/${t.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-teal-50">
                    <GraduationCap className="size-4 shrink-0 text-teal-700" aria-hidden />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{t.title}</span><span className="block text-xs text-muted">{formatDate(t.start_date)}</span></span>
                    {t.attended === null ? <Badge tone="info">Booked</Badge> : t.attended ? <Badge tone="success">Attended</Badge> : <Badge tone="danger">Missed</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No training yet" body="Browse upcoming courses and enrol yourself." />}
        </Card>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <EmployeeProfile e={me} showSensitive reports={directReports(me.id)} />
        <Card className="self-start">
          <CardHeader title="Update my details" as="h2" />
          <CardBody><ContactForm initial={{ phone: me.phone, next_of_kin_name: me.next_of_kin_name ?? "", next_of_kin_phone: me.next_of_kin_phone ?? "" }} /></CardBody>
        </Card>
      </div>
    </>
  );
}
