import { Card, CardBody, CardHeader, StatTile } from "@/shared/ui";
import { formatKES } from "@/shared/lib/money";
import { Banknote, Landmark, Receipt, Users } from "lucide-react";
import type { RunTotals } from "../types";
import { DeductionBar } from "./DeductionBar";

export function RunSummary({ run }: { run: RunTotals }) {
  const statutory = run.paye + run.nssf + run.shif + run.ahl;
  const employerCost = run.gross + run.employer_nssf + run.employer_ahl;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Staff paid" value={run.headcount} icon={<Users className="size-4" />} />
        <StatTile label="Gross pay" value={formatKES(run.gross, { decimals: false })} icon={<Banknote className="size-4" />} tone="sky" />
        <StatTile label="Statutory deductions" value={formatKES(statutory, { decimals: false })} sub="PAYE + NSSF + SHIF + Housing Levy" icon={<Landmark className="size-4" />} tone="amber" />
        <StatTile label="Net pay to banks" value={formatKES(run.net, { decimals: false })} icon={<Receipt className="size-4" />} tone="plum" />
      </div>
      <Card>
        <CardHeader title="Where the money goes" description="How the month's gross pay splits between take-home pay and each statutory deduction." />
        <CardBody className="flex flex-col gap-5">
          <DeductionBar figures={run} />
          <div className="grid gap-3 rounded-control bg-sunken p-4 text-sm sm:grid-cols-3">
            <p><span className="block text-xs font-bold uppercase tracking-wide text-muted">Employer NSSF</span><span className="tabular font-semibold">{formatKES(run.employer_nssf)}</span></p>
            <p><span className="block text-xs font-bold uppercase tracking-wide text-muted">Employer Housing Levy</span><span className="tabular font-semibold">{formatKES(run.employer_ahl)}</span></p>
            <p><span className="block text-xs font-bold uppercase tracking-wide text-muted">Total cost to Tumaini</span><span className="tabular font-semibold">{formatKES(employerCost)}</span></p>
          </div>
        </CardBody>
      </Card>
    </>
  );
}
