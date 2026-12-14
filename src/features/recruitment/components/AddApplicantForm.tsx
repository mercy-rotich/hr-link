"use client";

import { useActionState } from "react";
import { Field, Input, Notice, SubmitButton } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import { addApplicant } from "../actions";

export function AddApplicantForm({ vacancyId }: { vacancyId: number }) {
  const [state, action] = useActionState<FormState, FormData>(addApplicant.bind(null, vacancyId), {});
  const v = state.ok ? {} : state.values ?? {}; const e = state.fieldErrors ?? {};
  return (
    <form action={action} key={state.message} className="flex flex-col gap-3" noValidate>
      {state.ok && <Notice tone="success">{state.message}</Notice>}
      <Field label="Full name" name="full_name" error={e.full_name} required>{(p) => <Input {...p} defaultValue={v.full_name} />}</Field>
      <Field label="Email" name="email" error={e.email} required>{(p) => <Input {...p} type="email" defaultValue={v.email} placeholder="name@gmail.com" />}</Field>
      <Field label="Mobile number" name="phone" error={e.phone} required>{(p) => <Input {...p} type="tel" defaultValue={v.phone} placeholder="0712 345 678" />}</Field>
      <SubmitButton variant="secondary" pendingLabel="Adding…">Add applicant</SubmitButton>
    </form>
  );
}
