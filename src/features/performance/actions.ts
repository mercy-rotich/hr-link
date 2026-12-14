"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, db } from "@/core/db";
import { requireCapability, requireUser } from "@/core/auth";
import { canManageEmployee } from "@/core/org";
import { formValues, zodFieldErrors, type FormState } from "@/shared/lib/forms";
import { getAppraisal } from "./queries";

const scoreSchema = z.object({
  score: z.coerce.number({ message: "Choose a rating" }).int().min(1, "Choose a rating").max(5),
  comment: z.string().trim().min(10, "Add a comment of at least 10 characters").max(1000),
});

export async function submitSelfAssessment(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const a = getAppraisal(id);
  if (!a || a.employee_id !== user.employeeId || a.cycle_status !== "Open" || a.status === "Completed") return { error: "This appraisal can no longer be changed." };
  const parsed = scoreSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error), values: formValues(fd) };
  db().prepare("UPDATE appraisals SET self_score = ?, self_comment = ?, status = 'Self-assessed' WHERE id = ?").run(parsed.data.score, parsed.data.comment, id);
  audit(user.employeeId, "performance.self_assessed", a.cycle_name);
  revalidatePath("/performance");
  redirect(`/performance/${id}?notice=self`);
}

export async function submitReview(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("performance.review");
  const a = getAppraisal(id);
  if (!a || a.cycle_status !== "Open" || !canManageEmployee(user, a.employee_id) || a.employee_id === user.employeeId) return { error: "You can't review this appraisal." };
  if (a.status === "Not started") return { error: `${a.name} hasn't done their self-assessment yet.` };
  const parsed = scoreSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error), values: formValues(fd) };
  db().prepare("UPDATE appraisals SET manager_score = ?, manager_comment = ?, reviewer_id = ?, status = 'Completed' WHERE id = ?").run(parsed.data.score, parsed.data.comment, user.employeeId, id);
  audit(user.employeeId, "performance.reviewed", `${a.name} · ${a.cycle_name}`);
  revalidatePath("/performance");
  redirect(`/performance/${id}?notice=reviewed`);
}

const cycleSchema = z.object({
  name: z.string().trim().min(4, "Name the cycle, e.g. 2027 Mid-Year Review"),
  start_date: z.iso.date("Pick a start date"),
  end_date: z.iso.date("Pick an end date"),
}).refine((c) => c.end_date > c.start_date, { message: "The end date must be after the start date", path: ["end_date"] });

export async function startCycle(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireCapability("performance.viewAll");
  const parsed = cycleSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error), values: formValues(fd) };
  const d = parsed.data;
  db().transaction(() => {
    db().prepare("UPDATE appraisal_cycles SET status = 'Closed' WHERE status = 'Open'").run();
    const cycleId = db().prepare("INSERT INTO appraisal_cycles (name, start_date, end_date, status) VALUES (?, ?, ?, 'Open')").run(d.name, d.start_date, d.end_date).lastInsertRowid;
    db().prepare(`INSERT INTO appraisals (cycle_id, employee_id, reviewer_id, goals)
      SELECT ?, id, manager_id, '1. Agree three measurable goals with your supervisor. 2. Complete at least one training. 3. Live the Tumaini values.' FROM employees WHERE status = 'Active' AND manager_id IS NOT NULL`).run(cycleId);
  })();
  audit(user.employeeId, "performance.cycle_started", d.name);
  revalidatePath("/performance");
  return { ok: true, message: `${d.name} started. Every active employee has an appraisal to complete.` };
}

export async function closeCycle(id: number) {
  const user = await requireCapability("performance.viewAll");
  db().prepare("UPDATE appraisal_cycles SET status = 'Closed' WHERE id = ?").run(id);
  audit(user.employeeId, "performance.cycle_closed", `Cycle #${id}`);
  revalidatePath("/performance");
}
