import { cn } from "@/shared/lib/cn";

export function Logo({ inverted, className }: { inverted?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 32 32" className="size-9" aria-hidden>
        <rect width="32" height="32" rx="9" className={inverted ? "fill-white" : "fill-teal-700"} />
        <path d="M9 9v14M23 9v14M9 16h14" strokeWidth="3.2" strokeLinecap="round" className={inverted ? "stroke-teal-800" : "stroke-white"} fill="none" />
        <circle cx="16" cy="16" r="2.6" className="fill-amber-500" />
      </svg>
      <span className="leading-none">
        <span className={cn("block font-display text-lg font-semibold", inverted ? "text-white" : "text-ink")}>HR-Link</span>
        <span className={cn("block text-[11px] font-semibold", inverted ? "text-teal-200" : "text-muted")}>Tumaini SACCO</span>
      </span>
    </span>
  );
}
