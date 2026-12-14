import type { Metadata } from "next";
import { requireCapability } from "@/core/auth";
import { branches, departments } from "@/core/org";
import { EmployeeForm, jobTitles, managerOptions } from "@/features/employees";
import { PageHeader } from "@/shared/ui";
import { todayISO } from "@/shared/lib/dates";

export const metadata: Metadata = { title: "Add employee" };

type Prefill = { first_name?: string; last_name?: string; job_title?: string; branch_id?: string; department_id?: string; phone?: string; email?: string; applicant?: string };

export default async function NewEmployeePage({ searchParams }: { searchParams: Promise<Prefill> }) {
  await requireCapability("employees.manage");
  const { applicant, ...prefill } = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Employees" title="Add employee" description={applicant ? "Details carried over from the recruitment pipeline. Complete the rest to create their record." : "Create a staff record. A staff number is given automatically."} />
      <EmployeeForm
        employeeId={null}
        initial={{ employment_type: "Permanent", hire_date: todayISO(), ...prefill }}
        branches={branches()}
        departments={departments()}
        managers={managerOptions()}
        jobTitles={jobTitles()}
        applicantId={applicant}
      />
    </>
  );
}
