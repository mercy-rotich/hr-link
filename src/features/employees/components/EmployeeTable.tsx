import Link from "next/link";
import { Users } from "lucide-react";
import { Avatar, Badge, ButtonLink, EmptyState, Table, TableWrap, Td, Th, Tr } from "@/shared/ui";
import { formatDate } from "@/shared/lib/dates";
import type { EmployeeListItem } from "../types";

type Props = { rows: EmployeeListItem[]; total: number; page: number; pages: number; query: string };

export function EmployeeTable({ rows, total, page, pages, query }: Props) {
  if (!rows.length)
    return <EmptyState icon={<Users className="size-5" />} title="No employees match these filters" body="Try a different name or staff number, or clear the filters." action={<ButtonLink href="/employees" variant="secondary">Clear filters</ButtonLink>} />;
  const pageHref = (p: number) => `/employees?${new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(query)), page: String(p) })}`;
  return (
    <>
      <TableWrap>
        <Table>
          <thead>
            <tr><Th sticky>Employee</Th><Th>Job title</Th><Th>Branch</Th><Th>Department</Th><Th>Type</Th><Th>Joined</Th><Th>Status</Th></tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <Tr key={e.id}>
                <Td sticky>
                  <Link href={`/employees/${e.id}`} className="group flex items-center gap-3 font-semibold text-ink">
                    <Avatar name={e.name} />
                    <span className="min-w-0">
                      <span className="block truncate group-hover:text-teal-700 group-hover:underline">{e.name}</span>
                      <span className="block font-mono text-xs font-normal text-muted">{e.staff_no}</span>
                    </span>
                  </Link>
                </Td>
                <Td>{e.job_title}</Td>
                <Td>{e.branch}</Td>
                <Td>{e.department}</Td>
                <Td><Badge tone={e.employment_type === "Permanent" ? "accent" : "warning"}>{e.employment_type}</Badge></Td>
                <Td className="whitespace-nowrap">{formatDate(e.hire_date)}</Td>
                <Td><Badge tone={e.status === "Active" ? "success" : "neutral"}>{e.status}</Badge></Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>
      <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm text-muted">
        <p>Showing <span className="tabular font-semibold text-ink">{(page - 1) * 20 + 1}–{(page - 1) * 20 + rows.length}</span> of <span className="tabular font-semibold text-ink">{total}</span></p>
        <div className="flex gap-2">
          {page > 1 ? <ButtonLink href={pageHref(page - 1)} variant="secondary" size="sm">← Previous</ButtonLink> : null}
          <span className="self-center px-2 tabular">Page {page} of {pages}</span>
          {page < pages ? <ButtonLink href={pageHref(page + 1)} variant="secondary" size="sm">Next →</ButtonLink> : null}
        </div>
      </nav>
    </>
  );
}
