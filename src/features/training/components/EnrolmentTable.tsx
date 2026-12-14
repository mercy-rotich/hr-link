import { Check, X } from "lucide-react";
import { Badge, EmptyState, SubmitButton, Table, TableWrap, Td, Th, Tr } from "@/shared/ui";
import { markAttendance } from "../actions";
import type { Enrolment } from "../types";

export function EnrolmentTable({ rows, canMark }: { rows: Enrolment[]; canMark: boolean }) {
  if (!rows.length) return <EmptyState title="No one enrolled yet" />;
  return (
    <TableWrap className="max-h-[32rem] overflow-y-auto">
      <Table className="min-w-[560px]">
        <thead className="sticky top-0 z-20"><tr><Th sticky>Employee</Th><Th>Branch</Th><Th>Attendance</Th>{canMark && <Th><span className="sr-only">Mark</span></Th>}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <Tr key={r.id}>
              <Td sticky><span className="font-semibold">{r.name}</span><span className="block font-mono text-xs text-muted">{r.staff_no} · {r.job_title}</span></Td>
              <Td>{r.branch}</Td>
              <Td>{r.attended === null ? <Badge>Not marked</Badge> : r.attended ? <Badge tone="success">Attended</Badge> : <Badge tone="danger">Absent</Badge>}</Td>
              {canMark && (
                <Td className="text-right">
                  <span className="inline-flex gap-1">
                    <form action={markAttendance.bind(null, r.id, true)}><SubmitButton size="sm" variant={r.attended === 1 ? "success" : "secondary"} aria-label={`Mark ${r.name} attended`}><Check className="size-4" aria-hidden /></SubmitButton></form>
                    <form action={markAttendance.bind(null, r.id, false)}><SubmitButton size="sm" variant={r.attended === 0 ? "danger" : "secondary"} aria-label={`Mark ${r.name} absent`}><X className="size-4" aria-hidden /></SubmitButton></form>
                  </span>
                </Td>
              )}
            </Tr>
          ))}
        </tbody>
      </Table>
    </TableWrap>
  );
}
