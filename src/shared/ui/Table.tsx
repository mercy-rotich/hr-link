import { cn } from "../lib/cn";

/** Scroll container: tables scroll sideways on small screens with the first column pinned. */
export function TableWrap({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("overflow-x-auto", className)} {...props} />;
}

export function Table({ className, ...props }: React.ComponentProps<"table">) {
  return <table className={cn("w-full min-w-[640px] border-collapse text-left text-sm", className)} {...props} />;
}

export function Th({ className, sticky, numeric, ...props }: React.ComponentProps<"th"> & { sticky?: boolean; numeric?: boolean }) {
  return (
    <th
      scope="col"
      className={cn(
        "border-b border-line bg-sunken px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-muted",
        sticky && "sticky left-0 z-10",
        numeric && "text-right",
        className,
      )}
      {...props}
    />
  );
}

export function Td({ className, sticky, numeric, ...props }: React.ComponentProps<"td"> & { sticky?: boolean; numeric?: boolean }) {
  return (
    <td
      className={cn(
        "border-b border-line px-4 py-3 align-middle text-ink",
        sticky && "sticky left-0 z-10 bg-surface",
        numeric && "text-right tabular",
        className,
      )}
      {...props}
    />
  );
}

export function Tr({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr className={cn("transition-colors hover:bg-teal-50/60 [&:hover>td]:bg-teal-50/60", className)} {...props} />;
}
