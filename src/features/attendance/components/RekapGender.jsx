import { barisGender } from "../rekapGender";

/**
 * Kehadiran putra/putri dari peserta lunas. `ringkas` untuk kartu daftar event,
 * bawaan untuk halaman detail (dengan bilah persentase).
 */
export default function RekapGender({ gender, ringkas = false }) {
  const baris = barisGender(gender);
  if (baris.length === 0) return null;

  if (ringkas) {
    return (
      <p className="mt-1 text-right text-xs text-slate-600">
        {baris
          .map((b) => `${b.label} ${b.hadir}/${b.pendaftar}${b.persen === null ? "" : ` (${b.persen}%)`}`)
          .join(" · ")}
      </p>
    );
  }

  return (
    <dl className="space-y-4">
      {baris.map((b) => (
        <div key={b.kunci}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
            <dt className="font-semibold text-slate-900">{b.label}</dt>
            <dd className="text-slate-700">
              <span className="font-semibold text-slate-900">{b.hadir}</span> hadir dari{" "}
              {b.pendaftar} peserta lunas
              {b.persen !== null && <span className="font-semibold text-emerald-800"> · {b.persen}%</span>}
            </dd>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
            role="img"
            aria-label={`${b.label}: ${b.persen ?? 0} persen hadir`}
          >
            <div className="h-full rounded-full bg-emerald-700" style={{ width: `${b.persen ?? 0}%` }} />
          </div>
        </div>
      ))}
    </dl>
  );
}
