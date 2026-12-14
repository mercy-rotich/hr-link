import { cn } from "../lib/cn";

type Props = { label: string; value: React.ReactNode; sub?: React.ReactNode; icon?: React.ReactNode; tone?: "teal" | "amber" | "sky" | "plum"; className?: string };

const tones = {
  teal: "bg-teal-100 text-teal-800",
  amber: "bg-amber-100 text-amber-700",
  sky: "bg-sky-100 text-sky-700",
  plum: "bg-plum-100 text-plum-700",
};

export function StatTile({ label, value, sub, icon, tone = "teal", className }: Props) {
  return (
    <div className={cn("rounded-panel border border-line bg-surface p-5 shadow-card animate-rise", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-muted">{label}</p>
        {icon && <span className={cn("grid size-9 place-items-center rounded-control", tones[tone])} aria-hidden>{icon}</span>}
      </div>
      <p className="mt-2 font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-semibold tabular text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}
