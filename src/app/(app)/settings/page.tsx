import type { Metadata } from "next";
import { requireCapability } from "@/core/auth";
import { calculatePayslip, getRates } from "@/core/payroll";
import { auditLog, RatesForm } from "@/features/settings";
import { DeductionBar } from "@/features/payroll";
import { Card, CardBody, CardHeader, PageHeader, Table, TableWrap, Td, Th, Tr } from "@/shared/ui";
import { formatDateTime } from "@/shared/lib/dates";
import { formatKES } from "@/shared/lib/money";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireCapability("settings.manage");
  const rates = getRates();
  const example = calculatePayslip(4_350_000, 650_000, rates);
  return (
    <>
      <PageHeader eyebrow="Admin" title="Settings" description="Statutory rates used by payroll, and a record of who did what in HR-Link." />
      <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
        <RatesForm rates={rates} />
        <Card className="self-start xl:sticky xl:top-6">
          <CardHeader title="Worked example" description="A KES 50,000 gross salary under the saved rates." as="h2" />
          <CardBody className="flex flex-col gap-4">
            <dl className="grid grid-cols-2 gap-y-1.5 text-sm">
              {[["Gross pay", example.gross], ["NSSF", example.nssf], ["SHIF", example.shif], ["Housing Levy", example.ahl], ["Taxable pay", example.taxable], ["PAYE (after relief)", example.paye]].map(([l, n]) => (
                <div key={l as string} className="contents"><dt className="text-muted">{l}</dt><dd className="text-right tabular">{formatKES(n as number)}</dd></div>
              ))}
              <dt className="border-t border-line pt-2 font-bold">Net pay</dt><dd className="border-t border-line pt-2 text-right font-bold tabular">{formatKES(example.net)}</dd>
            </dl>
            <DeductionBar figures={example} />
          </CardBody>
        </Card>
      </div>
      <Card>
        <CardHeader title="Audit log" description="The latest 40 actions. Required for accountability under the Data Protection Act, 2019." />
        <TableWrap className="max-h-[28rem] overflow-y-auto">
          <Table>
            <thead className="sticky top-0 z-20"><tr><Th sticky>When</Th><Th>Who</Th><Th>Action</Th><Th>Detail</Th></tr></thead>
            <tbody>
              {auditLog().map((a) => (
                <Tr key={a.id}><Td sticky className="whitespace-nowrap">{formatDateTime(a.created_at)}</Td><Td>{a.actor ?? "System"}</Td><Td><span className="font-mono text-xs">{a.action}</span></Td><Td className="text-muted">{a.detail}</Td></Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </Card>
    </>
  );
}
