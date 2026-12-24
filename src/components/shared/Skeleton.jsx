/**
 * Placeholder loading (skeleton) — pola Vercel/Linear: lebih halus daripada
 * spinner karena menjaga tata letak tetap stabil (tanpa "pop" setelah data
 * masuk).
 *
 * Animasi shimmer & guard `prefers-reduced-motion` ada di `index.css` (.skeleton).
 */

export function Skeleton({ className = "" }) {
  return <div className={`skeleton rounded-xl ${className}`} />;
}

/** Baris tabel palsu (dipakai di dalam <table><tbody> atau div grid). */
export function SkeletonTable({ rows = 5, cols = 4, className = "" }) {
  return (
    <div className={`space-y-3 ${className}`} aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          {Array.from({ length: cols }).map((__, j) => (
            <Skeleton
              key={j}
              className={`h-4 ${j === 0 ? "w-1/4 flex-[2]" : "flex-1"}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Grid kartu palsu — untuk baris StatCard / kartu ringkasan. */
export function SkeletonCardGrid({
  count = 4,
  grid = "grid gap-6 md:grid-cols-2 xl:grid-cols-4",
  className = "",
}) {
  return (
    <div className={`${grid} ${className}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl bg-white/70 p-4 sm:p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-12 w-12 rounded-2xl" />
          </div>
          <Skeleton className="mt-5 h-9 w-24" />
          <Skeleton className="mt-3 h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

/** Daftar baris palsu (ikon/avatar + 2 baris teks) — untuk feed aktivitas. */
export function SkeletonList({ rows = 4, className = "" }) {
  return (
    <div className={`space-y-5 ${className}`} aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-start gap-3">
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
