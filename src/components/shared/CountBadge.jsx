/**
 * Lencana jumlah untuk judul daftar.
 *
 * Menggantikan penulisan angka di dalam teks judul seperti "Daftar Kegiatan (2)"
 * yang terbaca seperti catatan tambahan, bukan informasi. Lencana ini juga
 * membuat jumlah menonjol saat daftar berisi banyak item.
 */
const NADA = {
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-100",
  putih: "bg-white text-slate-700 ring-slate-200",
};

export default function CountBadge({
  value = 0,
  satuan = "item",
  tone = "emerald",
  className = "",
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ring-1 ${
        NADA[tone] ?? NADA.emerald
      } ${className}`}
    >
      {value}
      {satuan ? <span className="font-semibold opacity-80">{satuan}</span> : null}
    </span>
  );
}
