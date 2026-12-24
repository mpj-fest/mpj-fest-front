import { Tag } from "lucide-react";

import { formatRupiah } from "@/lib/format";
import {
  catatanGelombangBerikut,
  catatanKuota,
  hargaBerlaku,
  hargaCoret,
  labelHarga,
} from "@/lib/hargaTiket";

/**
 * Blok harga tiket. Satu komponen untuk kartu event, halaman detail, dan
 * ringkasan checkout supaya tarif yang sama tidak pernah tampil beda.
 *
 * `variant`:
 *  - "card"   → ringkas untuk kartu di daftar event / landing
 *  - "detail" → label lengkap + catatan kuota & gelombang berikutnya
 */
export default function HargaTiket({ event, variant = "card", className = "" }) {
  if (!event) return null;

  const harga = hargaBerlaku(event);
  const coret = hargaCoret(event);
  const satuan = event?.jenis === "lomba" ? "entry" : "peserta";
  const kuota = variant === "detail" ? catatanKuota(event) : null;
  const berikut = catatanGelombangBerikut(event);

  if (!harga) {
    return (
      <div className={className}>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Biaya Pendaftaran
        </p>
        <p className="text-sm font-bold text-green-700">Gratis</p>
      </div>
    );
  }

  return (
    <div className={className}>
      <p
        className={`flex items-center gap-1.5 font-semibold text-slate-500 ${
          variant === "detail" ? "text-sm" : "text-[11px] uppercase tracking-wider"
        }`}
      >
        <Tag size={variant === "detail" ? 14 : 11} className="shrink-0" />
        {labelHarga(event.harga_info, event.jenis)}
      </p>

      <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
        {coret ? (
          <span className="text-sm font-medium text-slate-500 line-through">
            {formatRupiah(coret)}
          </span>
        ) : null}

        <span
          className={
            variant === "detail"
              ? "text-2xl font-black text-green-700"
              : "text-sm font-bold text-green-700"
          }
        >
          {formatRupiah(harga)}
          <span className="text-xs font-semibold text-green-600">/{satuan}</span>
        </span>
      </p>

      {kuota && (
        <p className="mt-1 text-[11px] font-medium text-slate-500">{kuota}</p>
      )}

      {berikut && (
        <p className="mt-0.5 text-[11px] text-slate-500">{berikut}</p>
      )}
    </div>
  );
}
