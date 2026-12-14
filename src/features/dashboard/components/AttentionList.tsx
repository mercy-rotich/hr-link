import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";

export type AttentionItem = { href: string; title: string; detail: string; tone: "amber" | "teal" | "plum" | "sky" };

const DOT = { amber: "bg-amber-500", teal: "bg-teal-700", plum: "bg-plum-600", sky: "bg-sky-600" };

/** The few things that need action today, each one click away. */
export function AttentionList({ items }: { items: AttentionItem[] }) {
  if (!items.length) return <p className="flex items-center gap-2 px-5 py-6 text-sm text-muted"><CircleCheck className="size-4 text-leaf-700" aria-hidden /> Nothing needs your attention right now.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((i) => (
        <li key={i.href + i.title}>
          <Link href={i.href} className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-teal-50">
            <span className={`size-2.5 shrink-0 rounded-pill ${DOT[i.tone]}`} aria-hidden />
            <span className="min-w-0 flex-1"><span className="block font-semibold text-ink">{i.title}</span><span className="block text-xs text-muted">{i.detail}</span></span>
            <ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-teal-700" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
