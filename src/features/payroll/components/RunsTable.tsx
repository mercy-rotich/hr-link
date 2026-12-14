import Link from "next/link";
import { Badge, Table, TableWrap, Td, Th, Tr } from "@/shared/ui";
import { formatKES } from "@/shared/lib/money";
import { formatDate, formatPeriod } from "@/shared/lib/dates";
import type { RunTotals } from "../types";

export function RunsTable({ runs }: { runs: RunTotals[] }) {
  return (
    <TableWrap>
      <Table>
        <thead><tr><Th sticky>Month</Th><Th>Status</Th><Th numeric>Staff paid</Th><Th numeric>Gross pay</Th><Th numeric>Statutory deductions</Th><Th numeric>Net pay</Th><Th>Finalised</Th></tr></thead>
        <tbody>
          {runs.map((r) => (
            <Tr key={r.id}>
              <Td sticky><Link href={`/payroll/${r.period}`} className="font-semibold text-teal-700 underline-offset-2 hover:underline">{formatPeriod(r.period)}</Link></Td>
              <Td><Badge tone={r.status === "Finalised" ? "success" : "warning"}>{r.status}</Badge></Td>
              <Td numeric>{r.headcount}</Td>
              <Td numeric>{formatKES(r.gross)}</Td>
              <Td numeric>{formatKES(r.paye + r.nssf + r.shif + r.ahl)}</Td>
              <Td numeric className="font-semibold">{formatKES(r.net)}</Td>
              <Td className="whitespace-nowrap">{r.finalised_at ? formatDate(r.finalised_at) : "Not yet"}</Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </TableWrap>
  );
}
