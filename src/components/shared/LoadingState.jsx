import LoadingDots from "./LoadingDots";
import { Skeleton, SkeletonList, SkeletonTable } from "./Skeleton";

const KOTAK = "rounded-2xl border border-slate-200 bg-white p-4 sm:p-6";

function Kepala() {
  return (
    <div className={`${KOTAK} space-y-3`}>
      <Skeleton className="h-6 w-48 max-w-full" />
      <Skeleton className="h-3.5 w-80 max-w-full" />
    </div>
  );
}

function Kartu() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className={`${KOTAK} space-y-4`}>
          <div className="flex items-start gap-3">
            <Skeleton className="h-11 w-11 shrink-0" />
            <div className="min-w-0 flex-1 space-y-2 pt-1">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-10 w-28" />
        </div>
      ))}
    </div>
  );
}

function Detail() {
  return (
    <div className={`${KOTAK} space-y-6`}>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-40 max-w-full" />
          </div>
        ))}
      </div>
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-11 w-40" />
    </div>
  );
}

function Form() {
  return (
    <div className={`${KOTAK} space-y-5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
      <Skeleton className="h-11 w-36" />
    </div>
  );
}

function Tiket() {
  return (
    <div className={`${KOTAK} mx-auto flex w-full max-w-4xl flex-col items-center gap-6 sm:flex-row`}>
      <Skeleton className="h-60 w-60 shrink-0" />
      <div className="w-full space-y-4">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

const BENTUK = {
  kartu: Kartu,
  detail: Detail,
  form: Form,
  tiket: Tiket,
  tabel: () => <SkeletonTable rows={6} className={KOTAK} />,
  daftar: () => <SkeletonList rows={5} className={KOTAK} />,
};

/**
 * Tampilan saat data pertama kali dimuat. `bentuk` mengikuti isi halaman
 * supaya tata letak tidak melompat ketika data datang; tanpa `bentuk` yang
 * tampil hanya penanda kecil (dipakai saat menyiapkan sertifikat/PDF).
 */
export default function LoadingState({
  label = "Memuat data…",
  className = "",
  compact = false,
  bentuk,
}) {
  const Isi = BENTUK[bentuk];

  if (Isi) {
    return (
      <div role="status" className={`w-full space-y-6 ${className}`}>
        <span className="sr-only">{label}</span>
        <div aria-hidden="true" className="space-y-6">
          {!compact && bentuk !== "tiket" ? <Kepala /> : null}
          <Isi />
        </div>
      </div>
    );
  }

  return (
    <div className={`grid w-full place-items-center ${compact ? "py-12" : "min-h-[50vh] py-16"} ${className}`}>
      <div role="status" className="mx-4 flex max-w-full flex-wrap items-center justify-center gap-3 rounded-2xl border border-green-900/10 bg-green-50 px-4 py-3 text-center">
        <LoadingDots />
        <p className="text-sm font-semibold text-green-800">{label}</p>
      </div>
    </div>
  );
}
