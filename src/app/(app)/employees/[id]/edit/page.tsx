import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireCapability } from "@/core/auth";
import { branches, departments } from "@/core/org";
import { EmployeeForm, getEmployee, jobTitles, managerOptions } from "@/features/employees";
import { PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: "Edit employee" };

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  await requireCapability("employees.manage");
  const e = getEmployee(Number((await params).id));
  if (!e) notFound();
  const initial = Object.fromEntries(
    Object.entries({ ...e, basic_salary: e.basic_salary_cents / 100, house_allowance: e.house_allowance_cents / 100 }).map(([k, v]) => [k, v === null ? "" : String(v)]),
  );
  return (
    <>
      <PageHeader eyebrow={`Employees · ${e.staff_no}`} title={`Edit ${e.first_name} ${e.last_name}`} />
      <EmployeeForm employeeId={e.id} initial={initial} branches={branches()} departments={departments()} managers={managerOptions()} jobTitles={jobTitles()} />
    </>
  );
}
