import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, Search, Sparkles, Table2 } from "lucide-react";

import { useJudgeSubmissions } from "../hooks/useJudgeSubmissions";
import SubmissionCard from "../components/SubmissionCard";
import JudgeScoreTable from "../components/JudgeScoreTable";
import LoadingState from "@/components/shared/LoadingState";

const PER_HALAMAN = 12;

export default function JudgeSubmissionsPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [tampilan, setTampilan] = useState("tabel"); // "tabel" | "kartu"

  // Pencarian ke server dengan jeda singkat agar tidak memuat di tiap ketikan.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [filterStatus]);

  const params = useMemo(
    () => ({
      page,
      per_page: PER_HALAMAN,
      ...(query ? { q: query } : {}),
      ...(filterStatus !== "all" ? { status: filterStatus } : {}),
    }),
    [page, query, filterStatus],
  );

  const { data, isLoading, isFetching, refetch } = useJudgeSubmissions(params);

  const submissions = data?.data || [];
  const meta = data?.meta || null;
  const halaman = meta?.current_page ?? page;
  const halamanTerakhir = meta?.last_page ?? 1;
  const total = meta?.total ?? submissions.length;

  if (isLoading) {
    return <LoadingState label="Memuat karya…" />;
  }

  return (
    <div className="space-y-8">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={12} />
            Judge Dashboard
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Penilaian Karya</h1>

          <p className="mt-2 text-slate-500">
            Isi nilai per kriteria dalam satu tabel — nilai akhir dihitung otomatis
          </p>
        </div>
      </div>

      {/* FILTER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              placeholder="Cari karya, peserta, atau event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
          >
            <option value="all">Semua</option>
            <option value="pending">Belum Dinilai</option>
            <option value="done">Sudah Dinilai</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 p-1">
            <button
              type="button"
              onClick={() => setTampilan("tabel")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                tampilan === "tabel" ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Table2 size={15} /> Tabel Nilai
            </button>
            <button
              type="button"
              onClick={() => setTampilan("kartu")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                tampilan === "kartu" ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <LayoutGrid size={15} /> Kartu Karya
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          {total} karya{query ? ` cocok dengan "${query}"` : ""}
          {isFetching ? " · memuat…" : ""}
        </p>
      </div>

      {/* EMPTY */}
      {submissions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center">
          <Sparkles size={40} className="mx-auto text-slate-400" />

          <h3 className="mt-4 text-lg font-semibold text-slate-900">Tidak ada data</h3>

          <p className="mt-1 text-slate-500">Belum ada submission yang sesuai filter</p>
        </div>
      ) : (
        <>
          {tampilan === "tabel" ? (
            <JudgeScoreTable rows={submissions} onSaved={() => refetch()} />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {submissions.map((item) => (
                <SubmissionCard key={item.id} submission={item} />
              ))}
            </div>
          )}

          {/* PAGINATION */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <p className="text-sm text-slate-600">
              Halaman <span className="font-semibold text-slate-800">{halaman}</span> dari{" "}
              <span className="font-semibold text-slate-800">{halamanTerakhir}</span> · {total} karya
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={halaman <= 1 || isFetching}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} /> Sebelumnya
              </button>

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(halamanTerakhir, p + 1))}
                disabled={halaman >= halamanTerakhir || isFetching}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
