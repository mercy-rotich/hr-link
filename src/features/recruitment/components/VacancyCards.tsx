import Link from "next/link";
import { Briefcase, CalendarClock, MapPin } from "lucide-react";
import { Badge, EmptyState } from "@/shared/ui";
import { formatDate, todayISO } from "@/shared/lib/dates";
import type { Vacancy } from "../types";

export function VacancyCards({ vacancies }: { vacancies: Vacancy[] }) {
  if (!vacancies.length) return <EmptyState icon={<Briefcase className="size-5" />} title="No vacancies yet" body="Post a vacancy to start receiving and tracking applicants." />;
  const today = todayISO();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {vacancies.map((v) => (
        <li key={v.id}>
          <Link href={`/recruitment/${v.id}`} className="group flex h-full flex-col gap-3 rounded-panel border border-line bg-surface p-5 shadow-card transition-[border-color,transform] hover:-translate-y-0.5 hover:border-teal-600">
            <div className="flex items-start justify-between gap-2">
              <p className="font-display text-lg font-semibold text-ink group-hover:text-teal-700">{v.title}</p>
              <Badge tone={v.status === "Open" ? "success" : "neutral"}>{v.status}</Badge>
            </div>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" aria-hidden />{v.branch}</span>
              <span className="inline-flex items-center gap-1.5"><CalendarClock className="size-3.5" aria-hidden />{v.status === "Open" ? (v.closing_date < today ? "Closed for applications " : "Closes ") : "Closed "}{formatDate(v.closing_date)}</span>
            </p>
            <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
              {[["Applicants", v.applicants], ["In progress", v.in_progress], ["Hired", `${v.hired}/${v.openings}`]].map(([l, n]) => (
                <div key={l as string}><dd className="font-display text-xl font-semibold tabular">{n}</dd><dt className="text-xs text-muted">{l}</dt></div>
              ))}
            </dl>
          </Link>
        </li>
      ))}
    </ul>
  );
}
