import Link from "next/link";
import { Badge, EmptyState, Table, TableWrap, Td, Th, Tr, type BadgeTone } from "@/shared/ui";
import { RATINGS, type Appraisal } from "../types";

export const APPRAISAL_TONE: Record<string, BadgeTone> = { "Not started": "neutral", "Self-assessed": "warning", Completed: "success" };

export function AppraisalTable({ rows }: { rows: Appraisal[] }) {
  if (!rows.length) return <EmptyState title="No appraisals match" body="Try another status filter." />;
  return (
    <TableWrap className="max-h-[36rem] overflow-y-auto">
      <Table>
        <thead className="sticky top-0 z-20"><tr><Th sticky>Employee</Th><Th>Branch</Th><Th>Status</Th><Th numeric>Self</Th><Th numeric>Manager</Th><Th>Reviewed by</Th></tr></thead>
        <tbody>
          {rows.map((a) => (
            <Tr key={a.id}>
              <Td sticky><Link href={`/performance/${a.id}`} className="font-semibold hover:text-teal-700 hover:underline">{a.name}</Link><span className="block text-xs text-muted">{a.job_title}</span></Td>
              <Td>{a.branch}</Td>
              <Td><Badge tone={APPRAISAL_TONE[a.status]}>{a.status === "Self-assessed" ? "Awaiting review" : a.status}</Badge></Td>
              <Td numeric>{a.self_score ?? "—"}</Td>
              <Td numeric title={a.manager_score ? RATINGS[a.manager_score - 1].label : undefined}>{a.manager_score ? <span className="font-semibold">{a.manager_score}</span> : "—"}</Td>
              <Td className="text-muted">{a.status === "Completed" ? a.reviewer_name ?? "—" : "—"}</Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </TableWrap>
  );
}
