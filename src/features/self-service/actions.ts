"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, db } from "@/core/db";
import { requireUser } from "@/core/auth";
import { formValues, zodFieldErrors, type FormState } from "@/shared/lib/forms";

const phone = (msg: string) => z.string().transform((v) => v.replace(/\s/g, "")).pipe(z.string().regex(/^(?:\+254|0)[17]\d{8}$/, msg))
  .transform((v) => (v.startsWith("+254") ? "0" + v.slice(4) : v)).transform((v) => `${v.slice(0, 4)} ${v.slice(4, 7)} ${v.slice(7)}`);

const schema = z.object({
  phone: phone("Use a Kenyan mobile number, e.g. 0712 345 678"),
  next_of_kin_name: z.string().trim().min(3, "Enter your next of kin's full name"),
  next_of_kin_phone: phone("Use a Kenyan mobile number for your next of kin"),
});

/** Staff can update their own contact details. Pay, ID and bank changes go through HR. */
export async function updateMyContact(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error), values: formValues(fd) };
  const d = parsed.data;
  db().prepare("UPDATE employees SET phone = ?, next_of_kin_name = ?, next_of_kin_phone = ? WHERE id = ?").run(d.phone, d.next_of_kin_name, d.next_of_kin_phone, user.employeeId);
  audit(user.employeeId, "self_service.contact_updated", "Updated own contact details");
  revalidatePath("/me");
  return { ok: true, message: "Your contact details are saved.", values: d };
}
