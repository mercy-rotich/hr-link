import Link from "next/link";
import { cn } from "../lib/cn";

type Tab = { href: string; label: string; count?: number; active: boolean };

/** Tabs that live in the URL, so a refresh or shared link keeps the same view. */
export function TabLinks({ tabs, label }: { tabs: Tab[]; label: string }) {
  return (
    <nav aria-label={label} className="flex gap-1 overflow-x-auto rounded-control bg-sunken p-1">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-[7px] px-3 text-sm font-semibold transition-colors max-sm:h-11",
            t.active ? "bg-surface text-teal-800 shadow-card" : "text-muted hover:text-ink",
          )}
        >
          {t.label}
          {t.count !== undefined && (
            <span className={cn("rounded-pill px-1.5 text-xs tabular", t.active ? "bg-teal-100 text-teal-800" : "bg-line text-muted")}>{t.count}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
