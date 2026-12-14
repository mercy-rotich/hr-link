"use client";

import { useActionState } from "react";
import { Card, CardBody, CardHeader, Field, Input, Notice, Select, SubmitButton, ButtonLink } from "@/shared/ui";
import type { FormState } from "@/shared/lib/forms";
import { saveEmployee } from "../actions";

type Option = { id: number; name: string };
type Props = {
  employeeId: number | null;
  initial: Record<string, string>;
  branches: Option[];
  departments: Option[];
  managers: Option[];
  jobTitles: string[];
  applicantId?: string;
};

const BANKS = ["Co-operative Bank", "Equity Bank", "KCB Bank", "Family Bank", "NCBA Bank", "Absa Bank Kenya", "Stanbic Bank"];

export function EmployeeForm({ employeeId, initial, branches, departments, managers, jobTitles, applicantId }: Props) {
  const [state, action] = useActionState<FormState, FormData>(saveEmployee.bind(null, employeeId), {});
  const v = { ...initial, ...state.values };
  const err = state.fieldErrors ?? {};
  const text = (name: string, label: string, opts: { hint?: string; type?: string; placeholder?: string; required?: boolean; mono?: boolean; className?: string } = {}) => (
    <Field label={label} name={name} hint={opts.hint} error={err[name]} required={opts.required ?? true} className={opts.className}>
      {(p) => <Input {...p} type={opts.type ?? "text"} defaultValue={v[name] ?? ""} placeholder={opts.placeholder} className={opts.mono ? "font-mono" : undefined} />}
    </Field>
  );
  const select = (name: string, label: string, options: { value: string; label: string }[], placeholder = "Choose…", required = true) => (
    <Field label={label} name={name} error={err[name]} required={required}>
      {(p) => (
        <Select {...p} defaultValue={v[name] ?? ""}>
          <option value="">{placeholder}</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      )}
    </Field>
  );

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      {applicantId && <input type="hidden" name="applicant_id" value={applicantId} />}
      {state.error && <Notice tone="danger">{state.error}</Notice>}

      <Card>
        <CardHeader title="Personal details" description="As they appear on the national ID." />
        <CardBody className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {text("first_name", "First name")}
          {text("last_name", "Last name")}
          {select("gender", "Gender", [{ value: "Female", label: "Female" }, { value: "Male", label: "Male" }])}
          {text("date_of_birth", "Date of birth", { type: "date" })}
          {text("phone", "Mobile number", { placeholder: "0712 345 678", type: "tel" })}
          {text("email", "Work email", { placeholder: "name@tumaini.co.ke", type: "email" })}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Job" />
        <CardBody className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Job title" name="job_title" error={err.job_title} required hint="Pick from the list or type a new title">
            {(p) => (<><Input {...p} list="job-titles" defaultValue={v.job_title ?? ""} /><datalist id="job-titles">{jobTitles.map((t) => <option key={t} value={t} />)}</datalist></>)}
          </Field>
          {select("department_id", "Department", departments.map((d) => ({ value: String(d.id), label: d.name })))}
          {select("branch_id", "Branch", branches.map((b) => ({ value: String(b.id), label: b.name })))}
          {select("manager_id", "Reports to", managers.map((m) => ({ value: String(m.id), label: m.name })), "No manager (top of organisation)", false)}
          {select("employment_type", "Employment type", ["Permanent", "Contract", "Intern"].map((t) => ({ value: t, label: t })))}
          {text("hire_date", "Start date", { type: "date" })}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Pay and statutory numbers" description="Used to calculate PAYE, NSSF, SHIF and Housing Levy each month." />
        <CardBody className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {text("basic_salary", "Basic salary (KES per month)", { placeholder: "45000", hint: "Whole shillings, no commas needed" })}
          {text("house_allowance", "House allowance (KES per month)", { placeholder: "6750" })}
          {text("national_id", "National ID number", { placeholder: "12345678", mono: true })}
          {text("kra_pin", "KRA PIN", { placeholder: "A012345678K", mono: true })}
          {text("nssf_no", "NSSF number", { mono: true })}
          {text("shif_no", "SHIF number", { mono: true })}
          {select("bank_name", "Bank", BANKS.map((b) => ({ value: b, label: b })))}
          {text("bank_account", "Bank account number", { mono: true })}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Next of kin" description="Optional, but needed in an emergency." />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          {text("next_of_kin_name", "Full name", { required: false })}
          {text("next_of_kin_phone", "Phone number", { required: false, type: "tel", placeholder: "0712 345 678" })}
        </CardBody>
      </Card>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-line bg-canvas/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-panel sm:border">
        <ButtonLink href={employeeId ? `/employees/${employeeId}` : "/employees"} variant="secondary">Cancel</ButtonLink>
        <SubmitButton pendingLabel="Saving…">{employeeId ? "Save changes" : "Add employee"}</SubmitButton>
      </div>
    </form>
  );
}
