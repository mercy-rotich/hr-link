"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, db } from "@/core/db";
import { requireCapability, requireUser } from "@/core/auth";
import { todayISO } from "@/shared/lib/dates";
import { parseKESToCents } from "@/shared/lib/money";
import { formValues, zodFieldErrors, type FormState } from "@/shared/lib/forms";
import { getTraining } from "./queries";

const schema = z.object({
  title: z.string().trim().min(4, "Enter the training title"),
  provider: z.string().trim().min(2, "Who is delivering it?"),
  category: z.string().min(2, "Choose a category"),
  start_date: z.iso.date("Pick a start date"),
  end_date: z.iso.date("Pick an end date"),
  venue: z.string().trim().min(2, "Where will it happen?"),
  capacity: z.coerce.number().int().min(1, "At least 1 seat").max(500),
  cost: z.string().transform((v, ctx) => { const c = parseKESToCents(v || "0"); if (c === null) { ctx.addIssue({ code: "custom", message: "Enter the cost in shillings, e.g. 4500" }); return z.NEVER; } return c; }),
  description: z.string().trim().min(10, "Describe what staff will learn"),
}).refine((t) => t.end_date >= t.start_date, { message: "The end date can't be before the start date", path: ["end_date"] });

export async function createTraining(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("training.manage");
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error), values: formValues(fd) };
  const d = parsed.data;
  const id = db().prepare("INSERT INTO trainings (title, provider, category, start_date, end_date, venue, capacity, cost_per_person_cents, description) VALUES (?,?,?,?,?,?,?,?,?)")
    .run(d.title, d.provider, d.category, d.start_date, d.end_date, d.venue, d.capacity, d.cost, d.description).lastInsertRowid;
  audit(user.employeeId, "training.created", d.title);
  revalidatePath("/training");
  redirect(`/training/${id}?notice=created`);
}

function seatsLeft(trainingId: number) {
  const t = getTraining(trainingId);
  return t ? t.capacity - t.enrolled : 0;
}

export async function enrolByStaffNo(trainingId: number, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("training.manage");
  const staffNo = String(fd.get("staff_no") ?? "").trim().toUpperCase();
  const e = db().prepare("SELECT id, first_name || ' ' || last_name name FROM employees WHERE staff_no = ? AND status = 'Active'").get(staffNo) as { id: number; name: string } | undefined;
  if (!e) return { fieldErrors: { staff_no: `No active employee has staff number “${staffNo || "…"}”` }, values: { staff_no: staffNo } };
  if (seatsLeft(trainingId) <= 0) return { fieldErrors: { staff_no: "This training is full" }, values: { staff_no: staffNo } };
  const r = db().prepare("INSERT OR IGNORE INTO training_enrolments (training_id, employee_id) VALUES (?, ?)").run(trainingId, e.id);
  if (!r.changes) return { fieldErrors: { staff_no: `${e.name} is already enrolled` }, values: { staff_no: staffNo } };
  audit(user.employeeId, "training.enrolled", `${e.name} → training #${trainingId}`);
  revalidatePath(`/training/${trainingId}`);
  return { ok: true, message: `${e.name} enrolled.` };
}

export async function selfEnrol(trainingId: number) {
  const user = await requireUser();
  const t = getTraining(trainingId);
  if (!t || t.start_date <= todayISO() || seatsLeft(trainingId) <= 0) return;
  db().prepare("INSERT OR IGNORE INTO training_enrolments (training_id, employee_id) VALUES (?, ?)").run(trainingId, user.employeeId);
  audit(user.employeeId, "training.self_enrolled", t.title);
  revalidatePath("/training", "layout");
}

export async function withdraw(trainingId: number) {
  const user = await requireUser();
  const t = getTraining(trainingId);
  if (!t || t.start_date <= todayISO()) return;
  db().prepare("DELETE FROM training_enrolments WHERE training_id = ? AND employee_id = ?").run(trainingId, user.employeeId);
  audit(user.employeeId, "training.withdrew", t.title);
  revalidatePath("/training", "layout");
}

export async function markAttendance(enrolmentId: number, attended: boolean) {
  const user = await requireCapability("training.manage");
  const r = db().prepare("UPDATE training_enrolments SET attended = ? WHERE id = ?").run(attended ? 1 : 0, enrolmentId);
  if (r.changes) audit(user.employeeId, "training.attendance", `Enrolment #${enrolmentId}: ${attended ? "attended" : "absent"}`);
  const row = db().prepare("SELECT training_id FROM training_enrolments WHERE id = ?").get(enrolmentId) as { training_id: number };
  revalidatePath(`/training/${row.training_id}`);
}
