import { RATINGS } from "../types";

/** 1–5 rating as a radio group: every option visible with its meaning (recognition over recall). */
export function RatingInput({ name, defaultValue, error, legend }: { name: string; defaultValue?: string; error?: string; legend: string }) {
  return (
    <fieldset aria-describedby={error ? `${name}-err` : undefined}>
      <legend className="mb-2 text-sm font-semibold text-ink">{legend} <span className="text-brick-700">*</span></legend>
      <div className="grid gap-2 sm:grid-cols-5">
        {RATINGS.map((r) => (
          <label key={r.value} className="flex cursor-pointer items-center gap-2 rounded-control border border-line-strong bg-surface px-3 py-2.5 text-sm transition-colors hover:border-teal-600 has-[:checked]:border-teal-700 has-[:checked]:bg-teal-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal-200 sm:flex-col sm:items-start sm:gap-1">
            <input type="radio" name={name} value={r.value} defaultChecked={defaultValue === String(r.value)} className="accent-[var(--color-teal-700)] sm:sr-only" />
            <span className="font-display text-xl font-semibold tabular text-ink">{r.value}</span>
            <span className="text-xs text-muted">{r.label}</span>
          </label>
        ))}
      </div>
      {error && <p id={`${name}-err`} className="mt-1.5 text-xs font-semibold text-brick-700">{error}</p>}
    </fieldset>
  );
}
