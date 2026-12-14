import { cn } from "../lib/cn";

const palette = ["bg-teal-100 text-teal-800", "bg-amber-100 text-amber-700", "bg-sky-100 text-sky-700", "bg-plum-100 text-plum-700", "bg-leaf-100 text-leaf-700"];

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  const tone = palette[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % palette.length];
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-pill text-xs font-bold", tone, className)} aria-hidden>
      {initials}
    </span>
  );
}
