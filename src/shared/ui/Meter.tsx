import { cn } from "../lib/cn";

/** A labelled progress meter, e.g. leave days used out of entitlement. */
export function Meter({ value, max, label, tone = "teal", className }: { value: number; max: number; label: string; tone?: "teal" | "amber" | "brick"; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const bar = { teal: "bg-teal-700", amber: "bg-amber-500", brick: "bg-brick-600" }[tone];
  return (
    <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className={cn("h-2 w-full overflow-hidden rounded-pill bg-sunken", className)}>
      <div className={cn("h-full origin-left rounded-pill animate-grow", bar)} style={{ width: `${pct}%` }} />
    </div>
  );
}
