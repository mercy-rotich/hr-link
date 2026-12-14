"use client";

import { useState } from "react";
import { Button } from "./Button";
import { SubmitButton } from "./SubmitButton";

type Props = {
  action: () => Promise<void>;
  label: React.ReactNode;
  confirmLabel: string;
  question: string;
  variant?: "primary" | "danger" | "secondary" | "success";
  pendingLabel?: string;
};

/** Two-step button for actions that can't be undone: the first click asks, the second does it. */
export function ConfirmAction({ action, label, confirmLabel, question, variant = "primary", pendingLabel }: Props) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button variant={variant === "danger" ? "secondary" : variant} onClick={() => setAsking(true)}>{label}</Button>;
  return (
    <form action={action} className="flex flex-wrap items-center gap-2 rounded-control border border-line-strong bg-surface p-1.5 pl-3 shadow-card animate-rise" role="group" aria-label={question}>
      <span className="text-sm font-semibold text-ink">{question}</span>
      <Button variant="secondary" size="sm" onClick={() => setAsking(false)}>Cancel</Button>
      <SubmitButton variant={variant} size="sm" pendingLabel={pendingLabel} autoFocus>{confirmLabel}</SubmitButton>
    </form>
  );
}
