import Link from "next/link";
import { Badge, Button, EmptyState, Select, Table, TableWrap, Td, Th, Tr } from "@/shared/ui";
import { formatDate } from "@/shared/lib/dates";
import type { Lookup } from "@/core/org";
import type { LeaveRequest, LeaveType } from "../types";
import { LEAVE_TONE } from "./statusTone";

type Filters = { status?: string; branch?: string; type?: string };

export function AllLeaveTable({ rows, filters, branches, types }: { rows: LeaveRequest[]; filters: Filters; branches: Lookup[]; types: LeaveType[] }) {
  return (
    <>
      <form method="get" className="flex flex-wrap gap-2 border-b border-line p-4" aria-label="Filter leave requests">
        <input type="hidden" name="tab" value="all" />
        <label><span className="sr-only">Status</span>
          <Select name="status" defaultValue={filters.status ?? ""} className="w-40"><option value="">Any status</option>{["Pending", "Approved", "Rejected", "Cancelled"].map((s) => <option key={s}>{s}</option>)}</Select>
        </label>
        <label><span className="sr-only">Type</span>
          <Select name="type" defaultValue={filters.type ?? ""} className="w-40"><option value="">Any type</option>{types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
        </label>
        <label><span className="sr-only">Branch</span>
          <Select name="branch" defaultValue={filters.branch ?? ""} className="w-44"><option value="">All branches</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select>
        </label>
        <Button type="submit" variant="secondary">Apply</Button>
      </form>
      {!rows.length ? <EmptyState title="No requests match these filters" /> : (
        <TableWrap className="max-h-[36rem] overflow-y-auto">
          <Table>
            <thead className="sticky top-0 z-20"><tr><Th sticky>Employee</Th><Th>Type</Th><Th>Dates</Th><Th numeric>Days</Th><Th>Status</Th><Th>Decided by</Th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <Tr key={r.id}>
                  <Td sticky><Link href={`/employees/${r.employee_id}`} className="font-semibold hover:text-teal-700 hover:underline">{r.name}</Link><span className="block text-xs text-muted">{r.branch}</span></Td>
                  <Td>{r.type}</Td>
                  <Td className="whitespace-nowrap">{formatDate(r.start_date)} – {formatDate(r.end_date)}</Td>
                  <Td numeric>{r.days}</Td>
                  <Td><Badge tone={LEAVE_TONE[r.status]}>{r.status}</Badge></Td>
                  <Td className="text-muted">{r.decided_by_name ?? "—"}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}
    </>
  );
}
