import { useState } from "react";
import {
  Building2,
  Search,
  KeyRound,
  UserMinus,
  Copy,
  Check,
  Info,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getPesantrenAdmins,
  resetPesantrenAdminPassword,
  releasePesantrenAdmin,
  approvePesantrenAdmin,
  syncPesantren,
} from "../api/pesantrenAdminApi";
import { deletePesantrenAdmin, deleteInstitution } from "../trash/api/trashApi";
import { SkeletonTable } from "@/components/shared/Skeleton";
import ListEmpty from "@/components/shared/ListEmpty";
import StatCard from "@/components/dashboard/StatCard";

/**
 * Panel panitia: daftar pesantren & Admin Pesantren pemegang akun.
 * Penting karena satu pesantren hanya boleh punya SATU akun admin —
 * panitia perlu bisa setel ulang sandi & mencabut admin (mis. pengurus berganti).
 */
export default function PesantrenAdminsPage() {
  const [search, setSearch] = useState("");
  const [kredensial, setKredensial] = useState(null);
  const [copied, setCopied] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [syncing, setSyncing] = useState(false);

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["pesantren-admins", search],
    queryFn: () => getPesantrenAdmins(search),
  });

  const rows = data?.data || [];
  const sudahPunya = rows.filter((r) => r.punya_admin).length;

  const resetSandi = async (row) => {
    try {
      setBusyId(row.admin.user_id);

      const res = await resetPesantrenAdminPassword(row.admin.user_id);

      setKredensial({ ...res.data, pesantren: row.nama });
      toast.success("Sandi sementara dibuat");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyetel ulang sandi");
    } finally {
      setBusyId(null);
    }
  };

  const cabutAdmin = async (row) => {
    const yakin = window.confirm(
      `Cabut penanda Admin Pesantren dari ${row.admin.nama} (${row.nama})?\n\n` +
        "Setelah dicabut, NIP pesantren ini bisa diklaim ulang oleh pengurus yang sah."
    );

    if (!yakin) return;

    try {
      setBusyId(row.admin.user_id);

      await releasePesantrenAdmin(row.admin.user_id);

      toast.success("Penanda admin dicabut");
      queryClient.invalidateQueries({ queryKey: ["pesantren-admins"] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal mencabut admin");
    } finally {
      setBusyId(null);
    }
  };

  const hapusAdmin = async (row) => {
    const yakin = window.confirm(
      `Hapus akun Admin Pesantren ${row.admin.nama} (${row.nama})?\n\n` +
        "Akun dipindah ke menu Sampah dan bisa dipulihkan. Data pesantren dari MPJApps tetap ada, " +
        "dan NIP pesantren bisa diklaim ulang oleh pengurus yang sah."
    );

    if (!yakin) return;

    try {
      setBusyId(row.admin.user_id);

      const res = await deletePesantrenAdmin(row.admin.user_id);

      toast.success(res?.message || "Akun dipindahkan ke Sampah");
      queryClient.invalidateQueries({ queryKey: ["pesantren-admins"] });
      queryClient.invalidateQueries({ queryKey: ["trash"] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus akun");
    } finally {
      setBusyId(null);
    }
  };

  const hapusPesantren = async (row) => {
    const yakin = window.confirm(
      `Hapus data pesantren "${row.nama}"${row.nip ? ` (NIP ${row.nip})` : ""}?\n\n` +
        (row.punya_admin
          ? `Akun Admin Pesantren ${row.admin.nama} juga ikut dipindah ke Sampah.\n`
          : "") +
        "Data masuk ke menu Sampah dan bisa dipulihkan. Data di MPJApps tidak berubah, " +
        "dan sinkronisasi tidak akan menghidupkannya lagi selama masih di Sampah."
    );

    if (!yakin) return;

    try {
      setBusyId(`inst-${row.institution_id}`);

      if (row.punya_admin) {
        await deletePesantrenAdmin(row.admin.user_id);
      }
      const res = await deleteInstitution(row.institution_id);

      toast.success(res?.message || "Pesantren dipindahkan ke Sampah");
      queryClient.invalidateQueries({ queryKey: ["pesantren-admins"] });
      queryClient.invalidateQueries({ queryKey: ["trash"] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus pesantren");
    } finally {
      setBusyId(null);
    }
  };

  const setujuiAdmin = async (row) => {
    try {
      setBusyId(row.admin.user_id);

      await approvePesantrenAdmin(row.admin.user_id);

      toast.success("Akun Admin Pesantren disetujui");
      queryClient.invalidateQueries({ queryKey: ["pesantren-admins"] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyetujui akun");
    } finally {
      setBusyId(null);
    }
  };

  const sinkron = async () => {
    try {
      setSyncing(true);

      const res = await syncPesantren();

      toast.success(res?.message || "Sinkronisasi selesai");
      queryClient.invalidateQueries({ queryKey: ["pesantren-admins"] });
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Gagal sinkron data pesantren",
      );
    } finally {
      setSyncing(false);
    }
  };

  const salin = async () => {
    if (!kredensial) return;

    try {
      await navigator.clipboard.writeText(
        `${kredensial.pesantren}\nLogin: ${kredensial.login}\nSandi sementara: ${kredensial.password}`
      );

      setCopied(true);
      toast.success("Kredensial disalin");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Gagal menyalin — salin manual ya");
    }
  };

  return (
    <div className="space-y-8">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Building2 size={12} />
            Admin Pesantren
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            Akun Admin Pesantren
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Satu pesantren hanya boleh memiliki <strong>satu</strong> akun Admin
            Pesantren. Di sini panitia dapat menyetel ulang sandi atau mencabut
            penanda admin bila pengurus berganti.
          </p>
        </div>
      </div>

      {/* RINGKASAN */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          variant="compact"
          title="Total pesantren (snapshot)"
          value={rows.length}
          icon={Building2}
          tone="sky"
        />

        <StatCard
          variant="compact"
          title="Sudah punya akun admin"
          value={sudahPunya}
          icon={ShieldCheck}
          tone="emerald"
          progress={rows.length ? Math.round((sudahPunya / rows.length) * 100) : 0}
          progressLabel={`${sudahPunya}/${rows.length}`}
        />

        <StatCard
          variant="compact"
          title="Belum diklaim"
          value={rows.length - sudahPunya}
          icon={ShieldAlert}
          tone="amber"
          progress={
            rows.length
              ? Math.round(((rows.length - sudahPunya) / rows.length) * 100)
              : 0
          }
          progressLabel={`${rows.length - sudahPunya}/${rows.length}`}
        />
      </div>

      {/* KREDENSIAL HASIL RESET */}
      {kredensial && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
          <p className="font-semibold text-amber-900">
            Sandi sementara — {kredensial.pesantren}
          </p>

          <div className="mt-3 space-y-1 text-sm text-amber-900">
            <p>
              Nama: <strong>{kredensial.nama}</strong>
            </p>
            <p>
              Login: <strong>{kredensial.login}</strong>
            </p>
            <p>
              Sandi sementara: <strong>{kredensial.password}</strong>
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={salin}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Tersalin" : "Salin kredensial"}
            </button>

            <button
              onClick={() => setKredensial(null)}
              className="text-sm font-semibold text-amber-800 underline"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* DAFTAR */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-slate-900">
            Daftar Pesantren &amp; Admin
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama / NIP…"
                className="w-64 rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <button
              onClick={sinkron}
              disabled={syncing}
              title="Tarik data pesantren & NIP terbaru dari MPJApps"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-4 py-2.5 text-sm font-semibold text-white transition hover:shadow-md disabled:opacity-60"
            >
              <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
              {syncing ? "Menyinkronkan…" : "Sinkron Pesantren"}
            </button>
          </div>
        </div>

        <p className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-500">
          <Info size={13} className="mt-0.5 shrink-0" />
          <span>
            <strong>Sinkron Pesantren</strong> menarik data pesantren &amp; NIP
            terbaru dari MPJApps — sumber pencarian NIP saat Admin Pesantren
            klaim akun.
          </span>
        </p>

        {isLoading ? (
          <SkeletonTable rows={5} cols={4} className="mt-5" />
        ) : rows.length === 0 ? (
          <ListEmpty
            className="mt-4"
            icon={Building2}
            title="Belum ada data pesantren"
            description="Snapshot lokal terisi otomatis saat Admin Pesantren klaim akun atau saat data anggota diakses — atau tekan tombol Sinkron Pesantren di atas."
          />
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2 pr-4">Pesantren</th>
                  <th className="py-2 pr-4">NIP</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Admin Pemegang Akun</th>
                  <th className="py-2 text-right">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row) => (
                  <tr key={row.institution_id} className="border-b border-slate-100 transition-colors hover:bg-slate-50/70">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-slate-800">{row.nama}</p>
                      <p className="text-xs text-slate-500">
                        {[row.kota, row.region].filter(Boolean).join(" · ") || "-"}
                      </p>
                    </td>

                    <td className="py-3 pr-4 text-slate-600">
                      {row.nip || <span className="text-slate-400">belum ada</span>}
                    </td>

                    <td className="py-3 pr-4">
                      {row.punya_admin && !row.admin.is_approved ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                          <ShieldAlert size={12} />
                          Menunggu verifikasi
                        </span>
                      ) : row.punya_admin ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                          <ShieldCheck size={12} />
                          Sudah diklaim
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                          <ShieldAlert size={12} />
                          Belum diklaim
                        </span>
                      )}
                    </td>

                    <td className="py-3 pr-4">
                      {row.punya_admin ? (
                        <>
                          <p className="font-medium text-slate-800">
                            {row.admin.nama}
                          </p>
                          <p className="text-xs text-slate-500">
                            {row.admin.niam ? `NIAM ${row.admin.niam} · ` : ""}
                            {row.admin.whatsapp || row.admin.email}
                          </p>
                        </>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-3 text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                      {row.punya_admin && (
                        <div className="flex justify-end gap-2">
                          {!row.admin.is_approved && (
                            <button
                              disabled={busyId === row.admin.user_id}
                              onClick={() => setujuiAdmin(row)}
                              className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                            >
                              <CheckCircle2 size={12} />
                              Setujui
                            </button>
                          )}

                          <button
                            disabled={busyId === row.admin.user_id}
                            onClick={() => resetSandi(row)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                          >
                            <KeyRound size={12} />
                            Reset sandi
                          </button>

                          <button
                            disabled={busyId === row.admin.user_id}
                            onClick={() => cabutAdmin(row)}
                            className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            <UserMinus size={12} />
                            Cabut admin
                          </button>
                          <button
                            disabled={busyId === row.admin.user_id}
                            onClick={() => hapusAdmin(row)}
                            className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                          >
                            <Trash2 size={12} />
                            Hapus akun
                          </button>
                        </div>
                      )}

                      <button
                        disabled={busyId === `inst-${row.institution_id}`}
                        onClick={() => hapusPesantren(row)}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 size={12} />
                        Hapus pesantren
                      </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
