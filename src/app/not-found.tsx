import { ButtonLink } from "@/shared/ui";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-display text-6xl font-semibold text-teal-700">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink">We couldn&apos;t find that page</h1>
        <p className="mt-1 text-sm text-muted">The record may have been removed, or the link is wrong.</p>
        <ButtonLink href="/dashboard" className="mt-6">Back to dashboard</ButtonLink>
      </div>
    </main>
  );
}
