import { Logo } from "./Logo";

/** The sign-in hero: brand, promise and three proof points. */
export function BrandPanel() {
  return (
    <section className="relative isolate overflow-hidden bg-teal-900 px-6 py-10 text-white sm:px-12 lg:py-14">
      <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-[28rem] rounded-pill bg-teal-700/50 blur-3xl" />
      <div aria-hidden className="absolute -bottom-32 -left-20 -z-10 size-[24rem] rounded-pill bg-amber-500/20 blur-3xl" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.07] [background-image:radial-gradient(var(--color-white)_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="flex h-full flex-col justify-between gap-10">
        <Logo inverted />
        <div className="max-w-lg">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-200">Tumaini SACCO Ltd · People Office</p>
          <h2 className="mt-3 font-display text-[clamp(2rem,1.4rem+2.6vw,3.4rem)] font-semibold leading-[1.05]">
            Every colleague, every payslip, <em className="text-amber-500 not-italic">one place.</em>
          </h2>
          <p className="mt-4 max-w-md text-teal-100">
            Payroll with PAYE, NSSF, SHIF and Housing Levy worked out for you. Leave approved in hours, not days. Records kept safe under the Data Protection Act, 2019.
          </p>
        </div>
        <dl className="grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6 max-lg:hidden">
          {[["250", "staff across 6 branches"], ["< 24 h", "leave approval target"], ["0", "manual payroll sheets"]].map(([v, l]) => (
            <div key={l}>
              <dt className="sr-only">{l}</dt>
              <dd className="font-display text-2xl font-semibold">{v}</dd>
              <dd className="text-xs text-teal-200">{l}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
