export default function LeadsTableSkeleton() {
  return (
    <main className="p-4 sm:p-5 lg:p-6">
      <div className="mb-4 h-4 w-36 animate-pulse rounded bg-slate-200" />
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="h-10 w-full max-w-xs animate-pulse rounded-lg bg-slate-100" />
          <div className="flex gap-2">
            <div className="h-10 w-28 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-10 w-24 animate-pulse rounded-lg bg-[#4236FB]/20" />
          </div>
        </div>
        <div className="space-y-2">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>
    </main>
  );
}
