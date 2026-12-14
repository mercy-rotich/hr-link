"use client";

import { useActionState } from "react";
import { Field, Input, Notice, SubmitButton } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import { startCycle } from "../actions";

export function StartCycleForm() {
  const [state, action] = useActionState<FormState, FormData>(startCycle, {});
  const v = state.values ?? {}; const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end" noValidate>
      {state.ok && <Notice tone="success" className="sm:col-span-4">{state.message}</Notice>}
      <Field label="Cycle name" name="name" error={e.name} required>{(p) => <Input {...p} defaultValue={v.name} placeholder="2027 Mid-Year Review" />}</Field>
      <Field label="Starts" name="start_date" error={e.start_date} required>{(p) => <Input {...p} type="date" defaultValue={v.start_date ?? "2027-01-01"} />}</Field>
      <Field label="Ends" name="end_date" error={e.end_date} required>{(p) => <Input {...p} type="date" defaultValue={v.end_date ?? "2027-06-30"} />}</Field>
      <SubmitButton variant="secondary" pendingLabel="Starting…">Start cycle</SubmitButton>
      <p className="text-xs text-muted sm:col-span-4">Starting a new cycle closes the current one and creates an appraisal for every active employee.</p>
    </form>
  );
}
