import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { cn } from "../lib/cn";

const tones = {
  success: { cls: "border-leaf-700/30 bg-leaf-100 text-leaf-700", Icon: CircleCheck },
  info: { cls: "border-sky-700/30 bg-sky-100 text-sky-700", Icon: Info },
  warning: { cls: "border-amber-700/30 bg-amber-100 text-amber-700", Icon: CircleAlert },
  danger: { cls: "border-brick-700/30 bg-brick-100 text-brick-700", Icon: CircleAlert },
};

export function Notice({ tone = "info", children, className }: { tone?: keyof typeof tones; children: React.ReactNode; className?: string }) {
  const { cls, Icon } = tones[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("flex items-start gap-2.5 rounded-control border px-4 py-3 text-sm font-medium animate-rise", cls, className)}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
