import Link from "next/link";
import { Avatar, Badge, Card, CardBody, CardHeader, DescriptionList } from "@/shared/ui";
import { formatDate, todayISO, yearsBetween } from "@/shared/lib/dates";
import { formatKES } from "@/shared/lib/money";
import type { Employee } from "../types";

/** Profile header + sections. Sensitive data (pay, IDs, bank) only when showSensitive (HR or the person themself). */
export function EmployeeProfile({ e, showSensitive, reports }: { e: Employee; showSensitive: boolean; reports: { id: number; name: string; job_title: string }[] }) {
  const name = `${e.first_name} ${e.last_name}`;
  const service = yearsBetween(e.hire_date, e.exit_date ?? todayISO());
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="flex flex-col gap-6">
        <Card>
          <CardBody className="flex flex-wrap items-center gap-4">
            <Avatar name={name} className="size-16 text-lg" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-2xl font-semibold text-ink">{name}</p>
              <p className="text-sm text-muted">{e.job_title} · {e.department} · {e.branch}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge tone={e.status === "Active" ? "success" : "neutral"}>{e.status}</Badge>
                <Badge tone={e.employment_type === "Permanent" ? "accent" : "warning"}>{e.employment_type}</Badge>
                <span className="font-mono text-xs leading-5 text-muted">{e.staff_no}</span>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Job" />
          <CardBody>
            <DescriptionList items={[
              { label: "Job title", value: e.job_title },
              { label: "Department", value: e.department },
              { label: "Branch", value: e.branch },
              { label: "Reports to", value: e.manager_name ?? "—" },
              { label: "Start date", value: `${formatDate(e.hire_date)} (${service} yr${service === 1 ? "" : "s"} of service)` },
              ...(e.exit_date ? [{ label: "Exit", value: `${formatDate(e.exit_date)} · ${e.exit_reason}` }] : []),
            ]} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Contact" />
          <CardBody>
            <DescriptionList items={[
              { label: "Mobile", value: <a className="text-teal-700 underline-offset-2 hover:underline" href={`tel:${e.phone.replace(/\s/g, "")}`}>{e.phone}</a> },
              { label: "Email", value: <a className="text-teal-700 underline-offset-2 hover:underline" href={`mailto:${e.email}`}>{e.email}</a> },
              ...(showSensitive ? [
                { label: "Next of kin", value: e.next_of_kin_name ?? "—" },
                { label: "Next of kin phone", value: e.next_of_kin_phone ?? "—" },
              ] : []),
            ]} />
          </CardBody>
        </Card>

        {showSensitive && (
          <Card>
            <CardHeader title="Pay and statutory details" description="Visible to HR and the employee only (Data Protection Act, 2019)." />
            <CardBody>
              <DescriptionList items={[
                { label: "Basic salary", value: <span className="tabular">{formatKES(e.basic_salary_cents)}</span> },
                { label: "House allowance", value: <span className="tabular">{formatKES(e.house_allowance_cents)}</span> },
                { label: "Gender", value: e.gender },
                { label: "Date of birth", value: formatDate(e.date_of_birth) },
                { label: "National ID", value: <span className="font-mono">{e.national_id}</span> },
                { label: "KRA PIN", value: <span className="font-mono">{e.kra_pin}</span> },
                { label: "NSSF number", value: <span className="font-mono">{e.nssf_no}</span> },
                { label: "SHIF number", value: <span className="font-mono">{e.shif_no}</span> },
                { label: "Bank", value: e.bank_name },
                { label: "Account number", value: <span className="font-mono">{e.bank_account}</span> },
              ]} />
            </CardBody>
          </Card>
        )}
      </div>

      <Card className="self-start">
        <CardHeader title="Direct reports" as="h3" description={reports.length ? `${reports.length} people` : undefined} />
        {reports.length ? (
          <ul className="max-h-96 divide-y divide-line overflow-y-auto">
            {reports.map((r) => (
              <li key={r.id}>
                <Link href={`/employees/${r.id}`} className="flex items-center gap-3 px-5 py-2.5 hover:bg-teal-50">
                  <Avatar name={r.name} className="size-8" />
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{r.name}</span><span className="block truncate text-xs text-muted">{r.job_title}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="px-5 py-4 text-sm text-muted">No one reports to {e.first_name}.</p>}
      </Card>
    </div>
  );
}
