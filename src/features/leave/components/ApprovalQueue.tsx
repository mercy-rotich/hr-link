import Link from "next/link";
import { Check, Inbox, X } from "lucide-react";
import { Avatar, Badge, EmptyState, Input, SubmitButton } from "@/shared/ui";
import { formatDate } from "@/shared/lib/dates";
import { decideLeave } from "../actions";
import type { LeaveRequest } from "../types";

/** Each request shows everything needed to decide (dates, days, reason, remaining balance) without leaving the page. */
export function ApprovalQueue({ rows, remaining, linkToProfile }: { rows: LeaveRequest[]; remaining: Record<number, number>; linkToProfile: boolean }) {
  if (!rows.length) return <EmptyState icon={<Inbox className="size-5" />} title="You're all caught up" body="No leave requests are waiting for your decision." />;
  return (
    <ul className="divide-y divide-line">
      {rows.map((r) => (
        <li key={r.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex min-w-0 gap-3">
            <Avatar name={r.name} />
            <div className="min-w-0">
              <p className="font-semibold text-ink">
                {linkToProfile ? <Link href={`/employees/${r.employee_id}`} className="hover:text-teal-700 hover:underline">{r.name}</Link> : r.name}
                <span className="font-normal text-muted"> · {r.job_title}, {r.branch}</span>
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                <Badge tone="accent">{r.type}</Badge>
                <span className="font-semibold">{formatDate(r.start_date)} – {formatDate(r.end_date)}</span>
                <span className="text-muted">· {r.days} day{r.days === 1 ? "" : "s"}</span>
                {r.type === "Annual" && <span className="text-muted">· {remaining[r.id]} annual days left after this</span>}
              </p>
              <p className="mt-1 text-sm text-muted">“{r.reason}”</p>
            </div>
          </div>
          <form action={decideLeave.bind(null, r.id)} className="flex flex-wrap items-center gap-2 lg:justify-end">
            <label className="w-full lg:w-56">
              <span className="sr-only">Comment for {r.name} (optional)</span>
              <Input name="comment" placeholder="Comment (optional)" />
            </label>
            <SubmitButton name="decision" value="Rejected" variant="secondary" size="md" aria-label={`Decline leave for ${r.name}`}><X className="size-4" aria-hidden /> Decline</SubmitButton>
            <SubmitButton name="decision" value="Approved" variant="success" size="md" aria-label={`Approve leave for ${r.name}`}><Check className="size-4" aria-hidden /> Approve</SubmitButton>
          </form>
        </li>
      ))}
    </ul>
  );
}
