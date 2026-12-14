"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, db } from "@/core/db";
import { requireCapability } from "@/core/auth";
import { todayISO } from "@/shared/lib/dates";
import { formValues, zodFieldErrors, type FormState } from "@/shared/lib/forms";
import { STAGES } from "./types";

const vacancySchema = z.object({
  title: z.string().trim().min(3, "Enter the job title"),
  department_id: z.coerce.number().int().positive("Choose a department"),
  branch_id: z.coerce.number().int().positive("Choose a branch"),
  openings: z.coerce.number().int().min(1, "At least 1 opening").max(50),
  closing_date: z.iso.date("Pick a closing date").refine((d) => d >= todayISO(), "The closing date can't be in the past"),
  description: z.string().trim().min(20, "Describe the role and requirements (at least 20 characters)"),
});

export async function createVacancy(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("recruitment.manage");
  const parsed = vacancySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error), values: formValues(fd) };
  const d = parsed.data;
  const id = db().prepare("INSERT INTO vacancies (title, department_id, branch_id, openings, closing_date, description) VALUES (?,?,?,?,?,?)")
    .run(d.title, d.department_id, d.branch_id, d.openings, d.closing_date, d.description).lastInsertRowid;
  audit(user.employeeId, "recruitment.vacancy_created", d.title);
  revalidatePath("/recruitment");
  redirect(`/recruitment/${id}?notice=created`);
}

export async function toggleVacancy(id: number) {
  const user = await requireCapability("recruitment.manage");
  db().prepare("UPDATE vacancies SET status = CASE status WHEN 'Open' THEN 'Closed' ELSE 'Open' END WHERE id = ?").run(id);
  audit(user.employeeId, "recruitment.vacancy_toggled", `Vacancy #${id}`);
  revalidatePath("/recruitment");
}

const applicantSchema = z.object({
  full_name: z.string().trim().min(3, "Enter the applicant's full name"),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  phone: z.string().transform((v) => v.replace(/\s/g, "")).pipe(z.string().regex(/^(?:\+254|0)[17]\d{8}$/, "Use a Kenyan mobile number, e.g. 0712 345 678")),
});

export async function addApplicant(vacancyId: number, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("recruitment.manage");
  const parsed = applicantSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error), values: formValues(fd) };
  const p = parsed.data.phone.startsWith("+254") ? "0" + parsed.data.phone.slice(4) : parsed.data.phone;
  db().prepare("INSERT INTO applicants (vacancy_id, full_name, email, phone, applied_at) VALUES (?,?,?,?,?)")
    .run(vacancyId, parsed.data.full_name, parsed.data.email, `${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}`, todayISO());
  audit(user.employeeId, "recruitment.applicant_added", parsed.data.full_name);
  revalidatePath(`/recruitment/${vacancyId}`);
  return { ok: true, message: `${parsed.data.full_name} added to Applied.` };
}

export async function moveApplicant(id: number, fd: FormData) {
  const user = await requireCapability("recruitment.manage");
  const stage = z.enum(STAGES).safeParse(fd.get("stage"));
  if (!stage.success) return;
  const interview = String(fd.get("interview_at") ?? "") || null;
  db().prepare("UPDATE applicants SET stage = ?, interview_at = COALESCE(?, interview_at) WHERE id = ?").run(stage.data, interview?.replace("T", " ") ?? null, id);
  audit(user.employeeId, "recruitment.applicant_moved", `Applicant #${id} → ${stage.data}`);
  const v = db().prepare("SELECT vacancy_id FROM applicants WHERE id = ?").get(id) as { vacancy_id: number };
  revalidatePath(`/recruitment/${v.vacancy_id}`);
}
