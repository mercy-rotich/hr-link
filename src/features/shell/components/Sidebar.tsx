"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3, Briefcase, CalendarDays, GraduationCap, LayoutDashboard, Menu, Settings, Star, UserRound, Users, Wallet, X,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { Logo } from "./Logo";

const NAV = [
  { group: "Overview", items: [
    { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { href: "/me", label: "My HR", Icon: UserRound },
  ] },
  { group: "People", items: [
    { href: "/employees", label: "Employees", Icon: Users },
    { href: "/leave", label: "Leave", Icon: CalendarDays },
    { href: "/performance", label: "Performance", Icon: Star },
    { href: "/training", label: "Training", Icon: GraduationCap },
    { href: "/recruitment", label: "Recruitment", Icon: Briefcase },
  ] },
  { group: "Money & insight", items: [
    { href: "/payroll", label: "Payroll", Icon: Wallet },
    { href: "/reports", label: "Reports", Icon: BarChart3 },
    { href: "/settings", label: "Settings", Icon: Settings },
  ] },
];

type Props = { allowed: string[]; badges: Record<string, number> };

export function Sidebar({ allowed, badges }: Props) {
  const pathname = usePathname();
  // The menu remembers which page it was opened on, so navigating closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean | ((o: boolean) => boolean)) => setOpenOn((typeof next === "function" ? next(open) : next) ? pathname : null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const nav = (
    <nav aria-label="Main" className="flex flex-col gap-6">
      {NAV.map((g) => {
        const items = g.items.filter((i) => allowed.includes(i.href));
        if (!items.length) return null;
        return (
          <div key={g.group}>
            <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-teal-200/80">{g.group}</p>
            <ul className="flex flex-col gap-0.5">
              {items.map(({ href, label, Icon }) => {
                const active = pathname === href || pathname.startsWith(href + "/");
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex h-10 items-center gap-3 rounded-control px-3 text-sm font-semibold transition-colors max-lg:h-12",
                        active ? "bg-white/12 text-white" : "text-teal-100 hover:bg-white/8 hover:text-white",
                      )}
                    >
                      {active && <span aria-hidden className="absolute inset-y-2 left-0 w-1 rounded-pill bg-amber-500" />}
                      <Icon className="size-[18px]" aria-hidden />
                      <span className="flex-1">{label}</span>
                      {badges[href] ? (
                        <span className="rounded-pill bg-amber-500 px-1.5 text-xs font-bold text-teal-950 tabular" aria-label={`${badges[href]} waiting`}>{badges[href]}</span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-teal-900 px-4 lg:hidden">
        <Logo inverted />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid size-11 place-items-center rounded-control text-white hover:bg-white/10"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && <div className="fixed inset-0 z-30 bg-teal-950/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <aside
        id="mobile-nav"
        className={cn(
          "no-print fixed inset-y-0 left-0 z-40 flex w-72 flex-col gap-8 overflow-y-auto bg-teal-900 px-4 pb-6 pt-5 transition-transform duration-200 lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:translate-x-0",
          open ? "translate-x-0 shadow-pop" : "-translate-x-full",
        )}
      >
        <Link href="/dashboard" className="rounded-control px-2 max-lg:hidden" aria-label="HR-Link home">
          <Logo inverted />
        </Link>
        {nav}
      </aside>
    </>
  );
}
