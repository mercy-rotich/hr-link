import { z } from "zod";
import { parseKESToCents } from "@/shared/lib/money";
import { todayISO, yearsBetween } from "@/shared/lib/dates";

const money = (label: string) =>
  z.string().trim().transform((v, ctx) => {
    const cents = parseKESToCents(v);
    if (cents === null) { ctx.addIssue({ code: "custom", message: `Enter ${label} in shillings, e.g. 45000` }); return z.NEVER; }
    return cents;
  });

const phone = z.string().transform((v) => v.replace(/\s/g, "")).pipe(
  z.string().regex(/^(?:\+254|0)[17]\d{8}$/, "Use a Kenyan mobile number, e.g. 0712 345 678"),
).transform((v) => (v.startsWith("+254") ? "0" + v.slice(4) : v)).transform((v) => `${v.slice(0, 4)} ${v.slice(4, 7)} ${v.slice(7)}`);

export const employeeSchema = z.object({
  first_name: z.string().trim().min(2, "Enter the first name"),
  last_name: z.string().trim().min(2, "Enter the last name"),
  gender: z.enum(["Female", "Male"], { message: "Choose a gender" }),
  date_of_birth: z.iso.date("Pick a date of birth").refine((d) => yearsBetween(d, todayISO()) >= 18, "Employees must be at least 18 years old"),
  national_id: z.string().trim().regex(/^\d{7,8}$/, "A national ID number has 7 or 8 digits"),
  kra_pin: z.string().trim().toUpperCase().regex(/^[AP]\d{9}[A-Z]$/, "A KRA PIN looks like A012345678K"),
  nssf_no: z.string().trim().min(6, "Enter the NSSF number"),
  shif_no: z.string().trim().min(6, "Enter the SHIF number"),
  phone,
  email: z.email("Enter a valid email, e.g. name@tumaini.co.ke").trim().toLowerCase(),
  job_title: z.string().trim().min(2, "Enter a job title"),
  department_id: z.coerce.number().int().positive("Choose a department"),
  branch_id: z.coerce.number().int().positive("Choose a branch"),
  manager_id: z.coerce.number().int().optional().transform((v) => v || null),
  employment_type: z.enum(["Permanent", "Contract", "Intern"]),
  hire_date: z.iso.date("Pick the date they started"),
  basic_salary: money("the basic salary").refine((c) => c > 0, "Basic salary must be more than 0"),
  house_allowance: money("the house allowance"),
  bank_name: z.string().min(2, "Choose a bank"),
  bank_account: z.string().trim().regex(/^\d{8,16}$/, "A bank account number has 8–16 digits"),
  next_of_kin_name: z.string().trim().optional(),
  next_of_kin_phone: z.string().trim().optional(),
});

export const exitSchema = z.object({
  exit_date: z.iso.date("Pick the last working day"),
  exit_reason: z.enum(["Resignation", "Contract ended", "Retirement", "Dismissal", "Redundancy", "Death"], { message: "Choose a reason" }),
});
