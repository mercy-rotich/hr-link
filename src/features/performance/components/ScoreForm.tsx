"use client";

import { useActionState } from "react";
import { Field, Notice, SubmitButton, Textarea } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import { submitReview, submitSelfAssessment } from "../actions";
import { RatingInput } from "./RatingInput";

type Props = { appraisalId: number; mode: "self" | "review"; initialScore?: number | null; initialComment?: string | null; employeeFirstName: string };

export function ScoreForm({ appraisalId, mode, initialScore, initialComment, employeeFirstName }: Props) {
  const fn = mode === "self" ? submitSelfAssessment : submitReview;
  const [state, action] = useActionState<FormState, FormData>(fn.bind(null, appraisalId), {});
  const v = state.values ?? {};
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {state.error && <Notice tone="danger">{state.error}</Notice>}
      <RatingInput name="score" legend={mode === "self" ? "How would you rate your performance?" : `Your rating for ${employeeFirstName}`} defaultValue={v.score ?? (initialScore ? String(initialScore) : undefined)} error={state.fieldErrors?.score} />
      <Field label={mode === "self" ? "What did you achieve against your goals?" : "Feedback and next steps"} name="comment" error={state.fieldErrors?.comment} required>
        {(p) => <Textarea {...p} defaultValue={v.comment ?? initialComment ?? ""} rows={5} placeholder={mode === "self" ? "e.g. I served members faster and grew mobile sign-ups by 25%…" : "e.g. Strong quarter. Next, focus on…"} />}
      </Field>
      <SubmitButton className="self-start" pendingLabel="Saving…">{mode === "self" ? "Submit self-assessment" : "Complete review"}</SubmitButton>
    </form>
  );
}
