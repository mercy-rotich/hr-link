"use client";

import { useActionState } from "react";
import { Field, Input, Select, SubmitButton, Textarea } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import { createTraining } from "../actions";

const CATEGORIES = ["Systems", "Compliance", "Technical", "Soft skills", "Leadership", "Health & safety"];

export function TrainingForm() {
  const [state, action] = useActionState<FormState, FormData>(createTraining, {});
  const v = state.values ?? {}; const e = state.fieldErrors ?? {};
  const f = (name: string, label: string, type = "text", placeholder?: string, def?: string) => (
    <Field label={label} name={name} error={e[name]} required>{(p) => <Input {...p} type={type} defaultValue={v[name] ?? def} placeholder={placeholder} />}</Field>
  );
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" noValidate>
      <div className="sm:col-span-2">{f("title", "Title", "text", "e.g. Anti-Money Laundering Refresher")}</div>
      <Field label="Category" name="category" error={e.category} required>{(p) => <Select {...p} defaultValue={v.category ?? ""}><option value="">Choose…</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>}</Field>
      {f("provider", "Provider", "text", "e.g. Kenya School of Monetary Studies")}
      {f("start_date", "Starts", "date")}
      {f("end_date", "Ends", "date")}
      {f("venue", "Venue", "text", "e.g. Nakuru HQ Boardroom")}
      {f("capacity", "Seats", "number", undefined, "20")}
      {f("cost", "Cost per person (KES)", "text", "0")}
      <Field label="What staff will learn" name="description" error={e.description} required className="sm:col-span-2 lg:col-span-3">{(p) => <Textarea {...p} defaultValue={v.description} />}</Field>
      <div><SubmitButton pendingLabel="Saving…">Add training</SubmitButton></div>
    </form>
  );
}
