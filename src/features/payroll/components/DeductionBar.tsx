import { formatKES } from "@/shared/lib/money";
import { cn } from "@/shared/lib/cn";

const SEGMENTS = [
  { key: "net", label: "Net pay", cls: "bg-teal-700" },
  { key: "paye", label: "PAYE", cls: "bg-amber-500" },
  { key: "nssf", label: "NSSF", cls: "bg-sky-600" },
  { key: "shif", label: "SHIF", cls: "bg-plum-600" },
  { key: "ahl", label: "Housing Levy", cls: "bg-brick-600" },
] as const;

type Figures = { gross: number; net: number; paye: number; nssf: number; shif: number; ahl: number };

/** Where every shilling of gross pay goes. The segments grow in from the left when the page loads. */
export function DeductionBar({ figures, className }: { figures: Figures; className?: string }) {
  const total = figures.gross || 1;
  return (
    <figure className={cn("flex flex-col gap-3", className)} aria-label="How gross pay is split">
      <div className="flex h-4 w-full origin-left overflow-hidden rounded-pill bg-sunken animate-grow">
        {SEGMENTS.map((s) => (
          <div key={s.key} className={cn("h-full first:rounded-l-pill last:rounded-r-pill", s.cls)} style={{ width: `${(figures[s.key] / total) * 100}%` }} title={`${s.label}: ${formatKES(figures[s.key])}`} />
        ))}
      </div>
      <figcaption>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-5">
          {SEGMENTS.map((s) => (
            <li key={s.key} className="min-w-0">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-muted"><span className={cn("size-2.5 rounded-pill", s.cls)} aria-hidden />{s.label}</span>
              <span className="block truncate text-sm font-semibold tabular text-ink">{formatKES(figures[s.key])}</span>
              <span className="block text-xs tabular text-muted">{((figures[s.key] / total) * 100).toFixed(1)}%</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
