import { Meter } from "@/shared/ui";
import type { Balance } from "../types";

/** Entitlement vs used for each leave type. Shown compactly or as full cards. */
export function LeaveBalances({ balances, compact }: { balances: Balance[]; compact?: boolean }) {
  const shown = compact ? balances.filter((b) => b.name === "Annual" || b.name === "Sick" || b.used > 0) : balances;
  return (
    <ul className={compact ? "flex flex-col gap-4" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-5"}>
      {shown.map((b) => (
        <li key={b.id} className={compact ? "" : "rounded-panel border border-line bg-surface p-4 shadow-card"}>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-ink">{b.name}</p>
            <p className="text-xs text-muted"><span className="font-display text-xl font-semibold tabular text-ink">{b.remaining}</span> of {b.days_per_year} left</p>
          </div>
          <Meter className="mt-2" value={b.used + b.pending} max={b.days_per_year} tone={b.remaining <= 3 ? "amber" : "teal"} label={`${b.name} leave used`} />
          <p className="mt-1.5 text-xs text-muted">{b.used} used{b.pending ? ` · ${b.pending} waiting approval` : ""}{b.calendar_days ? " · calendar days" : ""}</p>
        </li>
      ))}
    </ul>
  );
}
