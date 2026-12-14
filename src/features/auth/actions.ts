"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db, audit } from "@/core/db";
import { createSession, destroySession, getSessionUser, verifyPassword } from "@/core/auth";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter the email address you use at work, e.g. name@tumaini.co.ke"),
  password: z.string().min(1, "Enter your password"),
  next: z.string().optional(),
});

export type SignInState = { error?: string; fieldErrors?: { email?: string; password?: string }; email?: string };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const f = parsed.error.flatten().fieldErrors;
    return { fieldErrors: { email: f.email?.[0], password: f.password?.[0] }, email: String(formData.get("email") ?? "") };
  }
  const { email, password, next } = parsed.data;
  const user = db().prepare("SELECT id, password_hash, employee_id FROM users WHERE email = ?").get(email) as
    | { id: number; password_hash: string; employee_id: number }
    | undefined;
  if (!user || !verifyPassword(password, user.password_hash)) {
    return { error: "That email and password don't match. Check for typos, or use one of the demo accounts below.", email };
  }
  await createSession(user.id);
  audit(user.employee_id, "auth.sign_in", email);
  redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}

export async function signOut() {
  const user = await getSessionUser();
  if (user) audit(user.employeeId, "auth.sign_out", user.email);
  await destroySession();
  redirect("/sign-in");
}
