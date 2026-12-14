import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { can, requireCapability } from "@/core/auth";
import { visibleEmployeeIds } from "@/core/org";
import { directReports, EmployeeProfile, ExitEmployeeForm, getEmployee } from "@/features/employees";
import { ButtonLink, Notice, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: "Employee" };

const NOTICES: Record<string, string> = { created: "Employee added. They are now included in payroll and the open appraisal cycle.", updated: "Changes saved.", exited: "Exit recorded. They won't appear in future payroll runs." };

export default async function EmployeePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ notice?: string }> }) {
  const user = await requireCapability("employees.view");
  const id = Number((await params).id);
  const visible = visibleEmployeeIds(user);
  // 404 for "not found" and "not in your team" alike, so the page doesn't reveal who exists.
  if (visible && !visible.includes(id)) notFound();
  const e = getEmployee(id);
  if (!e) notFound();
  const { notice } = await searchParams;
  const manage = can(user.role, "employees.manage");
  return (
    <>
      <PageHeader
        eyebrow="Employee profile"
        title={`${e.first_name} ${e.last_name}`}
        actions={manage && (
          <>
            <ButtonLink href={`/employees/${e.id}/edit`} variant="secondary"><Pencil className="size-4" aria-hidden /> Edit</ButtonLink>
            {e.status === "Active" && <ExitEmployeeForm employeeId={e.id} name={e.first_name} />}
          </>
        )}
      />
      {notice && NOTICES[notice] && <Notice tone="success">{NOTICES[notice]}</Notice>}
      <EmployeeProfile e={e} showSensitive={manage} reports={directReports(e.id)} />
    </>
  );
}
