import { useState } from "react";
import {
  Search,
  Trash2,
  UserRound,
  UserCheck,
  Info,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getPesertaAccounts, deletePesertaAccount } from "../api/pesertaApi";
import { SkeletonTable } from "@/components/shared/Skeleton";
import ListEmpty from "@/components/shared/ListEmpty";

const formatTanggal = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

const labelJenis = (status) =>
  status === "anggota_mpj" ? "Anggota MPJ" : "Peserta Umum";

/**
 * Super Admin → Akun Peserta.
 *
 * Dipakai saat peserta salah jalur (mis. mendaftar sebagai umum padahal
 * seharusnya dibuatkan Admin Pesantren) atau saat email tertahan akun lama.
 * Hapus di sini bersifat PERMANEN sehingga email & NIP bebas dipakai lagi.
 */
export default function PesertaAccountsPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sampah, setSampah] = useState(false);
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-peserta", search, statusFilter, sampah, page],
    queryFn: () =>
      getPesertaAccounts({
        q: search,
        statusAnggota: statusFilter,
        terhapus: sampah,
        page,
      }),
    keepPreviousData: true,
  });

  const paginator = data?.data;
  const rows = paginator?.data || [];
  const total = paginator?.total ?? 0;

  const hapus = async (row) => {
    const yakin = window.confirm(
      `Hapus PERMANEN akun ${row.nama} (${row.email})?\n\n` +
        "Akun, pendaftaran tanpa pembayaran lunas, dan riwayat login ikut terhapus. " +
        "Setelah dihapus, email ini bisa dipakai untuk mendaftar ulang dengan jalur yang benar.\n\n" +
        "Tindakan ini tidak bisa dibatalkan."
    );

    if (!yakin) return;

    try {
      setBusyId(row.id);

      const res = await deletePesertaAccount(row.id);

      toast.success(res?.message || "Akun dihapus permanen");
      queryClient.invalidateQueries({ queryKey: ["admin-peserta"] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus akun");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Kepala halaman */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <UserRound size={20} className="text-emerald-700" />
              Akun Peserta
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
              Daftar akun peserta umum & anggota MPJ. Hapus permanen bila peserta
              salah jalur atau emailnya tertahan akun lama — email bisa langsung
              dipakai mendaftar ulang.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSampah((v) => !v);
                setPage(1);
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                sampah
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <RotateCcw size={16} />
              {sampah ? "Lihat akun aktif" : "Lihat akun terhapus"}
            </button>
          </div>
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <span>
            Akun yang sudah dihapus (sampah) masih menahan email. Selama belum
            dihapus permanen, pendaftaran ulang dengan email itu akan ditolak
            &ldquo;The email has already been taken&rdquo;.
          </span>
        </p>

        {/* Filter */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama, email, NIP, WhatsApp, atau pesantren…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-400"
          >
            <option value="all">Semua jenis akun</option>
            <option value="umum">Peserta Umum</option>
            <option value="anggota_mpj">Anggota MPJ</option>
          </select>
        </div>
      </div>

      {/* Tabel */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        {isLoading ? (
          <div className="p-6">
            <SkeletonTable rows={6} />
          </div>
        ) : rows.length === 0 ? (
          <ListEmpty
            title="Tidak ada akun peserta"
            description={
              sampah
                ? "Belum ada akun peserta di sampah."
                : "Belum ada akun peserta yang cocok dengan pencarian."
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Nama</th>
                    <th className="px-4 py-3 font-semibold">Kontak</th>
                    <th className="px-4 py-3 font-semibold">Jenis akun</th>
                    <th className="px-4 py-3 font-semibold">Pendaftaran</th>
                    <th className="px-4 py-3 font-semibold">Dibuat</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-800">{row.nama}</p>
                        <p className="text-xs text-slate-500">
                          {row.pesantren || "Tanpa pesantren"}
                          {row.nip ? ` · NIP ${row.nip}` : ""}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <p className="text-slate-700">{row.email}</p>
                        <p className="text-xs text-slate-500">{row.whatsapp || "-"}</p>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            row.status_anggota === "anggota_mpj"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {row.status_anggota === "anggota_mpj" ? (
                            <UserCheck size={12} />
                          ) : (
                            <UserRound size={12} />
                          )}
                          {labelJenis(row.status_anggota)}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-slate-700">
                        {row.registrations_count} pendaftaran
                        {row.registrations_paid_count > 0 && (
                          <span className="ml-1 text-xs font-semibold text-emerald-700">
                            · {row.registrations_paid_count} lunas
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-slate-600">
                        {formatTanggal(row.created_at)}
                        {row.deleted_at && (
                          <p className="text-xs font-medium text-rose-600">
                            dihapus {formatTanggal(row.deleted_at)}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => hapus(row)}
                          disabled={busyId === row.id}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Trash2 size={14} />
                          {busyId === row.id ? "Menghapus…" : "Hapus permanen"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Info size={13} />
                {total} akun {sampah ? "di sampah" : "aktif"}
                {isFetching && !isLoading ? " · memuat…" : ""}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1 || isFetching}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Sebelumnya
                </button>

                <span className="text-xs font-medium text-slate-500">
                  Halaman {page} / {paginator?.last_page || 1}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage((p) => Math.min(paginator?.last_page || 1, p + 1))
                  }
                  disabled={page >= (paginator?.last_page || 1) || isFetching}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
