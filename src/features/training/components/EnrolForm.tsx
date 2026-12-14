"use client";

import { useActionState } from "react";
import { Field, Input, Notice, SubmitButton } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import { enrolByStaffNo } from "../actions";

export function EnrolForm({ trainingId }: { trainingId: number }) {
  const [state, action] = useActionState<FormState, FormData>(enrolByStaffNo.bind(null, trainingId), {});
  return (
    <form action={action} key={state.message} className="flex flex-col gap-3" noValidate>
      {state.ok && <Notice tone="success">{state.message}</Notice>}
      <Field label="Staff number" name="staff_no" error={state.fieldErrors?.staff_no} hint="e.g. TS0042 (shown on every profile)">
        {(p) => <Input {...p} defaultValue={state.ok ? "" : state.values?.staff_no} className="font-mono uppercase" placeholder="TS0000" />}
      </Field>
      <SubmitButton variant="secondary" pendingLabel="Enrolling…">Enrol employee</SubmitButton>
    </form>
  );
}
