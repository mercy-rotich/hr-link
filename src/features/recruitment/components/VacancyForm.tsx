"use client";

import { useActionState } from "react";
import { Field, Input, Select, SubmitButton, Textarea } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import type { Lookup } from "@/core/org";
import { addDays, todayISO } from "@/shared/lib/dates";
import { createVacancy } from "../actions";

export function VacancyForm({ branches, departments }: { branches: Lookup[]; departments: Lookup[] }) {
  const [state, action] = useActionState<FormState, FormData>(createVacancy, {});
  const v = state.values ?? {}; const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Job title" name="title" error={e.title} required className="sm:col-span-2">{(p) => <Input {...p} defaultValue={v.title} placeholder="e.g. Credit Officer" />}</Field>
      <Field label="Department" name="department_id" error={e.department_id} required>
        {(p) => <Select {...p} defaultValue={v.department_id ?? ""}><option value="">Choose…</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select>}
      </Field>
      <Field label="Branch" name="branch_id" error={e.branch_id} required>
        {(p) => <Select {...p} defaultValue={v.branch_id ?? ""}><option value="">Choose…</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select>}
      </Field>
      <Field label="Number of openings" name="openings" error={e.openings} required>{(p) => <Input {...p} type="number" min={1} defaultValue={v.openings ?? "1"} />}</Field>
      <Field label="Applications close on" name="closing_date" error={e.closing_date} required>{(p) => <Input {...p} type="date" min={todayISO()} defaultValue={v.closing_date ?? addDays(todayISO(), 21)} />}</Field>
      <Field label="Role and requirements" name="description" error={e.description} required className="sm:col-span-2">
        {(p) => <Textarea {...p} defaultValue={v.description} placeholder="Duties, qualifications and experience required…" />}
      </Field>
      <div className="sm:col-span-2"><SubmitButton pendingLabel="Posting…">Post vacancy</SubmitButton></div>
    </form>
  );
}
