import { cn } from "../lib/cn";

type FieldProps = {
  label: string;
  name: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: (props: { id: string; name: string; "aria-invalid"?: boolean; "aria-describedby"?: string; required?: boolean }) => React.ReactNode;
};

/** Label + control + hint + error, wired together for screen readers. */
export function Field({ label, name, hint, error, required, className, children }: FieldProps) {
  const id = `f-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {required && <span className="text-brick-700"> *</span>}
      </label>
      {children({ id, name, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, required })}
      {hint && !error && <p id={`${id}-hint`} className="text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-xs font-semibold text-brick-700">{error}</p>}
    </div>
  );
}

const control =
  "w-full rounded-control border border-line-strong bg-surface px-3 text-sm text-ink placeholder:text-muted/70 transition-colors hover:border-teal-600 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-200 aria-[invalid=true]:border-brick-700 aria-[invalid=true]:ring-brick-100 disabled:bg-sunken";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(control, "h-10 max-sm:h-12", className)} {...props} />;
}

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(control, "h-10 max-sm:h-12 pr-8", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-24 py-2", className)} {...props} />;
}
