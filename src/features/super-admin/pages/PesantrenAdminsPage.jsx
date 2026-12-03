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
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getPesantrenAdmins,
  resetPesantrenAdminPassword,
  releasePesantrenAdmin,
  approvePesantrenAdmin,
  syncPesantren,
  cariPemegangNip,
  bebaskanNip,
} from "../api/pesantrenAdminApi";
import { deletePesantrenAdmin, deleteInstitution } from "../trash/api/trashApi";
import { SkeletonTable } from "@/components/shared/Skeleton";
import RowActionsMenu from "@/components/shared/RowActionsMenu";
import DataTablePagination from "@/components/shared/DataTablePagination";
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
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'claimed' | 'unclaimed' | 'pending'
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [sortField, setSortField] = useState("nama");
  const [sortDir, setSortDir] = useState("asc");
  const [nipCari, setNipCari] = useState("");
  const [pemegangNip, setPemegangNip] = useState(null);
  const [mencariNip, setMencariNip] = useState(false);
  const [bebasId, setBebasId] = useState(null);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("asc"); }
  };



  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["pesantren-admins", search],
    queryFn: () => getPesantrenAdmins(search),
  });

  const rawRows = data?.data || [];
  const sudahPunya = rawRows.filter((r) => r.punya_admin).length;

  const filteredRows = rawRows
    .filter((r) => {
      if (statusFilter === "claimed") return r.punya_admin && r.admin?.is_approved;
      if (statusFilter === "pending") return r.punya_admin && !r.admin?.is_approved;
      if (statusFilter === "unclaimed") return !r.punya_admin;
      return true;
    })
    .sort((a, b) => {
      let va = "";
      let vb = "";
      if (sortField === "nama") { va = a.nama || ""; vb = b.nama || ""; }
      else if (sortField === "nip") { va = a.nip || ""; vb = b.nip || ""; }
      else if (sortField === "kota") { va = a.kota || ""; vb = b.kota || ""; }
      else if (sortField === "admin") { va = a.admin?.nama || "\uffff"; vb = b.admin?.nama || "\uffff"; }
      else if (sortField === "status") {
        va = a.punya_admin ? (a.admin?.is_approved ? "1" : "2") : "3";
        vb = b.punya_admin ? (b.admin?.is_approved ? "1" : "2") : "3";
      }
      const cmp = va.toString().localeCompare(vb.toString(), "id", { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });

  const totalPages = Math.ceil(filteredRows.length / perPage) || 1;
  const paginatedRows = filteredRows.slice((page - 1) * perPage, page * perPage);
  const rows = paginatedRows;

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

  const cariNip = async () => {
    if (nipCari.trim().length < 5) {
      toast.error("Masukkan NIP pesantren (minimal 5 angka).");
      return;
    }

    setMencariNip(true);
    setPemegangNip(null);

    try {
      const res = await cariPemegangNip(nipCari.trim());
      setPemegangNip(res);
      if ((res.data || []).length === 0) {
        toast.success("Tidak ada akun yang menahan NIP ini. Klaim bisa langsung dilakukan.");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal mencari NIP.");
    } finally {
      setMencariNip(false);
    }
  };

  const lepasNip = async (akun) => {
    const yakin = window.confirm(
      `Bebaskan NIP ${pemegangNip?.nip} dari akun ${akun.nama} (${akun.email})?\n\nAkun tetap ada beserta riwayatnya, hanya NIP-nya dikosongkan.`
    );
    if (!yakin) return;

    setBebasId(akun.user_id);

    try {
      const res = await bebaskanNip({ userId: akun.user_id, nip: pemegangNip?.nip });
      toast.success(res.message || "NIP dibebaskan.");
      await cariNip();
      queryClient.invalidateQueries({ queryKey: ["pesantren-admins"] });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal membebaskan NIP.");
    } finally {
      setBebasId(null);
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


      {/* BEBASKAN NIP */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <KeyRound size={16} className="text-emerald-600" />
            Bebaskan NIP
          </div>
          <p className="text-xs text-slate-500">
            Dipakai bila klaim akun gagal karena NIP masih tertahan akun demo/lama.
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            value={nipCari}
            onChange={(e) => setNipCari(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && cariNip()}
            placeholder="NIP pesantren, mis. 2601008"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none sm:max-w-xs"
          />
          <button
            type="button"
            onClick={cariNip}
            disabled={mencariNip}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {mencariNip ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
            Cari pemegang NIP
          </button>
        </div>

        {pemegangNip && (pemegangNip.data || []).length > 0 && (
          <div className="mt-4 space-y-2">
            {pemegangNip.data.map((akun) => (
              <div
                key={akun.user_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
              >
                <div className="text-sm">
                  <div className="font-semibold text-slate-900">
                    {akun.nama} <span className="font-normal text-slate-500">· {akun.email}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {akun.role} / {akun.status_anggota} · dibuat {akun.dibuat}
                    {akun.terhapus ? " · akun terhapus" : ""}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => lepasNip(akun)}
                  disabled={bebasId === akun.user_id}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  <UserMinus size={14} />
                  {bebasId === akun.user_id ? "Membebaskan…" : "Bebaskan NIP"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RINGKASAN */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          variant="compact"
          title="Total pesantren (snapshot)"
          value={rawRows.length}
          icon={Building2}
          tone="sky"
        />

        <StatCard
          variant="compact"
          title="Sudah punya akun admin"
          value={sudahPunya}
          icon={ShieldCheck}
          tone="emerald"
progress={rawRows.length ? Math.round((sudahPunya / rawRows.length) * 100) : 0}
          progressLabel={`${sudahPunya}/${rawRows.length}`}
        />

        <StatCard
          variant="compact"
          title="Belum diklaim"
          value={rawRows.length - sudahPunya}
          icon={ShieldAlert}
          tone="amber"
          progress={
rawRows.length
              ? Math.round(((rawRows.length - sudahPunya) / rawRows.length) * 100)
  : 0
          }
          progressLabel={`${rawRows.length - sudahPunya}/${rawRows.length}`}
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
          <div>
            <h2 className="font-semibold text-slate-900">
              Daftar Pesantren &amp; Admin
            </h2>
            <p className="text-xs text-slate-500">
              Total {rawRows.length} pesantren · {filteredRows.length} sesuai filter
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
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


        {/* Filter status tab */}
        <div className="mt-4 flex flex-wrap gap-2 border-b border-slate-100 pb-3">
          {[
            { key: "all", label: `Semua (${rawRows.length})` },
            { key: "claimed", label: `Sudah Diklaim (${rawRows.filter(r => r.punya_admin && r.admin?.is_approved).length})` },
            { key: "pending", label: `Menunggu (${rawRows.filter(r => r.punya_admin && !r.admin?.is_approved).length})` },
            { key: "unclaimed", label: `Belum Diklaim (${rawRows.filter(r => !r.punya_admin).length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => { setStatusFilter(tab.key); setPage(1); }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.key
                  ? "bg-[#2a7d4b] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

                {isLoading ? (
          <SkeletonTable rows={5} cols={4} className="mt-5" />
        ) : filteredRows.length === 0 ? (
          <ListEmpty
            className="mt-4"
            icon={Building2}
            title="Belum ada data pesantren"
            description="Snapshot lokal terisi otomatis saat Admin Pesantren klaim akun atau saat data anggota diakses — atau tekan tombol Sinkron Pesantren di atas."
          />
        ) : (
          <>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2 pr-4">
                    <button type="button" onClick={() => toggleSort("nama")} className="inline-flex items-center gap-1.5 hover:text-slate-900">
                      Pesantren
                      {sortField === "nama" ? (sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={12} className="opacity-40" />}
                    </button>
                  </th>                  <th className="py-2 pr-4">
                    <button type="button" onClick={() => toggleSort("nip")} className="inline-flex items-center gap-1.5 hover:text-slate-900">
                      NIP
                      {sortField === "nip" ? (sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={12} className="opacity-40" />}
                    </button>
                  </th>                  <th className="py-2 pr-4">
                    <button type="button" onClick={() => toggleSort("status")} className="inline-flex items-center gap-1.5 hover:text-slate-900">
                      Status
                      {sortField === "status" ? (sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={12} className="opacity-40" />}
                    </button>
                  </th>                  <th className="py-2 pr-4">
                    <button type="button" onClick={() => toggleSort("admin")} className="inline-flex items-center gap-1.5 hover:text-slate-900">
                      Admin Pemegang Akun
                      {sortField === "admin" ? (sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={12} className="opacity-40" />}
                    </button>
                  </th>                  <th className="py-2 text-right">Aksi</th>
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
                      <RowActionsMenu
                        items={[
                          ...(row.punya_admin
                            ? [
                                ...(row.admin.is_approved
                                  ? []
                                  : [
                                      {
                                        label: "Setujui",
                                        icon: CheckCircle2,
                                        onClick: () => setujuiAdmin(row),
                                      },
                                    ]),
                                {
                                  label: "Reset sandi",
                                  icon: KeyRound,
                                  onClick: () => resetSandi(row),
                                },
                                {
                                  label: "Cabut admin",
                                  icon: UserMinus,
                                  onClick: () => cabutAdmin(row),
                                },
                                {
                                  label: "Hapus akun",
                                  icon: Trash2,
                                  tone: "danger",
                                  onClick: () => hapusAdmin(row),
                                  divider: true,
                                },
                              ]
                            : []),
                          {
                            label: "Hapus pesantren",
                            icon: Trash2,
                            tone: "danger",
                            onClick: () => hapusPesantren(row),
                          },
                        ]}
                        disabled={busyId === row.admin?.user_id || busyId === `inst-${row.institution_id}`}
                        label="Aksi"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <DataTablePagination
            page={page}
            totalPages={totalPages}
            perPage={perPage}
            total={filteredRows.length}
            onPageChange={setPage}
            onPerPageChange={(n) => { setPerPage(n); setPage(1); }}
          />
          </>
        )}
      </div>
    </div>
  );
}
