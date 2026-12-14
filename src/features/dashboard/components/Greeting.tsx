import { formatDate, todayISO } from "@/shared/lib/dates";

function partOfDay() {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Nairobi" }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export function Greeting({ firstName, subtitle }: { firstName: string; subtitle: string }) {
  return (
    <header className="animate-rise">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">{formatDate(todayISO())}</p>
      <h1 className="mt-1 font-display text-[clamp(1.8rem,1.3rem+2vw,2.8rem)] font-semibold leading-tight text-ink">{partOfDay()}, {firstName}.</h1>
      <p className="mt-1 text-sm text-muted">{subtitle}</p>
    </header>
  );
}
