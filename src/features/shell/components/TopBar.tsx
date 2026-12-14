import { LogOut } from "lucide-react";
import { Avatar } from "@/shared/ui";
import { ROLE_LABEL, type SessionUser } from "@/core/auth";
import { signOut } from "@/features/auth";

export function TopBar({ user }: { user: SessionUser }) {
  return (
    <div className="no-print flex items-center justify-end gap-3 border-b border-line bg-canvas/80 px-5 py-3 backdrop-blur sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={user.name} />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
          <p className="truncate text-xs text-muted">{ROLE_LABEL[user.role]} · {user.branchName}</p>
        </div>
      </div>
      <form action={signOut}>
        <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-control px-3 text-sm font-semibold text-muted hover:bg-sunken hover:text-ink max-sm:h-11" aria-label="Sign out">
          <LogOut className="size-4" aria-hidden />
          <span className="max-sm:hidden">Sign out</span>
        </button>
      </form>
    </div>
  );
}
