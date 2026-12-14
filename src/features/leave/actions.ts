"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { audit, db } from "@/core/db";
import { requireCapability, requireUser } from "@/core/auth";
import { canManageEmployee } from "@/core/org";
import { addDays, formatDate, leaveDays, todayISO } from "@/shared/lib/dates";
import { formValues, zodFieldErrors, type FormState } from "@/shared/lib/forms";
import { balances } from "./queries";

const applySchema = z.object({
  leave_type_id: z.coerce.number().int().positive("Choose a type of leave"),
  start_date: z.iso.date("Pick the first day of leave"),
  end_date: z.iso.date("Pick the last day of leave"),
  reason: z.string().trim().min(3, "Give a short reason, e.g. family visit").max(300),
});

export async function applyLeave(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = applySchema.safeParse(Object.fromEntries(fd));
  const fail = (fieldErrors: Record<string, string>) => ({ fieldErrors, values: formValues(fd) });
  if (!parsed.success) return fail(zodFieldErrors(parsed.error));
  const { leave_type_id, start_date, end_date, reason } = parsed.data;

  const type = balances(user.employeeId).find((b) => b.id === leave_type_id);
  if (!type) return fail({ leave_type_id: "Choose a type of leave" });
  if (end_date < start_date) return fail({ end_date: "The last day can't be before the first day" });
  const earliest = type.name === "Sick" ? addDays(todayISO(), -7) : todayISO();
  if (start_date < earliest) return fail({ start_date: type.name === "Sick" ? "Sick leave can be backdated by up to 7 days" : "Leave can't start in the past" });

  const gender = (db().prepare("SELECT gender FROM employees WHERE id = ?").get(user.employeeId) as { gender: string }).gender;
  if (type.name === "Maternity" && gender !== "Female") return fail({ leave_type_id: "Maternity leave is for female employees. Did you mean paternity leave?" });
  if (type.name === "Paternity" && gender !== "Male") return fail({ leave_type_id: "Paternity leave is for male employees. Did you mean maternity leave?" });

  const days = leaveDays(start_date, end_date, type.calendar_days === 1);
  if (days === 0) return fail({ end_date: "Those dates are all weekends or public holidays, so no leave days are needed" });
  if (days > type.remaining) return fail({ end_date: `That's ${days} days, but you have ${type.remaining} ${type.name.toLowerCase()} leave days left this year` });

  const overlap = db()
    .prepare("SELECT start_date, end_date FROM leave_requests WHERE employee_id = ? AND status IN ('Pending','Approved') AND start_date <= ? AND end_date >= ?")
    .get(user.employeeId, end_date, start_date) as { start_date: string; end_date: string } | undefined;
  if (overlap) return fail({ start_date: `You already have leave from ${formatDate(overlap.start_date)} to ${formatDate(overlap.end_date)}` });

  db().prepare("INSERT INTO leave_requests (employee_id, leave_type_id, start_date, end_date, days, reason) VALUES (?, ?, ?, ?, ?, ?)").run(user.employeeId, leave_type_id, start_date, end_date, days, reason);
  audit(user.employeeId, "leave.applied", `${type.name} ${start_date} → ${end_date} (${days} days)`);
  revalidatePath("/", "layout");
  return { ok: true, message: `Request sent: ${days} ${type.name.toLowerCase()} leave day${days === 1 ? "" : "s"} from ${formatDate(start_date)}. It's now waiting for your manager's approval.` };
}

export async function decideLeave(id: number, fd: FormData) {
  const user = await requireCapability("leave.approve");
  const decision = fd.get("decision") === "Approved" ? "Approved" : "Rejected";
  const comment = String(fd.get("comment") ?? "").trim().slice(0, 300) || null;
  const req = db().prepare("SELECT r.employee_id, r.status, e.first_name FROM leave_requests r JOIN employees e ON e.id = r.employee_id WHERE r.id = ?").get(id) as { employee_id: number; status: string; first_name: string } | undefined;
  if (!req || req.status !== "Pending" || !canManageEmployee(user, req.employee_id) || req.employee_id === user.employeeId) return;
  db().prepare("UPDATE leave_requests SET status = ?, decided_by = ?, decided_at = datetime('now'), decision_comment = ? WHERE id = ?").run(decision, user.employeeId, comment, id);
  audit(user.employeeId, `leave.${decision.toLowerCase()}`, `Request #${id}`);
  revalidatePath("/", "layout");
  redirect(`/leave?tab=approvals&decided=${decision}&who=${encodeURIComponent(req.first_name)}`);
}

export async function cancelLeave(id: number) {
  const user = await requireUser();
  db().prepare("UPDATE leave_requests SET status = 'Cancelled' WHERE id = ? AND employee_id = ? AND (status = 'Pending' OR (status = 'Approved' AND start_date > ?))").run(id, user.employeeId, todayISO());
  audit(user.employeeId, "leave.cancelled", `Request #${id}`);
  revalidatePath("/", "layout");
}
