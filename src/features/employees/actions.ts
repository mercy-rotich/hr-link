"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { audit, db } from "@/core/db";
import { requireCapability } from "@/core/auth";
import { formValues, zodFieldErrors, type FormState } from "@/shared/lib/forms";
import { employeeSchema, exitSchema } from "./schemas";

export async function saveEmployee(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("employees.manage");
  const parsed = employeeSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error), values: formValues(fd) };
  const d = parsed.data;

  const dupe = db().prepare("SELECT id FROM employees WHERE national_id = ? AND id IS NOT ?").get(d.national_id, id) as { id: number } | undefined;
  if (dupe) return { error: "Please fix the highlighted fields.", fieldErrors: { national_id: "Another employee already has this ID number" }, values: formValues(fd) };

  const cols = {
    first_name: d.first_name, last_name: d.last_name, gender: d.gender, date_of_birth: d.date_of_birth, national_id: d.national_id,
    kra_pin: d.kra_pin, nssf_no: d.nssf_no, shif_no: d.shif_no, phone: d.phone, email: d.email, job_title: d.job_title,
    department_id: d.department_id, branch_id: d.branch_id, manager_id: d.manager_id, employment_type: d.employment_type,
    hire_date: d.hire_date, basic_salary_cents: d.basic_salary, house_allowance_cents: d.house_allowance, bank_name: d.bank_name,
    bank_account: d.bank_account, next_of_kin_name: d.next_of_kin_name || null, next_of_kin_phone: d.next_of_kin_phone || null,
  };
  let employeeId = id;
  if (id) {
    db().prepare(`UPDATE employees SET ${Object.keys(cols).map((k) => `${k} = @${k}`).join(", ")} WHERE id = @id`).run({ ...cols, id });
    audit(user.employeeId, "employee.updated", `Updated record for ${d.first_name} ${d.last_name}`);
  } else {
    const next = (db().prepare("SELECT COALESCE(MAX(id), 0) + 1 n FROM employees").get() as { n: number }).n;
    const staffNo = `TS${String(next).padStart(4, "0")}`;
    employeeId = Number(
      db().prepare(`INSERT INTO employees (staff_no, ${Object.keys(cols).join(", ")}) VALUES (@staff_no, ${Object.keys(cols).map((k) => "@" + k).join(", ")})`).run({ ...cols, staff_no: staffNo }).lastInsertRowid,
    );
    // Every new employee joins the open appraisal cycle.
    const cycle = db().prepare("SELECT id FROM appraisal_cycles WHERE status = 'Open' ORDER BY id DESC").get() as { id: number } | undefined;
    if (cycle) db().prepare("INSERT OR IGNORE INTO appraisals (cycle_id, employee_id, reviewer_id, goals) VALUES (?, ?, ?, ?)").run(cycle.id, employeeId, d.manager_id, "1. Complete induction and probation objectives. 2. Learn HR-Link self-service. 3. Meet the targets agreed with your supervisor.");
    audit(user.employeeId, "employee.created", `Added ${staffNo} ${d.first_name} ${d.last_name}`);
    const applicant = fd.get("applicant_id");
    if (applicant) db().prepare("UPDATE applicants SET notes = COALESCE(notes || ' ', '') || ? WHERE id = ?").run(`Employee record ${staffNo} created.`, Number(applicant));
  }
  revalidatePath("/employees");
  redirect(`/employees/${employeeId}?notice=${id ? "updated" : "created"}`);
}

export async function exitEmployee(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("employees.manage");
  const parsed = exitSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  db().prepare("UPDATE employees SET status = 'Exited', exit_date = ?, exit_reason = ? WHERE id = ?").run(parsed.data.exit_date, parsed.data.exit_reason, id);
  audit(user.employeeId, "employee.exited", `Employee #${id} exited: ${parsed.data.exit_reason}`);
  revalidatePath(`/employees/${id}`);
  redirect(`/employees/${id}?notice=exited`);
}
