import { Search } from "lucide-react";
import { Button, Input, Select } from "@/shared/ui";
import type { Lookup } from "@/core/org";
import type { EmployeeFilters as Filters } from "../types";

/** A plain GET form: filters live in the URL, so they survive refresh and can be shared. */
export function EmployeeFilters({ filters, branches, departments }: { filters: Filters; branches: Lookup[]; departments: Lookup[] }) {
  return (
    <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto_auto]" role="search" aria-label="Filter employees">
      <label className="relative">
        <span className="sr-only">Search by name, staff number, job or ID number</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <Input name="q" defaultValue={filters.q} placeholder="Search name, staff no., job or ID…" className="pl-9" />
      </label>
      <label>
        <span className="sr-only">Branch</span>
        <Select name="branch" defaultValue={filters.branch ?? ""}>
          <option value="">All branches</option>
          {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
      </label>
      <label>
        <span className="sr-only">Department</span>
        <Select name="dept" defaultValue={filters.dept ?? ""}>
          <option value="">All departments</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
      </label>
      <label>
        <span className="sr-only">Status</span>
        <Select name="status" defaultValue={filters.status ?? "Active"}>
          <option value="Active">Active staff</option>
          <option value="Exited">Former staff</option>
          <option value="All">Everyone</option>
        </Select>
      </label>
      <Button type="submit" variant="secondary">Apply filters</Button>
    </form>
  );
}
