import Link from "next/link";
import { CalendarClock, Mail, Phone, UserPlus } from "lucide-react";
import { Badge, buttonVariants, Input, Select, SubmitButton, type BadgeTone } from "@/shared/ui";
import { formatDate, formatDateTime } from "@/shared/lib/dates";
import { moveApplicant } from "../actions";
import { STAGES, type Applicant, type Stage, type Vacancy } from "../types";

const TONE: Record<Stage, BadgeTone> = { Applied: "neutral", Shortlisted: "info", Interview: "plum", Offer: "warning", Hired: "success", Rejected: "danger" };

function hireLink(a: Applicant, v: Vacancy) {
  const [first, ...rest] = a.full_name.split(" ");
  const q = new URLSearchParams({ first_name: first, last_name: rest.join(" "), job_title: v.title, branch_id: String(v.branch_id), department_id: String(v.department_id), phone: a.phone, email: "", applicant: String(a.id) });
  return `/employees/new?${q}`;
}

/** One column per stage. Moving an applicant is a small form (works with keyboard and screen readers, unlike drag and drop). */
export function Pipeline({ applicants, vacancy, canManage }: { applicants: Applicant[]; vacancy: Vacancy; canManage: boolean }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {STAGES.map((stage) => {
        const list = applicants.filter((a) => a.stage === stage);
        return (
          <section key={stage} aria-label={`${stage}: ${list.length}`} className="flex w-72 shrink-0 flex-col gap-3 rounded-panel bg-sunken p-3">
            <h3 className="flex items-center justify-between px-1 text-sm font-bold text-ink">{stage}<Badge tone={TONE[stage]}>{list.length}</Badge></h3>
            {list.length === 0 && <p className="px-1 text-xs text-muted">No one here yet.</p>}
            {list.map((a) => (
              <article key={a.id} className="flex flex-col gap-2 rounded-control border border-line bg-surface p-3 shadow-card">
                <p className="font-semibold text-ink">{a.full_name}</p>
                <p className="flex flex-col gap-0.5 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5 break-all"><Mail className="size-3" aria-hidden />{a.email}</span>
                  <span className="inline-flex items-center gap-1.5"><Phone className="size-3" aria-hidden />{a.phone}</span>
                  <span>Applied {formatDate(a.applied_at)}</span>
                  {a.interview_at && <span className="inline-flex items-center gap-1.5 font-semibold text-plum-700"><CalendarClock className="size-3" aria-hidden />Interview {formatDateTime(a.interview_at)}</span>}
                </p>
                {a.notes && <p className="text-xs italic text-muted">{a.notes}</p>}
                {canManage && stage === "Hired" && !a.notes?.includes("Employee record") && (
                  <Link href={hireLink(a, vacancy)} className={buttonVariants({ variant: "primary", size: "sm" })}><UserPlus className="size-4" aria-hidden /> Create employee record</Link>
                )}
                {canManage && stage !== "Hired" && stage !== "Rejected" && (
                  <form action={moveApplicant.bind(null, a.id)} className="flex flex-col gap-2 border-t border-line pt-2">
                    <div className="flex gap-2">
                      <label className="flex-1"><span className="sr-only">Move {a.full_name} to</span>
                        <Select name="stage" defaultValue={STAGES[STAGES.indexOf(stage) + 1]} className="h-9 text-xs">
                          {STAGES.filter((s) => s !== stage).map((s) => <option key={s} value={s}>{s === "Rejected" ? "Reject" : `Move to ${s}`}</option>)}
                        </Select>
                      </label>
                      <SubmitButton size="sm" variant="secondary">Go</SubmitButton>
                    </div>
                    {stage === "Shortlisted" && (
                      <label className="text-xs text-muted">Interview date and time (if moving to Interview)
                        <Input name="interview_at" type="datetime-local" className="mt-1 h-9 text-xs" />
                      </label>
                    )}
                  </form>
                )}
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
}
