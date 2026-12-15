import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Trophy,
  MapPin,
  CalendarDays,
  Users,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
  Star,
  Mail,
  Phone,
} from "lucide-react";

import { useContestParticipants } from "../hooks/useContestParticipants";
import { useUnverifyKarya, useVerifyKarya } from "../hooks/useKaryaStatus";
import KaryaDetailModal from "../components/KaryaDetailModal";
import DataTablePagination from "@/components/shared/DataTablePagination";
import { Skeleton, SkeletonTable } from "@/components/shared/Skeleton";
import ListEmpty from "@/components/shared/ListEmpty";

const KARYA = {
  verified: { label: "Terverifikasi", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  pending: { label: "Menunggu", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  rejected: { label: "Ditolak", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
};

const BAYAR = {
  settlement: { label: "Lunas", cls: "bg-emerald-50 text-emerald-700" },
  success: { label: "Lunas", cls: "bg-emerald-50 text-emerald-700" },
  free: { label: "Gratis", cls: "bg-emerald-50 text-emerald-700" },
  pending: { label: "Belum bayar", cls: "bg-amber-50 text-amber-700" },
  menunggu_verifikasi: { label: "Menunggu verifikasi", cls: "bg-sky-50 text-sky-700" },
  failed: { label: "Gagal", cls: "bg-rose-50 text-rose-700" },
  expired: { label: "Kedaluwarsa", cls: "bg-rose-50 text-rose-700" },
  cancel: { label: "Batal", cls: "bg-rose-50 text-rose-700" },
  deny: { label: "Ditolak", cls: "bg-rose-50 text-rose-700" },
};

const fmtTanggal = (v) =>
  v
    ? new Date(v).toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

const selectCls =
  "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500";

/** Semua karya milik satu baris peserta (fallback ke field karya utama). */
const karyaDari = (r) => {
  if (Array.isArray(r.karya) && r.karya.length) return r.karya;
  if (!r.submission_id && !r.karya_judul) return [];
  return [{
    submission_id: r.submission_id,
    judul_karya: r.karya_judul,
    status: r.karya_status,
    karya_deskripsi: r.karya_deskripsi,
    karya_link: r.karya_link,
    karya_link_vote: r.karya_link_vote,
    karya_kirim: r.karya_kirim,
    nilai_rata: r.nilai_rata,
    nilai_sementara: r.nilai_sementara,
    nilai_final: r.nilai_final,
    jumlah_juri: r.jumlah_juri,
    juri_terkunci: r.juri_terkunci,
    juri_total: r.juri_total,
  }];
};

/** Objek peserta + satu karya terpilih untuk KaryaDetailModal. */
const pilihKarya = (row, karya) => ({
  ...row,
  submission_id: karya.submission_id,
  karya_judul: karya.judul_karya,
  karya_status: karya.status,
  karya_deskripsi: karya.karya_deskripsi,
  karya_link: karya.karya_link,
  karya_link_vote: karya.karya_link_vote,
  karya_kirim: karya.karya_kirim,
  nilai_rata: karya.nilai_rata,
  nilai_sementara: karya.nilai_sementara,
  nilai_final: karya.nilai_final,
  jumlah_juri: karya.jumlah_juri,
  juri_terkunci: karya.juri_terkunci,
  juri_total: karya.juri_total,
});

export default function ContestDetailPage() {
  const { eventId } = useParams();
  const [searchParams] = useSearchParams();
  const festivalId = searchParams.get("festival_id");

  const { data, isLoading, isError } = useContestParticipants(eventId, festivalId);

  const [search, setSearch] = useState("");
  const [statusKarya, setStatusKarya] = useState("all");
  const [statusBayar, setStatusBayar] = useState("all");
  const [lembaga, setLembaga] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [selected, setSelected] = useState(null);
  const [sedangProses, setSedangProses] = useState(null);
  const [pesan, setPesan] = useState(null);

  const verifyMutation = useVerifyKarya();
  const unverifyMutation = useUnverifyKarya();

  // Panitia kadang perlu membatalkan verifikasi (mis. karya uji coba saat
  // simulasi voting) tanpa harus membuka halaman lain. Aksi ini tersedia
  // langsung di tabel supaya tidak perlu mencari menu terpisah.
  const ubahStatus = async (row, ke) => {
    if (!row.submission_id) return;
    const tanya =
      ke === "verified"
        ? `Verifikasi karya "${row.karya_judul}" milik ${row.peserta}?`
        : `Batalkan verifikasi karya "${row.karya_judul}" milik ${row.peserta}? Karya kembali ke antrean Menunggu.`;
    if (!window.confirm(tanya)) return;

    setSedangProses(`${row.submission_id}-${ke}`);
    setPesan(null);
    try {
      const fn = ke === "verified" ? verifyMutation.mutateAsync : unverifyMutation.mutateAsync;
      const hasil = await fn(row.submission_id);
      setPesan({ tipe: "ok", teks: hasil?.message || "Status karya diperbarui." });
    } catch (err) {
      setPesan({
        tipe: "gagal",
        teks:
          err?.response?.data?.message ||
          "Status karya gagal diubah. Coba lagi atau hubungi Admin Pusat.",
      });
    } finally {
      setSedangProses(null);
    }
  };

  const event = data?.event;
  const rows = useMemo(() => data?.data || [], [data]);

  const daftarLembaga = useMemo(
    () => [...new Set(rows.map((r) => r.lembaga).filter(Boolean))].sort((a, b) => a.localeCompare(b, "id")),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const karya = karyaDari(r);
      const teks = [r.peserta, r.karya_judul, r.lembaga, r.email, ...karya.map((k) => k.judul_karya)];
      if (q && !teks.some((v) => v?.toLowerCase().includes(q))) return false;
      if (statusKarya === "none" ? karya.length > 0 : statusKarya !== "all" && !karya.some((k) => k.status === statusKarya)) return false;
      if (statusBayar === "lunas" && !["settlement", "success", "free"].includes(r.status_pembayaran)) return false;
      if (statusBayar !== "all" && statusBayar !== "lunas" && r.status_pembayaran !== statusBayar) return false;
      if (lembaga !== "all" && r.lembaga !== lembaga) return false;
      return true;
    });
  }, [rows, search, statusKarya, statusBayar, lembaga]);

  const stats = useMemo(() => {
    const semuaKarya = rows.flatMap((r) => karyaDari(r));
    return {
      peserta: rows.length,
      karya: semuaKarya.length,
      verified: semuaKarya.filter((k) => k.status === "verified").length,
      pending: semuaKarya.filter((k) => k.status === "pending").length,
      rejected: semuaKarya.filter((k) => k.status === "rejected").length,
    };
  }, [rows]);

  const totalPages = Math.ceil(filtered.length / perPage) || 1;
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);
  const resetPage = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <SkeletonTable rows={6} cols={6} className="rounded-3xl bg-white/70 p-6 shadow-sm" />
      </div>
    );
  }

  if (isError || !event) {
    return (
      <ListEmpty
        icon={Trophy}
        title="Lomba tidak ditemukan"
        description="Lomba tidak tersedia atau bukan wewenang Anda."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />
        <div className="relative">
          <Link
            to={`..${festivalId ? `?festival_id=${festivalId}` : ""}`}
            relative="path"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-emerald-700"
          >
            <ArrowLeft size={16} /> Kembali ke daftar lomba
          </Link>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">{event.nama}</h1>
          <div className="mt-3 flex flex-wrap gap-5 text-sm text-slate-500">
            <span className="flex items-center gap-2"><MapPin size={16} /> {event.lokasi || "-"}</span>
            <span className="flex items-center gap-2"><CalendarDays size={16} /> {fmtTanggal(event.waktu_mulai)} – {fmtTanggal(event.waktu_selesai)}</span>
          </div>
        </div>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: "Peserta", value: stats.peserta, icon: Users, cls: "text-slate-700 bg-slate-50" },
          { label: "Karya Masuk", value: stats.karya, icon: Upload, cls: "text-emerald-700 bg-emerald-50" },
          { label: "Terverifikasi", value: stats.verified, icon: CheckCircle2, cls: "text-emerald-700 bg-emerald-50" },
          { label: "Menunggu", value: stats.pending, icon: Clock, cls: "text-amber-700 bg-amber-50" },
          { label: "Ditolak", value: stats.rejected, icon: AlertTriangle, cls: "text-rose-700 bg-rose-50" },
        ].map(({ label, value, icon: Icon, cls }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className={`inline-flex rounded-lg p-2 ${cls}`}><Icon size={16} /></div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabel */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={resetPage(setSearch)}
              placeholder="Cari peserta, judul karya, lembaga, email…"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <select value={statusKarya} onChange={resetPage(setStatusKarya)} className={selectCls} aria-label="Status karya">
            <option value="all">Semua status karya</option>
            <option value="verified">Terverifikasi</option>
            <option value="pending">Menunggu</option>
            <option value="rejected">Ditolak</option>
            <option value="none">Belum kirim karya</option>
          </select>
          <select value={statusBayar} onChange={resetPage(setStatusBayar)} className={selectCls} aria-label="Status pembayaran">
            <option value="all">Semua pembayaran</option>
            <option value="lunas">Lunas</option>
            <option value="pending">Belum bayar</option>
            <option value="menunggu_verifikasi">Menunggu verifikasi</option>
            <option value="expired">Kedaluwarsa</option>
            <option value="failed">Gagal</option>
          </select>
          <select value={lembaga} onChange={resetPage(setLembaga)} className={`${selectCls} lg:max-w-56`} aria-label="Lembaga">
            <option value="all">Semua lembaga</option>
            {daftarLembaga.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-6">
            <ListEmpty
              icon={Users}
              title={rows.length ? "Tidak ada yang cocok" : "Belum ada peserta"}
              description={rows.length ? "Ubah kata kunci atau filter." : "Peserta lomba ini akan muncul di sini."}
            />
          </div>
        ) : (
          <>
            {pesan && (
              <div
                className={`mt-4 flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${
                  pesan.tipe === "ok"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                <span>{pesan.teks}</span>
              </div>
            )}

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[1100px] text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3 w-12">No</th>
                    <th className="px-4 py-3">Peserta</th>
                    <th className="px-4 py-3">Kontak</th>
                    <th className="px-4 py-3">Lembaga</th>
                    <th className="px-4 py-3">Pembayaran</th>
                    <th className="px-4 py-3">Karya</th>
                    <th className="px-4 py-3">Dikirim</th>
                    <th className="px-4 py-3 text-center">Nilai Juri</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((r, i) => {
                    const k = KARYA[r.karya_status];
                    const b = BAYAR[r.status_pembayaran] || { label: r.status_pembayaran || "-", cls: "bg-slate-100 text-slate-600" };
                    return (
                      <tr key={r.registration_id} className="border-t border-slate-100 align-top hover:bg-slate-50/70">
                        <td className="px-4 py-3 text-slate-500">{(currentPage - 1) * perPage + i + 1}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{r.peserta}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 space-y-1">
                          <div className="flex items-center gap-1.5"><Mail size={12} className="text-slate-400" /> {r.email || "-"}</div>
                          <div className="flex items-center gap-1.5"><Phone size={12} className="text-slate-400" /> {r.whatsapp || "-"}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {r.lembaga || "-"}
                          {r.kota && <div className="text-xs text-slate-400">{r.kota}</div>}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${b.cls}`}>{b.label}</span>
                        </td>
                        <td className="px-4 py-3 max-w-72">
                          {karyaDari(r).length === 0 ? (
                            <span className="text-xs italic text-slate-400">Belum kirim karya</span>
                          ) : (
                            <div className="space-y-2">
                              {karyaDari(r).map((item) => {
                                const badge = KARYA[item.status];
                                return (
                                  <div key={item.submission_id} className="rounded-xl border border-slate-100 bg-slate-50/60 px-2.5 py-2">
                                    <div className="font-medium text-slate-800 line-clamp-2">{item.judul_karya}</div>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${badge?.cls || "bg-slate-100 text-slate-600 ring-slate-200"}`}>
                                        {badge?.label || item.status}
                                      </span>
                                      <button
                                        onClick={() => setSelected(pilihKarya(r, item))}
                                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                                      >
                                        <Eye size={11} /> Lihat
                                      </button>
                                      {item.status === "verified" && (
                                        <button
                                          onClick={() => ubahStatus({ ...r, submission_id: item.submission_id, karya_judul: item.judul_karya }, "pending")}
                                          disabled={sedangProses === `${item.submission_id}-pending`}
                                          className="rounded-lg border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                                        >
                                          {sedangProses === `${item.submission_id}-pending` ? "Memproses…" : "Batalkan"}
                                        </button>
                                      )}
                                      {(item.status === "pending" || item.status === "rejected") && (
                                        <button
                                          onClick={() => ubahStatus({ ...r, submission_id: item.submission_id, karya_judul: item.judul_karya }, "verified")}
                                          disabled={sedangProses === `${item.submission_id}-verified`}
                                          className="rounded-lg border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                                        >
                                          {sedangProses === `${item.submission_id}-verified` ? "Memproses…" : "Verifikasi"}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{fmtTanggal(r.karya_kirim)}</td>
                        <td className="px-4 py-3 text-center">
                          {karyaDari(r).length === 0 ? (
                            <span className="text-xs text-slate-400">-</span>
                          ) : (
                            <div className="space-y-1.5">
                              {karyaDari(r).map((item) => (
                                <div key={item.submission_id} className="flex flex-col items-center">
                                  {item.nilai_final && item.nilai_rata !== null && item.nilai_rata !== undefined ? (
                                    <>
                                      <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                                        <Star size={13} className="fill-amber-400 text-amber-400" /> {item.nilai_rata}
                                      </span>
                                      <span className="text-[11px] text-emerald-700">
                                        {item.juri_terkunci ?? item.jumlah_juri ?? 0}/{item.juri_total ?? 0} juri final
                                      </span>
                                    </>
                                  ) : item.nilai_sementara !== null && item.nilai_sementara !== undefined ? (
                                    <span className="text-[11px] font-medium text-amber-700">
                                      Sementara {item.nilai_sementara} ({item.jumlah_juri ?? 0}/{item.juri_total ?? 0} juri)
                                    </span>
                                  ) : (
                                    <span className="text-xs text-slate-400">-</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col items-end gap-1.5">
                            <button
                              onClick={() => setSelected(r)}
                              disabled={!r.karya_judul}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent"
                            >
                              <Eye size={14} /> Lihat Karya
                            </button>

                            {r.karya_status === "verified" && (
                              <button
                                onClick={() => ubahStatus(r, "pending")}
                                disabled={sedangProses === `${r.submission_id}-pending`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                              >
                                <Clock size={14} />
                                {sedangProses === `${r.submission_id}-pending`
                                  ? "Memproses…"
                                  : "Batalkan Verifikasi"}
                              </button>
                            )}

                            {(r.karya_status === "pending" || r.karya_status === "rejected") && (
                              <button
                                onClick={() => ubahStatus(r, "verified")}
                                disabled={sedangProses === `${r.submission_id}-verified`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                              >
                                <CheckCircle2 size={14} />
                                {sedangProses === `${r.submission_id}-verified`
                                  ? "Memproses…"
                                  : "Verifikasi"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <DataTablePagination
              page={currentPage}
              totalPages={totalPages}
              perPage={perPage}
              total={filtered.length}
              onPageChange={setPage}
              onPerPageChange={(n) => { setPerPage(n); setPage(1); }}
            />
          </>
        )}
      </div>

      <KaryaDetailModal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        participant={selected}
        eventName={event.nama}
      />
    </div>
  );
}
