import { CalendarDays } from "lucide-react";
import { Badge, ConfirmAction, EmptyState, Table, TableWrap, Td, Th, Tr } from "@/shared/ui";
import { formatDate, todayISO } from "@/shared/lib/dates";
import { cancelLeave } from "../actions";
import type { LeaveRequest } from "../types";
import { LEAVE_TONE } from "./statusTone";

export function MyLeaveTable({ rows }: { rows: LeaveRequest[] }) {
  if (!rows.length) return <EmptyState icon={<CalendarDays className="size-5" />} title="No leave requests yet" body="When you apply for leave, your requests and their status appear here." />;
  const today = todayISO();
  return (
    <TableWrap>
      <Table>
        <thead><tr><Th sticky>Dates</Th><Th>Type</Th><Th numeric>Days</Th><Th>Status</Th><Th>Decision</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <Tr key={r.id}>
              <Td sticky className="whitespace-nowrap font-semibold">{formatDate(r.start_date)} – {formatDate(r.end_date)}</Td>
              <Td>{r.type}</Td>
              <Td numeric>{r.days}</Td>
              <Td><Badge tone={LEAVE_TONE[r.status]}>{r.status}</Badge></Td>
              <Td className="max-w-64 text-xs text-muted">{r.decided_by_name ? <>By {r.decided_by_name}{r.decision_comment ? <>: “{r.decision_comment}”</> : null}</> : "—"}</Td>
              <Td className="text-right">
                {(r.status === "Pending" || (r.status === "Approved" && r.start_date > today)) && (
                  <ConfirmAction action={cancelLeave.bind(null, r.id)} variant="danger" label="Cancel" question="Cancel this leave?" confirmLabel="Yes, cancel" />
                )}
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </TableWrap>
  );
}
