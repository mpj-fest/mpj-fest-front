import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Download, MessageSquareText, RefreshCw, Search, Star } from "lucide-react";
import { toast } from "sonner";

import { feedbackAdminApi } from "../api/feedbackAdminApi";
import LoadingState from "@/components/shared/LoadingState";
import ListEmpty from "@/components/shared/ListEmpty";
import DataTablePagination from "@/components/shared/DataTablePagination";

const waktu = (v) =>
  v
    ? new Date(v).toLocaleString("id-ID", {
        day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
      })
    : "-";

function Bintang({ nilai, ukuran = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${nilai} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          size={ukuran}
          className={n <= nilai ? "fill-[#e4b93a] text-[#c88f1e]" : "fill-transparent text-slate-300"}
        />
      ))}
    </span>
  );
}

/** Rata-rata + sebaran bintang 5 sampai 1 untuk satu aspek. */
function Sebaran({ judul, rata, sebaran, jumlah }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <p className="text-sm font-semibold text-slate-600">{judul}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-3xl font-bold text-slate-900">
          {rata != null ? rata.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) : "-"}
        </span>
        <span className="text-sm text-slate-500">dari 5</span>
      </p>

      <ul className="mt-3 space-y-1.5">
        {[5, 4, 3, 2, 1].map((n) => {
          const isi = sebaran?.[n] ?? 0;
          const persen = jumlah ? Math.round((isi / jumlah) * 100) : 0;
          return (
            <li key={n} className="flex items-center gap-2 text-xs text-slate-600">
              <span className="w-16 shrink-0 whitespace-nowrap">{n} bintang</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                <span className="block h-full rounded-full bg-[#e4b93a]" style={{ width: `${persen}%` }} />
              </span>
              <span className="w-16 shrink-0 whitespace-nowrap text-right tabular-nums">
                {isi} <span className="text-slate-500">({persen}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Monitoring kritik & saran peserta. Data masuk dari kartu ulasan di
 * dashboard peserta setelah tiketnya dipindai panitia.
 */
export default function KritikSaranPage() {
  const [festivalId, setFestivalId] = useState("");
  const [rating, setRating] = useState("");
  const [hanyaSaran, setHanyaSaran] = useState(false);
  const [ketik, setKetik] = useState("");
  const [cari, setCari] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [mengunduh, setMengunduh] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setCari(ketik.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [ketik]);

  const params = {
    ...(festivalId ? { festival_id: festivalId } : {}),
    ...(rating ? { rating } : {}),
    ...(hanyaSaran ? { hanya_saran: 1 } : {}),
    ...(cari ? { q: cari } : {}),
  };

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["festival-feedbacks", params, page, perPage],
    queryFn: () => feedbackAdminApi.list({ ...params, page, per_page: perPage }),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });

  const festivals = data?.festivals || [];
  const ringkasan = data?.ringkasan;
  const daftar = data?.data || [];
  const meta = data?.meta;
  const adaFilter = Boolean(rating || hanyaSaran || cari);

  const ubahFilter = (fn) => (e) => {
    fn(e.target.type === "checkbox" ? e.target.checked : e.target.value);
    setPage(1);
  };

  const unduh = async () => {
    setMengunduh(true);
    try {
      const blob = await feedbackAdminApi.unduh(params);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kritik-saran-${data?.festival?.id ?? "festival"}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Gagal mengunduh CSV, coba lagi.");
    } finally {
      setMengunduh(false);
    }
  };

  const tombol =
    "inline-flex min-h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60";
  const kontrol = "h-11 rounded-2xl border border-slate-200 bg-white px-3 text-sm";
  const pilihan = `${kontrol} w-full sm:w-auto`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <MessageSquareText aria-hidden="true" size={22} className="text-[#2a7d4b]" />
            Kritik & Saran Peserta
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ulasan dikirim peserta dari dashboard mereka setelah tiketnya dipindai. Halaman
            ini memuat ulang sendiri tiap menit.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => refetch()} disabled={isFetching} className={tombol}>
            <RefreshCw aria-hidden="true" size={15} className={isFetching ? "animate-spin" : ""} />
            Muat ulang
          </button>
          <button
            type="button"
            onClick={unduh}
            disabled={mengunduh || !ringkasan?.jumlah}
            className={tombol}
          >
            <Download aria-hidden="true" size={15} />
            {mengunduh ? "Menyiapkan…" : "Unduh CSV"}
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingState bentuk="daftar" compact label="Memuat ulasan…" />
      ) : isError ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">Ulasan gagal dimuat.</p>
          <p className="mt-1">Periksa koneksi lalu coba lagi.</p>
          <button type="button" onClick={() => refetch()} className={`${tombol} mt-3`}>
            <RefreshCw aria-hidden="true" size={15} /> Coba lagi
          </button>
        </div>
      ) : !data?.festival ? (
        <ListEmpty title="Belum ada festival" description="Buat festival dulu sebelum ulasan bisa dikumpulkan." />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[1fr_1fr_minmax(0,16rem)]">
            <Sebaran judul="Festival" rata={ringkasan?.rata_festival} sebaran={ringkasan?.sebaran_festival} jumlah={ringkasan?.jumlah} />
            <Sebaran judul="Aplikasi MPJ Fest" rata={ringkasan?.rata_aplikasi} sebaran={ringkasan?.sebaran_aplikasi} jumlah={ringkasan?.jumlah} />
            <div className="grid grid-cols-2 content-start gap-4 lg:grid-cols-1">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-600">Ulasan masuk</p>
                <p className="mt-1 text-3xl font-bold text-slate-900 tabular-nums">{ringkasan?.jumlah ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-600">Berisi kritik/saran</p>
                <p className="mt-1 text-3xl font-bold text-slate-900 tabular-nums">{ringkasan?.jumlah_saran ?? 0}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Pilih festival" value={festivalId || data.festival.id} onChange={ubahFilter(setFestivalId)} className={pilihan}>
              {festivals.map((f) => (
                <option key={f.id} value={f.id}>{f.nama} ({f.jumlah})</option>
              ))}
            </select>

            <select aria-label="Saring bintang festival" value={rating} onChange={ubahFilter(setRating)} className={pilihan}>
              <option value="">Semua bintang</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>Festival {n} bintang</option>
              ))}
            </select>

            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 text-sm text-slate-700">
              <input type="checkbox" checked={hanyaSaran} onChange={ubahFilter(setHanyaSaran)} className="size-4 cursor-pointer accent-[#2a7d4b]" />
              Hanya yang berisi saran
            </label>

            <div className="relative min-w-0 flex-1 basis-56">
              <Search aria-hidden="true" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <label htmlFor="cari-ulasan" className="sr-only">Cari nama atau isi saran</label>
              <input
                id="cari-ulasan"
                type="search"
                value={ketik}
                onChange={(e) => setKetik(e.target.value)}
                placeholder="Cari nama atau isi saran"
                className={`${kontrol} w-full pl-9`}
              />
            </div>
          </div>

          {daftar.length === 0 ? (
            <ListEmpty
              title={adaFilter ? "Tidak ada ulasan yang cocok" : "Belum ada ulasan"}
              description={
                adaFilter
                  ? "Ubah atau kosongkan filter untuk melihat ulasan lain."
                  : "Ulasan muncul di sini setelah peserta yang sudah dipindai mengisinya."
              }
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <ul className="divide-y divide-slate-100">
                {daftar.map((u) => (
                  <li key={u.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 wrap-anywhere">{u.nama || "Akun terhapus"}</p>
                        <p className="text-xs text-slate-500 wrap-anywhere">
                          {[u.pesantren, u.event ? `hadir di ${u.event}` : null].filter(Boolean).join(" · ") || "Tanpa pesantren"}
                        </p>
                      </div>
                      <p className="text-xs text-slate-500">
                        {waktu(u.diperbarui)}
                        {u.diperbarui !== u.dibuat ? " (diubah)" : ""}
                      </p>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">Festival <Bintang nilai={u.rating_festival} /></span>
                      <span className="inline-flex items-center gap-1.5">Aplikasi <Bintang nilai={u.rating_aplikasi} /></span>
                    </div>

                    {u.saran ? (
                      <p className="mt-2 whitespace-pre-line text-sm text-slate-700 wrap-anywhere">{u.saran}</p>
                    ) : (
                      <p className="mt-2 text-xs italic text-slate-500">Tanpa kritik/saran tertulis.</p>
                    )}
                  </li>
                ))}
              </ul>

              {meta && meta.total > 0 && (
                <DataTablePagination
                  page={meta.current_page}
                  totalPages={meta.last_page}
                  perPage={perPage}
                  total={meta.total}
                  onPageChange={setPage}
                  onPerPageChange={(n) => {
                    setPerPage(n);
                    setPage(1);
                  }}
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
