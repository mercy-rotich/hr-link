export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-64 animate-pulse rounded-control bg-sunken" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-32 animate-pulse rounded-panel bg-sunken" />)}
      </div>
      <div className="h-80 animate-pulse rounded-panel bg-sunken" />
    </div>
  );
}
