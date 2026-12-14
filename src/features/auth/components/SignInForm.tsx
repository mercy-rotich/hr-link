"use client";

import { useActionState, useRef } from "react";
import { Briefcase, UserRound, UsersRound } from "lucide-react";
import { Field, Input, Notice, SubmitButton } from "@/shared/ui";
import { signIn, type SignInState } from "../actions";

const DEMO = [
  { email: "hr@tumaini.co.ke", who: "Grace Wanjiru", role: "HR Manager · full access", Icon: Briefcase },
  { email: "manager@tumaini.co.ke", who: "Peter Otieno", role: "Branch Manager, Naivasha", Icon: UsersRound },
  { email: "employee@tumaini.co.ke", who: "Faith Chebet", role: "Customer Service Officer", Icon: UserRound },
];

export function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState<SignInState, FormData>(signIn, {});
  const formRef = useRef<HTMLFormElement>(null);

  function signInAs(email: string) {
    const form = formRef.current;
    if (!form) return;
    (form.elements.namedItem("email") as HTMLInputElement).value = email;
    (form.elements.namedItem("password") as HTMLInputElement).value = "Demo@2026";
    form.requestSubmit();
  }

  return (
    <div className="flex flex-col gap-6">
      <form ref={formRef} action={action} className="flex flex-col gap-4" noValidate>
        {next && <input type="hidden" name="next" value={next} />}
        {state.error && <Notice tone="danger">{state.error}</Notice>}
        <Field label="Work email" name="email" error={state.fieldErrors?.email}>
          {(p) => <Input {...p} type="email" autoComplete="username" placeholder="e.g. name@tumaini.co.ke" defaultValue={state.email} autoFocus />}
        </Field>
        <Field label="Password" name="password" error={state.fieldErrors?.password}>
          {(p) => <Input {...p} type="password" autoComplete="current-password" />}
        </Field>
        <SubmitButton size="lg" pendingLabel="Signing in…" className="mt-1 w-full">Sign in</SubmitButton>
      </form>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-muted">Demo accounts · one click to sign in</p>
        <ul className="grid gap-2">
          {DEMO.map(({ email, who, role, Icon }) => (
            <li key={email}>
              <button
                type="button"
                onClick={() => signInAs(email)}
                className="group flex w-full items-center gap-3 rounded-control border border-line bg-surface px-3 py-2.5 text-left transition-colors hover:border-teal-600 hover:bg-teal-50 max-sm:py-3"
              >
                <span className="grid size-9 place-items-center rounded-control bg-teal-100 text-teal-800" aria-hidden><Icon className="size-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">{who}</span>
                  <span className="block truncate text-xs text-muted">{role} · {email}</span>
                </span>
                <span className="text-xs font-semibold text-teal-700 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Sign in →</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">Password for all demo accounts: <span className="font-mono">Demo@2026</span></p>
      </div>
    </div>
  );
}
