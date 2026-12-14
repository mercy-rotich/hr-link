"use client";

import { useActionState } from "react";
import { Card, CardBody, CardHeader, Field, Input, Notice, SubmitButton } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import type { StatutoryRates } from "@/core/payroll";
import { updateRates } from "../actions";

const pct = (bp: number) => (bp / 100).toString();
const kes = (c: number) => (c / 100).toString();

export function RatesForm({ rates }: { rates: StatutoryRates }) {
  const [state, action] = useActionState<FormState, FormData>(updateRates, {});
  const v = state.values ?? {}; const e = state.fieldErrors ?? {};
  const input = (name: string, label: string, def: string, suffix: "%" | "KES", hint?: string) => (
    <Field label={`${label} (${suffix})`} name={name} error={e[name]} hint={hint} required>
      {(p) => <Input {...p} inputMode="decimal" defaultValue={v[name] ?? def} className="tabular" />}
    </Field>
  );
  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      {state.error && <Notice tone="danger">{state.error}</Notice>}
      {state.ok && <Notice tone="success">{state.message}</Notice>}
      <Card>
        <CardHeader title="Deductions" description="Change these when the law changes, with no programming needed." />
        <CardBody className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Effective from" name="effectiveFrom" error={e.effectiveFrom} required>{(p) => <Input {...p} type="date" defaultValue={v.effectiveFrom ?? rates.effectiveFrom} />}</Field>
          {input("nssfRate", "NSSF rate", pct(rates.nssfRateBp), "%", "Employee and employer each")}
          {input("nssfLower", "NSSF lower earnings limit", kes(rates.nssfLowerLimitCents), "KES", "Tier I ceiling")}
          {input("nssfUpper", "NSSF upper earnings limit", kes(rates.nssfUpperLimitCents), "KES", "Tier II ceiling")}
          {input("shifRate", "SHIF rate", pct(rates.shifRateBp), "%", "Of gross pay")}
          {input("shifMin", "SHIF minimum", kes(rates.shifMinimumCents), "KES")}
          {input("ahlRate", "Housing Levy rate", pct(rates.ahlRateBp), "%", "Employee and employer each")}
          {input("personalRelief", "Personal relief", kes(rates.personalReliefCents), "KES", "Per month")}
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="PAYE tax bands (monthly)" description="Taxable pay is taxed band by band. The last band has no upper limit." />
        <CardBody className="flex flex-col gap-3">
          {rates.payeBands.map((b, i) => (
            <div key={i} className="grid items-end gap-3 sm:grid-cols-[6rem_1fr_1fr]">
              <p className="pb-2.5 text-sm font-semibold text-muted">Band {i + 1}</p>
              {b.upToCents === null
                ? <p className="pb-2.5 text-sm text-muted">Everything above the previous band</p>
                : input(`band${i}Upto`, "Up to", kes(b.upToCents), "KES")}
              {input(`band${i}Rate`, "Rate", pct(b.rateBp), "%")}
            </div>
          ))}
        </CardBody>
      </Card>
      <SubmitButton className="self-start" pendingLabel="Saving rates…">Save rates</SubmitButton>
    </form>
  );
}
