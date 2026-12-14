"use client";

import { useActionState, useState } from "react";
import { Button, Field, Input, Select, SubmitButton } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import { exitEmployee } from "../actions";

/** Recording an exit is a serious step, so it opens behind a button and asks for a date and reason. */
export function ExitEmployeeForm({ employeeId, name }: { employeeId: number; name: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState<FormState, FormData>(exitEmployee.bind(null, employeeId), {});
  if (!open) return <Button variant="secondary" onClick={() => setOpen(true)}>Record exit</Button>;
  return (
    <form action={action} className="flex w-full flex-col gap-3 rounded-panel border border-brick-700/30 bg-brick-100/50 p-4" noValidate>
      <p className="text-sm font-semibold text-brick-700">Record that {name} has left Tumaini SACCO. They will be removed from future payroll runs.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Last working day" name="exit_date" error={state.fieldErrors?.exit_date} required>{(p) => <Input {...p} type="date" />}</Field>
        <Field label="Reason" name="exit_reason" error={state.fieldErrors?.exit_reason} required>
          {(p) => (
            <Select {...p} defaultValue="">
              <option value="">Choose…</option>
              {["Resignation", "Contract ended", "Retirement", "Dismissal", "Redundancy", "Death"].map((r) => <option key={r}>{r}</option>)}
            </Select>
          )}
        </Field>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
        <SubmitButton variant="danger" pendingLabel="Saving…">Confirm exit</SubmitButton>
      </div>
    </form>
  );
}
