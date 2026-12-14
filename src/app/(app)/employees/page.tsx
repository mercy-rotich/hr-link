import type { Metadata } from "next";
import { UserPlus } from "lucide-react";
import { can, requireCapability } from "@/core/auth";
import { branches, departments, visibleEmployeeIds } from "@/core/org";
import { EmployeeFilters, EmployeeTable, listEmployees, type EmployeeFilterValues } from "@/features/employees";
import { ButtonLink, Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: "Employees" };

export default async function EmployeesPage({ searchParams }: { searchParams: Promise<EmployeeFilterValues> }) {
  const user = await requireCapability("employees.view");
  const filters = await searchParams;
  const result = listEmployees(filters, visibleEmployeeIds(user));
  const query = new URLSearchParams(Object.entries(filters).filter(([k, v]) => k !== "page" && v) as [string, string][]).toString();
  return (
    <>
      <PageHeader
        eyebrow="People"
        title={user.role === "hr" ? "Employees" : "My team"}
        description={user.role === "hr" ? "Every member of staff across the six branches." : "Everyone who reports to you, directly or through a supervisor."}
        actions={can(user.role, "employees.manage") && <ButtonLink href="/employees/new"><UserPlus className="size-4" aria-hidden /> Add employee</ButtonLink>}
      />
      <EmployeeFilters filters={filters} branches={branches()} departments={departments()} />
      <Card><EmployeeTable {...result} query={query} /></Card>
    </>
  );
}
