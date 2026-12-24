import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";

import api from "@/lib/axios";

/**
 * Tabel input nilai massal: satu baris per karya (pondok/peserta + judul karya),
 * satu kolom per kriteria, dan kolom Nilai Akhir yang dihitung otomatis.
 * Setiap sel tersimpan sendiri saat keluar dari kolom isian (blur).
 */
export default function JudgeScoreTable({ rows = [], onSaved }) {
  const [draft, setDraft] = useState({}); // `${submissionId}:${criterionId}` -> teks isian
  const [nilaiAkhir, setNilaiAkhir] = useState({}); // submissionId -> nilai dari server
  const [status, setStatus] = useState({}); // submissionId -> "menyimpan" | "tersimpan"
  const timers = useRef({});

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  const nilaiSel = (row, kriteria) => {
    const kunci = `${row.id}:${kriteria.id}`;
    if (kunci in draft) return draft[kunci];
    return kriteria.nilai === null || kriteria.nilai === undefined ? "" : String(kriteria.nilai);
  };

  const totalBaris = (row) => {
    if (!row.criteria?.length) return null;
    let jumlah = 0;
    for (const k of row.criteria) {
      const teks = nilaiSel(row, k);
      if (teks === "" || teks === null || teks === undefined || Number.isNaN(Number(teks))) return null;
      jumlah += ((Number(teks) || 0) * (Number(k.bobot) || 0)) / 100;
    }
    return jumlah.toFixed(2);
  };

  const simpanSel = async (row, kriteria, teks) => {
    if (row.terkunci) return;

    const angka = teks === "" ? null : Number(teks);
    if (angka !== null && (Number.isNaN(angka) || angka < 0 || angka > 100)) {
      toast.error(`Nilai ${kriteria.nama} harus angka 0–100.`);
      return;
    }

    setStatus((prev) => ({ ...prev, [row.id]: "menyimpan" }));
    try {
      const res = await api.post("/judge/assessment-criteria", {
        submission_id: row.id,
        criteria: [{ criterion_id: kriteria.id, nilai: angka }],
      });

      setNilaiAkhir((prev) => ({ ...prev, [row.id]: res?.data?.data?.nilai ?? null }));
      // Simpan nilai yang baru diterima sebagai isian lokal agar tidak berkedip
      // menunggu daftar dimuat ulang.
      setDraft((prev) => ({
        ...prev,
        [`${row.id}:${kriteria.id}`]: angka === null ? "" : String(angka),
      }));
      setStatus((prev) => ({ ...prev, [row.id]: "tersimpan" }));
      clearTimeout(timers.current[row.id]);
      timers.current[row.id] = setTimeout(
        () => setStatus((prev) => ({ ...prev, [row.id]: "" })),
        2000,
      );
      onSaved?.();
    } catch (err) {
      setStatus((prev) => ({ ...prev, [row.id]: "" }));
      toast.error(err?.response?.data?.message || "Gagal menyimpan nilai");
    }
  };

  const kolomKriteria = useMemo(() => rows[0]?.criteria || [], [rows]);

  if (rows.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3">No</th>
            <th className="px-4 py-3">Pondok / Peserta</th>
            <th className="px-4 py-3">Karya</th>
            {kolomKriteria.map((k) => (
              <th key={k.id} className="px-3 py-3 text-center">
                {k.nama}
                <span className="block font-normal normal-case text-slate-500">{k.bobot}%</span>
              </th>
            ))}
            <th className="px-3 py-3 text-center">Nilai Akhir</th>
            <th className="px-3 py-3 text-center">Status</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {rows.map((row, index) => {
            const total = totalBaris(row);
            const akhir = nilaiAkhir[row.id] !== undefined ? nilaiAkhir[row.id] : row.nilai;

            return (
              <tr key={row.id} className="align-top">
                <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{row.participant}</p>
                  <p className="text-xs text-slate-500">{row.event}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="max-w-[240px] font-medium text-slate-800">{row.judul_karya}</p>
                </td>

                {row.criteria?.map((k) => (
                  <td key={k.id} className="px-2 py-2">
                    <input aria-label={`${k.nama}, ${row.judul_karya}`}
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      inputMode="decimal"
                      data-auto-score="1"
                      disabled={row.terkunci}
                      value={nilaiSel(row, k)}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, [`${row.id}:${k.id}`]: e.target.value }))
                      }
                      onBlur={(e) => simpanSel(row, k, e.target.value)}
                      className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 text-center text-sm focus:border-emerald-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
                    />
                  </td>
                ))}

                <td className="px-3 py-3 text-center">
                  <span className="inline-flex min-w-[56px] justify-center rounded-lg bg-emerald-50 px-2 py-1 font-bold text-emerald-700">
                    {akhir !== null && akhir !== undefined ? Number(akhir).toFixed(2) : total ?? "-"}
                  </span>
                </td>

                <td className="px-3 py-3 text-center">
                  {row.terkunci ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                      <Lock size={12} /> Terkunci
                    </span>
                  ) : status[row.id] === "menyimpan" ? (
                    <Loader2 size={14} className="mx-auto animate-spin text-slate-500" />
                  ) : status[row.id] === "tersimpan" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Check size={12} /> Tersimpan
                    </span>
                  ) : row.sudah_dinilai ? (
                    <span className="text-xs font-semibold text-emerald-700">Lengkap</span>
                  ) : row.criteria?.some((k) => nilaiSel(row, k) !== "") ? (
                    <span className="text-xs font-semibold text-slate-500">Draft</span>
                  ) : (
                    <span className="text-xs text-slate-500">Belum</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
