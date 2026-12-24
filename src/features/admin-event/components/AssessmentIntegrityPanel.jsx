import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import {
  getAssessmentIntegrity,
  repairAssessmentIntegrity,
} from "../api/eventCriteriaApi";

const STATUS = {
  kurang_detail: {
    label: "Detail kurang",
    warna: "bg-rose-100 text-rose-800",
    pesan: "Sebagian nilai kriteria hilang. Minta juri membuka karyanya lalu simpan ulang.",
  },
  selisih: {
    label: "Nilai menyimpang",
    warna: "bg-amber-100 text-amber-800",
    pesan: "Nilai tersimpan tidak sama dengan hitungan bobot terbaru.",
  },
};

export default function AssessmentIntegrityPanel({ eventId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fixing, setFixing] = useState(false);
  const [error, setError] = useState(null);

  const muat = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAssessmentIntegrity(eventId);
      setData(res?.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || "Gagal memeriksa integritas nilai.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    muat();
  }, [muat]);

  const hitungUlang = async () => {
    try {
      setFixing(true);
      const res = await repairAssessmentIntegrity(eventId);
      setData(res?.data || null);
      toast.success(res?.message || "Nilai dihitung ulang.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menghitung ulang nilai.");
    } finally {
      setFixing(false);
    }
  };

  const ringkasan = data?.ringkasan || {};
  const bermasalah = Array.isArray(data?.penilaian) ? data.penilaian : [];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <ShieldCheck size={12} /> Pemeriksaan nilai
          </span>
          <h2 className="mt-3 text-xl font-bold text-slate-900">Integritas Nilai Juri</h2>
          <p className="mt-1 max-w-xl text-sm text-slate-500">
            Mendeteksi penilaian yang detail kriterianya hilang atau nilainya tidak lagi cocok
            dengan bobot kriteria terbaru.
          </p>
        </div>

        <button
          type="button"
          onClick={muat}
          disabled={loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} /> Periksa ulang
        </button>
      </div>

      {loading && <p className="mt-6 text-sm text-slate-400">Memeriksa penilaian…</p>}

      {!loading && error && (
        <p className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}

      {!loading && !error && data && (
        <>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
              {ringkasan.total_penilaian ?? 0} penilaian diperiksa
            </span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
              {ringkasan.lengkap ?? 0} lengkap
            </span>
            <span className="rounded-full bg-rose-100 px-3 py-1 text-rose-800">
              {ringkasan.kurang_detail ?? 0} detail kurang
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">
              {ringkasan.selisih ?? 0} nilai menyimpang
            </span>
            {(ringkasan.nilai_total ?? 0) > 0 && (
              <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-800">
                {ringkasan.nilai_total} nilai total (input Excel)
              </span>
            )}
          </div>

          {bermasalah.length === 0 ? (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <p>Semua penilaian lengkap dan sesuai bobot kriteria saat ini.</p>
            </div>
          ) : (
            <>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[760px]">
                  <thead>
                    <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3">Karya</th>
                      <th className="px-4 py-3">Juri</th>
                      <th className="px-4 py-3 text-right">Nilai</th>
                      <th className="px-4 py-3 text-right">Hitungan</th>
                      <th className="px-4 py-3 text-center">Detail</th>
                      <th className="px-4 py-3">Masalah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bermasalah.map((item) => {
                      const status = STATUS[item.status] || { label: item.status, warna: "bg-slate-100 text-slate-600", pesan: "" };

                      return (
                        <tr key={item.id} className="border-t border-slate-100 align-top">
                          <td className="px-4 py-3">
                            <span className="block font-medium text-slate-900">{item.judul_karya}</span>
                            <span className="block text-xs text-slate-500">{item.peserta}</span>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">{item.juri}</td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-800">
                            {item.nilai ?? "—"}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-600">
                            {item.nilai_hitung ?? "—"}
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-slate-600">
                            {item.detail_terisi}/{item.kriteria_total}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${status.warna}`}>
                              {status.label}
                            </span>
                            <span className="mt-1 block text-xs text-slate-500">{status.pesan}</span>
                            {item.kriteria_hilang?.length > 0 && (
                              <span className="mt-1 block text-xs text-rose-700">
                                Belum ada nilai: {item.kriteria_hilang.join(", ")}
                              </span>
                            )}
                            {item.terkunci && (
                              <span className="mt-1 block text-xs text-slate-400">
                                Nilai terkunci — buka kunci dulu agar juri bisa menyimpan ulang.
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2 text-xs text-slate-500">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-500" />
                  “Nilai menyimpang” bisa dihitung ulang otomatis. “Detail kurang” harus dinilai
                  ulang oleh juri karena nilai per kriterianya sudah tidak ada.
                </p>
                <button
                  type="button"
                  onClick={hitungUlang}
                  disabled={fixing || !(ringkasan.selisih > 0)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw size={15} className={fixing ? "animate-spin" : ""} />
                  Hitung ulang nilai menyimpang
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
