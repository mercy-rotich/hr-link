import Link from "next/link";
import { CalendarDays, GraduationCap, MapPin } from "lucide-react";
import { Badge, EmptyState, Meter, type BadgeTone } from "@/shared/ui";
import { formatDate, todayISO } from "@/shared/lib/dates";
import { trainingStatus, type Training } from "../types";

const TONE: Record<string, BadgeTone> = { Upcoming: "info", Ongoing: "accent", Completed: "neutral" };

export function TrainingCards({ rows }: { rows: Training[] }) {
  if (!rows.length) return <EmptyState icon={<GraduationCap className="size-5" />} title="No training here" />;
  const today = todayISO();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((t) => {
        const status = trainingStatus(t, today);
        return (
          <li key={t.id}>
            <Link href={`/training/${t.id}`} className="group flex h-full flex-col gap-3 rounded-panel border border-line bg-surface p-5 shadow-card transition-[border-color,transform] hover:-translate-y-0.5 hover:border-teal-600">
              <div className="flex items-center justify-between gap-2"><Badge tone="plum">{t.category}</Badge><Badge tone={TONE[status]}>{status}</Badge></div>
              <p className="font-display text-lg font-semibold leading-snug text-ink group-hover:text-teal-700">{t.title}</p>
              <p className="text-sm text-muted">{t.provider}</p>
              <p className="flex flex-col gap-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" aria-hidden />{t.start_date === t.end_date ? formatDate(t.start_date) : `${formatDate(t.start_date)} – ${formatDate(t.end_date)}`}</span>
                <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" aria-hidden />{t.venue}</span>
              </p>
              <div className="mt-auto pt-2">
                <p className="mb-1 text-xs text-muted"><span className="font-semibold tabular text-ink">{t.enrolled}</span> of {t.capacity} seats taken{status === "Completed" ? ` · ${t.attended} attended` : ""}</p>
                <Meter value={t.enrolled} max={t.capacity} tone={t.enrolled >= t.capacity ? "amber" : "teal"} label={`${t.title} seats taken`} />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
