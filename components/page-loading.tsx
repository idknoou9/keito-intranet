export function PageLoading() {
  return (
    <div className="space-y-4">
      <div className="h-6 w-40 animate-pulse rounded-full bg-slate-200" />
      <div className="h-10 w-72 animate-pulse rounded-xl bg-slate-200" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl border border-[var(--brand-stroke)] bg-white" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-[var(--brand-stroke)] bg-white" />
    </div>
  );
}
