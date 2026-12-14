import { Avatar } from "@/shared/ui";
import { formatDate } from "@/shared/lib/dates";
import type { LeaveRequest } from "../types";

export function AwayList({ rows, empty = "Everyone is in today." }: { rows: LeaveRequest[]; empty?: string }) {
  if (!rows.length) return <p className="px-5 py-4 text-sm text-muted">{empty}</p>;
  return (
    <ul className="max-h-80 divide-y divide-line overflow-y-auto">
      {rows.map((r) => (
        <li key={r.id} className="flex items-center gap-3 px-5 py-2.5">
          <Avatar name={r.name} className="size-8" />
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{r.name}</span><span className="block truncate text-xs text-muted">{r.type} leave · {r.branch}</span></span>
          <span className="shrink-0 text-xs text-muted">back after {formatDate(r.end_date)}</span>
        </li>
      ))}
    </ul>
  );
}
