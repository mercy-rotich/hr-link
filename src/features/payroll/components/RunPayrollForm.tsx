"use client";

import { useActionState } from "react";
import { Calculator } from "lucide-react";
import { Field, Input, SubmitButton } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import { runPayroll } from "../actions";

export function RunPayrollForm({ suggested }: { suggested: string }) {
  const [state, action] = useActionState<FormState, FormData>(runPayroll, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-3" noValidate>
      <Field label="Payroll month" name="period" error={state.fieldErrors?.period} hint="Calculates a draft you can check before finalising." className="min-w-56 flex-1 sm:flex-none">
        {(p) => <Input {...p} type="month" defaultValue={suggested} />}
      </Field>
      <SubmitButton pendingLabel="Calculating payslips…" size="md" className="mb-[22px] max-sm:mb-0 max-sm:w-full"><Calculator className="size-4" aria-hidden /> Run payroll</SubmitButton>
    </form>
  );
}
