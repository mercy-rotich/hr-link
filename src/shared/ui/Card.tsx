import { cn } from "../lib/cn";

export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("rounded-panel border border-line bg-surface shadow-card", className)} {...props} />;
}

type HeaderProps = { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string; as?: "h2" | "h3" };

export function CardHeader({ title, description, action, className, as: Heading = "h2" }: HeaderProps) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4", className)}>
      <div className="min-w-0">
        <Heading className="font-display text-lg font-semibold text-ink">{title}</Heading>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export function CardBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("p-5", className)} {...props} />;
}
