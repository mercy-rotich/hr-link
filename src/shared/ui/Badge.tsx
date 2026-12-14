import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

const badge = cva("inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", {
  variants: {
    tone: {
      neutral: "bg-sunken text-muted",
      accent: "bg-teal-100 text-teal-800",
      success: "bg-leaf-100 text-leaf-700",
      warning: "bg-amber-100 text-amber-700",
      danger: "bg-brick-100 text-brick-700",
      info: "bg-sky-100 text-sky-700",
      plum: "bg-plum-100 text-plum-700",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export type BadgeTone = NonNullable<VariantProps<typeof badge>["tone"]>;

export function Badge({ tone, className, children }: { tone?: BadgeTone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn(badge({ tone }), className)}>
      <span className="size-1.5 rounded-pill bg-current" aria-hidden />
      {children}
    </span>
  );
}
