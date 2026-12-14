"use client";

import { useActionState, useState } from "react";
import { Field, Input, Notice, Select, SubmitButton, Textarea } from "@/shared/ui";
import { formatDate, leaveDays, todayISO } from "@/shared/lib/dates";
import type { FormState } from "@/shared/lib/forms";
import { applyLeave } from "../actions";
import type { Balance } from "../types";

export function ApplyLeaveForm({ balances }: { balances: Balance[] }) {
  const [state, action] = useActionState<FormState, FormData>(applyLeave, {});
  // A new key after each successful request gives the fields a fresh, empty start.
  return <LeaveFields key={state.ok ? state.message : "form"} balances={balances} state={state} action={action} />;
}

function LeaveFields({ balances, state, action }: { balances: Balance[]; state: FormState; action: (fd: FormData) => void }) {
  const v = state.ok ? {} : state.values ?? {};
  const [typeId, setTypeId] = useState(v.leave_type_id ?? String(balances[0]?.id ?? ""));
  const [start, setStart] = useState(v.start_date ?? "");
  const [end, setEnd] = useState(v.end_date ?? "");
  const type = balances.find((b) => String(b.id) === typeId);
  const days = start && end ? leaveDays(start, end, type?.calendar_days === 1) : 0;
  const over = type ? days > type.remaining : false;
  const err = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {state.ok && <Notice tone="success">{state.message}</Notice>}
      <Field label="Type of leave" name="leave_type_id" error={err.leave_type_id} required hint={type?.description}>
        {(p) => (
          <Select {...p} value={typeId} onChange={(e) => setTypeId(e.target.value)}>
            {balances.map((b) => <option key={b.id} value={b.id}>{b.name} · {b.remaining} days left</option>)}
          </Select>
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First day" name="start_date" error={err.start_date} required>
          {(p) => <Input {...p} type="date" min={todayISO()} value={start} onChange={(e) => { setStart(e.target.value); if (!end || e.target.value > end) setEnd(e.target.value); }} />}
        </Field>
        <Field label="Last day" name="end_date" error={err.end_date} required>
          {(p) => <Input {...p} type="date" min={start || todayISO()} value={end} onChange={(e) => setEnd(e.target.value)} />}
        </Field>
      </div>
      {start && end && end >= start && (
        <p aria-live="polite" className={`rounded-control px-3 py-2 text-sm font-semibold ${over ? "bg-amber-100 text-amber-700" : "bg-teal-50 text-teal-800"}`}>
          {days === 0
            ? "Those dates are weekends or public holidays: no leave days needed."
            : `${formatDate(start)} – ${formatDate(end)}: ${days} ${type?.calendar_days ? "calendar" : "working"} day${days === 1 ? "" : "s"}. ${over ? `You only have ${type?.remaining} left.` : `You'll have ${(type?.remaining ?? 0) - days} left.`}`}
        </p>
      )}
      <Field label="Reason" name="reason" error={err.reason} required hint="A short note for your manager.">
        {(p) => <Textarea {...p} defaultValue={v.reason} placeholder="e.g. Family visit upcountry" maxLength={300} />}
      </Field>
      <SubmitButton pendingLabel="Sending request…" disabled={over || (start !== "" && end !== "" && days === 0)} className="self-start max-sm:w-full">Send leave request</SubmitButton>
    </form>
  );
}
