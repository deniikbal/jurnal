import { Skeleton } from "@/components/ui/skeleton"

export default function JurnalLoading() {
  return (
    <div
      className="mx-auto flex w-full max-w-6xl flex-col gap-5 pt-2 pb-4"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">Memuat data jurnal…</span>

      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <Skeleton className="size-1.5 rounded-[1px]" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-6 w-72 max-w-full" />
        </div>
        <Skeleton className="h-3.5 w-32" />
      </div>

      {/* Tab */}
      <div className="space-y-2.5">
        <div className="flex gap-6">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-20" />
        </div>
        <Skeleton className="h-px w-full" />
      </div>

      {/* Kartu pilih tanggal */}
      <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-7 w-24 rounded-lg" />
          <Skeleton className="h-4 w-14" />
          <Skeleton className="ml-auto h-4 w-16" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="mt-4 h-px w-full" />
        <div className="mt-3 grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg sm:h-[70px]" />
          ))}
        </div>
      </div>

      {/* Kartu sesi */}
      <div className="rounded-xl border border-border bg-card">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b border-border px-4 py-4 last:border-b-0 sm:px-6"
          >
            <Skeleton className="h-8 w-14" />
            <Skeleton className="h-5 w-14 rounded-full" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="hidden h-4 w-40 lg:block" />
            <div className="ml-auto flex items-center gap-2">
              <Skeleton className="hidden h-8 w-16 sm:block" />
              <Skeleton className="hidden h-8 w-14 sm:block" />
              <Skeleton className="hidden h-8 w-12 sm:block" />
              <Skeleton className="h-11 w-24 sm:hidden" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
