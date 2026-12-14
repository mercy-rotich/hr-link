"use client";

import { useActionState } from "react";
import { Field, Input, Notice, SubmitButton } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import { updateMyContact } from "../actions";

export function ContactForm({ initial }: { initial: { phone: string; next_of_kin_name: string; next_of_kin_phone: string } }) {
  const [state, action] = useActionState<FormState, FormData>(updateMyContact, {});
  const v = { ...initial, ...state.values }; const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {state.ok && <Notice tone="success">{state.message}</Notice>}
      <Field label="My mobile number" name="phone" error={e.phone} required>{(p) => <Input {...p} type="tel" defaultValue={v.phone} />}</Field>
      <Field label="Next of kin" name="next_of_kin_name" error={e.next_of_kin_name} required>{(p) => <Input {...p} defaultValue={v.next_of_kin_name} />}</Field>
      <Field label="Next of kin's phone" name="next_of_kin_phone" error={e.next_of_kin_phone} required>{(p) => <Input {...p} type="tel" defaultValue={v.next_of_kin_phone} />}</Field>
      <SubmitButton variant="secondary" pendingLabel="Saving…" className="self-start">Save my details</SubmitButton>
      <p className="text-xs text-muted">To change your bank, salary, KRA PIN or ID details, contact HR. These need supporting documents.</p>
    </form>
  );
}
