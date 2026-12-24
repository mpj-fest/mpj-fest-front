import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { History, Search, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";

import { auditLogApi } from "../api/auditLogApi";
import LoadingState from "@/components/shared/LoadingState";
import ListEmpty from "@/components/shared/ListEmpty";

/**
 * Jejak audit sistem (activity_log).
 *
 * Catatan ini sudah lama ditulis di banyak tempat tapi tidak pernah bisa
 * dilihat panitia — halaman ini membukanya, dengan pencarian + filter.
 */
export default function AuditLogPage() {
  const [q, setQ] = useState("");
  const [logName, setLogName] = useState("");
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");
  const [halaman, setHalaman] = useState(1);
  const [cari, setCari] = useState(""); // yang benar-benar dikirim (di-submit)

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["audit-log", cari, logName, dari, sampai, halaman],
    queryFn: () =>
      auditLogApi.list({ q: cari, log_name: logName, from: dari, to: sampai, page: halaman, per_page: 25 }),
  });

  const entri = data?.data || [];
  const meta = data?.meta || {};
  const pilihan = data?.pilihan || {};

  const terapkan = (e) => {
    e?.preventDefault?.();
    setHalaman(1);
    setCari(q.trim());
  };

  const reset = () => {
    setQ("");
    setCari("");
    setLogName("");
    setDari("");
    setSampai("");
    setHalaman(1);
  };

  const kolom =
    "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <History size={22} className="text-[#2a7d4b]" />
            Jejak Audit
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Riwayat tindakan di sistem: login, klaim akun, verifikasi, perubahan data.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
          Muat ulang
        </button>
      </div>

      {/* Filter */}
      <form onSubmit={terapkan} className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label htmlFor="audit-log-q" className="text-xs font-semibold text-slate-600">Kata kunci</label>
            <div className="relative">
              <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input id="audit-log-q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="mis. verifikasi, klaim, login"
                className={kolom}
              />
            </div>
          </div>

          <div>
            <label htmlFor="audit-log-logname" className="text-xs font-semibold text-slate-600">Jenis</label>
            <select id="audit-log-logname" value={logName} onChange={(e) => { setLogName(e.target.value); setHalaman(1); }} className={kolom}>
              <option value="">Semua</option>
              {(pilihan.log_name || []).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="audit-log-dari" className="text-xs font-semibold text-slate-600">Dari tanggal</label>
            <input id="audit-log-dari" type="date" value={dari} onChange={(e) => { setDari(e.target.value); setHalaman(1); }} className={kolom} />
          </div>

          <div>
            <label htmlFor="audit-log-sampai" className="text-xs font-semibold text-slate-600">Sampai tanggal</label>
            <input id="audit-log-sampai" type="date" value={sampai} onChange={(e) => { setSampai(e.target.value); setHalaman(1); }} className={kolom} />
          </div>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
          >
            <Search size={15} />
            Cari
          </button>

          <button
            type="button"
            onClick={reset}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Bersihkan
          </button>
        </div>
      </form>

      {/* Hasil */}
      {isLoading ? (
        <LoadingState bentuk="daftar" compact label="Memuat jejak audit…" />
      ) : entri.length === 0 ? (
        <ListEmpty
          title="Tidak ada catatan"
          description="Coba ubah kata kunci atau rentang tanggal."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-100">
            {entri.map((e) => (
              <li key={e.id} className="p-4 hover:bg-slate-50/60">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800">{e.description}</p>
                  <span className="text-xs text-slate-500">{e.waktu_lokal}</span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span>
                    Pelaku:{" "}
                    <strong className="text-slate-600">
                      {e.pelaku ? `${e.pelaku.nama} (${e.pelaku.role})` : "sistem"}
                    </strong>
                  </span>

                  <span>
                    Jenis: <strong className="text-slate-600">{e.log_name || "-"}</strong>
                  </span>

                  {e.subjek && (
                    <span>
                      Objek: <strong className="text-slate-600">{e.subjek.tipe} #{e.subjek.id}</strong>
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Paginasi */}
      {meta.halaman_total > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Halaman {meta.halaman} dari {meta.halaman_total} · {meta.total} catatan
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={meta.halaman <= 1}
              onClick={() => setHalaman((h) => Math.max(1, h - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 disabled:opacity-40"
            >
              <ChevronLeft size={14} /> Sebelumnya
            </button>

            <button
              type="button"
              disabled={meta.halaman >= meta.halaman_total}
              onClick={() => setHalaman((h) => h + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 disabled:opacity-40"
            >
              Berikutnya <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
