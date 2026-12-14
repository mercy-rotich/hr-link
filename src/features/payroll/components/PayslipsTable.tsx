import Link from "next/link";
import { Search } from "lucide-react";
import { Button, EmptyState, Input, Table, TableWrap, Td, Th, Tr } from "@/shared/ui";
import { formatKES } from "@/shared/lib/money";
import type { PayslipRow } from "../types";

export function PayslipsTable({ rows, q }: { rows: PayslipRow[]; q?: string }) {
  return (
    <>
      <form method="get" role="search" className="flex gap-2 border-b border-line p-4">
        <label className="relative flex-1">
          <span className="sr-only">Search payslips by name or staff number</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Search by name or staff no…" className="pl-9" />
        </label>
        <Button type="submit" variant="secondary">Search</Button>
      </form>
      {rows.length === 0 ? (
        <EmptyState title="No payslips match" body="Check the spelling or staff number." />
      ) : (
        <TableWrap className="max-h-[36rem] overflow-y-auto">
          <Table className="min-w-[900px]">
            <thead className="sticky top-0 z-20"><tr><Th sticky>Employee</Th><Th numeric>Gross</Th><Th numeric>NSSF</Th><Th numeric>SHIF</Th><Th numeric>Housing Levy</Th><Th numeric>PAYE</Th><Th numeric>Net pay</Th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <Tr key={p.id}>
                  <Td sticky>
                    <Link href={`/payslips/${p.id}`} className="font-semibold text-ink hover:text-teal-700 hover:underline">{p.name}</Link>
                    <span className="block font-mono text-xs text-muted">{p.staff_no} · {p.branch}</span>
                  </Td>
                  <Td numeric>{formatKES(p.gross, { symbol: false })}</Td>
                  <Td numeric>{formatKES(p.nssf, { symbol: false })}</Td>
                  <Td numeric>{formatKES(p.shif, { symbol: false })}</Td>
                  <Td numeric>{formatKES(p.ahl, { symbol: false })}</Td>
                  <Td numeric>{formatKES(p.paye, { symbol: false })}</Td>
                  <Td numeric className="font-semibold">{formatKES(p.net, { symbol: false })}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}
    </>
  );
}
