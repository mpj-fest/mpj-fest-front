import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Receipt,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  ImageIcon,
  Vote,
  Trash2,
  RotateCcw,
  Search,
  UserCog,
  Loader2,
} from "lucide-react";

import { usePaymentHistory } from "../hooks/usePaymentHistory";
import { usePublicFestivals } from "../hooks/usePublicFestivals";
import PaymentCard from "../components/PaymentCard";
import { namaPendaftar } from "../namaPendaftar";
import DataTablePagination from "@/components/shared/DataTablePagination";
import { Skeleton, SkeletonTable } from "@/components/shared/Skeleton";
import ListEmpty from "@/components/shared/ListEmpty";
import { useVerifyPayment } from "../hooks/useManualPayment";
import {
  useAdminVotePurchases,
  useVerifyVotePurchase,
  useCancelVotePurchase,
  useDeleteVotePurchase,
} from "@/features/voting/hooks/useVotePurchaseAdmin";

import { useAuthStore } from "@/app/store/authStore";
import { useQueryClient } from "@tanstack/react-query";
import { deleteRegistrationPermanent } from "@/features/super-admin/trash/api/trashApi";
import { getRoleBasePath } from "@/utils/rolePath";
import TotalTagihanCard from "../components/TotalTagihanCard";
import api from "@/lib/axios";
import { institutionApi } from "@/features/institution/api/institutionApi";
import PageHeader from "@/components/shared/PageHeader";

export default function PaymentHistoryPage() {
  const user = useAuthStore((state) => state.user);
  const basePath = getRoleBasePath(user?.role);

  const { data: festivalData } = usePublicFestivals();

  const [selectedFestival, setSelectedFestival] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const festivals = festivalData?.data || [];

  const publishedFestival = festivals.find(
    (festival) => festival.status === "published"
  );

  useEffect(() => {
    if (selectedFestival !== null || festivals.length === 0) return;

    setSelectedFestival(
      user?.role === "super_admin"
        ? "all"
        : publishedFestival
          ? String(publishedFestival.id)
          : "all"
    );
  }, [
    selectedFestival,
    festivals,
    publishedFestival,
  ]);

  const { data, isLoading, isError, isFetching, refetch } = usePaymentHistory(
    selectedFestival,
    statusFilter,
  );

  const payments = data?.data || [];

  const isAdminView =
    user?.role === "super_admin" || user?.role === "admin_event";

  const apiUrl = import.meta.env.VITE_API_URL || "";
  const baseUrl = apiUrl.replace(/\/api\/?$/, "");

  const verifyMutation = useVerifyPayment();

  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState(null);
  const isSuperAdmin = user?.role === "super_admin";

  // Ganti perwakilan (PIC) pendaftaran lembaga — dipakai saat nama di kartu
  // pendaftaran bukan nama anggota yang sebenarnya didaftarkan.
  const [wakil, setWakil] = useState(null);

  const bukaWakil = async (payment) => {
    const mpjappsId = payment.institution?.mpjapps_id;

    if (!mpjappsId) {
      toast.error("Lembaga ini belum punya kode MPJApps, perwakilan tidak bisa dipilih.");
      return;
    }

    setWakil({ payment, loading: true, members: [], value: "", saving: false });

    try {
      const res = await institutionApi.members(mpjappsId);
      setWakil((prev) =>
        prev ? { ...prev, loading: false, members: res?.data || [] } : prev
      );
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal memuat anggota lembaga.");
      setWakil(null);
    }
  };

  const simpanWakil = async () => {
    if (!wakil?.value) {
      toast.error("Pilih anggota terlebih dahulu.");
      return;
    }

    setWakil((prev) => ({ ...prev, saving: true }));

    try {
      const { data } = await api.put(
        `/admin/registrations/${wakil.payment.id}/wakil`,
        { pic_mpjapps_id: wakil.value }
      );
      toast.success(data?.message || "Perwakilan diperbarui.");
      setWakil(null);
      queryClient.invalidateQueries();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal mengganti perwakilan.");
      setWakil((prev) => (prev ? { ...prev, saving: false } : prev));
    }
  };

  const handleDeleteRegistration = async (payment) => {
    const pendaftar = namaPendaftar(payment);
    const yakin = window.confirm(
      `Hapus PERMANEN pendaftar "${pendaftar}" di ${payment.event?.nama || "event ini"}?\n\n` +
        "Ikut terhapus: riwayat pembayaran & bukti transfer, karya, nilai juri, vote, dan kehadiran. " +
        "Akun peserta tidak dihapus.\n\nTindakan ini tidak bisa dibatalkan."
    );
    if (!yakin) return;

    try {
      setDeletingId(payment.id);
      const res = await deleteRegistrationPermanent(payment.id);
      toast.success(res?.message || "Pendaftar dihapus permanen");
      queryClient.invalidateQueries();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menghapus pendaftar");
    } finally {
      setDeletingId(null);
    }
  };

  // Batalkan pendaftaran yang salah input (termasuk yang sudah lunas).
  const [cancellingId, setCancellingId] = useState(null);

  const handleCancelPayment = async (payment) => {
    const pendaftar = namaPendaftar(payment);

    const alasan = window.prompt(
      `Batalkan pendaftaran "${pendaftar}" di ${payment.event?.nama || "event ini"}?\n\n` +
        "Pendaftaran akan dihapus agar peserta bisa mendaftar ulang dengan data benar. " +
        "Tulis alasan pembatalan (wajib, minimal 5 karakter):",
    );

    if (alasan === null) return;
    if (alasan.trim().length < 5) {
      toast.error("Alasan terlalu pendek, minimal 5 karakter.");
      return;
    }

    try {
      setCancellingId(payment.id);
      const { data } = await api.post(`/registrations/${payment.id}/cancel`, {
        alasan: alasan.trim(),
      });
      toast.success(data?.message || "Pendaftaran dibatalkan.");
      queryClient.invalidateQueries();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal membatalkan pendaftaran.");
    } finally {
      setCancellingId(null);
    }
  };

  const handleVerify = (registrationId, action, opsi = {}) => {
    let alasan;

    if (action === "accept" && opsi.tunai) {
      const isi = opsi.jumlah > 1 ? `seluruh ${opsi.jumlah} pendaftar di tagihan ini` : "tagihan ini";
      if (!window.confirm(`Tandai ${isi} LUNAS karena sudah dibayar tunai? Pastikan uangnya sudah Anda terima.`)) return;
    } else if (action === "accept") {
      if (!window.confirm("Setujui pembayaran ini? Status akan menjadi Lunas.")) return;
    } else {
      alasan = window.prompt(
        "Tolak bukti pembayaran ini? Peserta dapat mengunggah ulang.\n\n" +
          "Tulis alasannya, peserta akan membacanya (minimal 5 karakter):",
      );

      if (alasan === null) return;
      alasan = alasan.trim();
      if (alasan.length < 5 || alasan.length > 255) {
        toast.error("Alasan harus 5 sampai 255 karakter.");
        return;
      }
    }

    verifyMutation.mutate(
      { registrationId, action, alasan },
      {
        onSuccess: (res) => {
          toast.success(res?.message || "Berhasil.");
        },
        onError: (err) => {
          toast.error(err?.response?.data?.message || "Gagal memverifikasi.");
        },
      },
    );
  };

  if (selectedFestival === null || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <SkeletonTable
          rows={5}
          cols={4}
          className="rounded-2xl bg-white/70 p-4 sm:p-6 shadow-sm"
        />
      </div>
    );
  }

  // Pencarian lokal: nama peserta, nama lembaga, nama lomba, atau nomor invoice.
  const kataKunci = q.trim().toLowerCase();

  const paymentsTampil = kataKunci
    ? payments.filter((payment) => {
        const kolom = [
          payment.event?.nama,
          payment.institution?.nama,
          payment.user?.nama,
          payment.user?.email,
          payment.order_id,
          payment.id ? String(payment.id) : null,
        ];

        return kolom.some((nilai) =>
          String(nilai ?? "").toLowerCase().includes(kataKunci)
        );
      })
    : payments;

  /*
   * Satu invoice bisa menaungi beberapa anggota (Halaqah massal): semua baris
   * berbagi `order_id`. Tanpa pengelompokan, peserta melihat 3 kartu identik
   * untuk satu tagihan dan mengira terdaftar 3 kali.
   */
  const urutStatus = ["settlement", "success", "menunggu_verifikasi", "pending", "expired", "expire"];

  const kelompok = [];
  const petaKelompok = new Map();

  paymentsTampil.forEach((payment) => {
    const kunci = payment.order_id || `id-${payment.id}`;

    if (!petaKelompok.has(kunci)) {
      const baru = {
        ...payment,
        key: kunci,
        jumlah: 0,
        anggota: [],
        semua_status: [],
      };

      petaKelompok.set(kunci, baru);
      kelompok.push(baru);
    }

    const grup = petaKelompok.get(kunci);

    grup.jumlah += 1;
    grup.anggota.push(payment);
    grup.semua_status.push(payment.status_pembayaran);

    // Status kartu mencerminkan baris terkuat: lunas menang atas hangus —
    // dulu hangus dicek lebih dulu, sehingga invoice massal yang sebagian
    // hangus dan sebagian sudah di-ACC tetap bertuliskan "Hangus" dan panitia
    // mengira persetujuannya tidak masuk.
    const adaLunas = grup.semua_status.some((s) => ["settlement", "success"].includes(s));
    const adaVerifikasi = grup.semua_status.includes("menunggu_verifikasi");

    const adaHangus = grup.semua_status.some((s) => ["expired", "expire"].includes(s));
    grup.status_pembayaran = adaLunas
      ? "settlement"
      : adaHangus
        ? "expired"
        : adaVerifikasi
          ? "menunggu_verifikasi"
          : grup.semua_status.find((s) => urutStatus.includes(s)) || payment.status_pembayaran;
  });

  const totalPages =
    Math.ceil(kelompok.length / perPage) || 1;

  const halamanAman = Math.min(page, totalPages);

  const paginatedPayments = kelompok.slice(
    (halamanAman - 1) * perPage,
    halamanAman * perPage
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* HEADER */}

      <PageHeader
        title="Pembayaran"
        description="Daftar seluruh transaksi pembayaran event Anda"
      />

      {/* GABUNG TAGIHAN (khusus peserta) */}
      {!isAdminView && <TotalTagihanCard />}

      {/* FILTER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto] lg:items-center">
          {/* filter status (kunci verifikasi manual) */}
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0 lg:pb-0">
            {[
              ["all", "Semua"],
              ["menunggu_verifikasi", "Menunggu Verifikasi"],
              ["settlement", "Lunas"],
              ["pending", "Menunggu Bayar"],
              ["expired", "Hangus"],
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => {
                  setStatusFilter(value);
                  setPage(1);
                }}
                aria-pressed={statusFilter === value}
                className={`min-h-11 shrink-0 rounded-xl px-4 text-sm font-semibold transition ${
                  statusFilter === value
                    ? "bg-green-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-green-300 hover:text-green-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              aria-label="Cari pembayaran"
              placeholder="Cari nama, lomba, atau no. tagihan"
              className="w-full lg:w-72 rounded-xl border border-slate-200 py-3 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <select
            value={selectedFestival}
            onChange={(e) => {
              setSelectedFestival(e.target.value);
              setPage(1);
            }}
            aria-label="Pilih festival"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none lg:w-56 focus:border-emerald-500"
          >
            <option value="all">
              Semua Festival
            </option>

            {festivals.map((festival) => (
              <option
                key={festival.id}
                value={String(festival.id)}
              >
                {festival.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* EMPTY */}
      {isError && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p>Daftar pembayaran gagal dimuat.</p>
          <button type="button" className="mt-1 min-h-11 font-bold underline" disabled={isFetching} onClick={() => refetch()}>
            Muat ulang daftar
          </button>
        </div>
      )}
      {!isError && payments.length === 0 && (
        <ListEmpty
          icon={Receipt}
          title={statusFilter === "menunggu_verifikasi" ? "Belum ada bukti menunggu verifikasi" : "Belum ada transaksi"}
          description={statusFilter === "menunggu_verifikasi"
            ? "Bukti transfer yang berhasil diunggah akan muncul di sini sesuai pilihan festival."
            : "Tidak ada transaksi untuk festival dan status yang dipilih."}
        />
      )}

      {payments.length > 0 && paymentsTampil.length === 0 && (
        <ListEmpty
          icon={Receipt}
          title="Tidak ada hasil"
          description={`Tidak ada pembayaran yang cocok dengan "${q.trim()}".`}
        />
      )}

      {/* ── PEMBELIAN VOTE BERBAYAR (admin) ── */}
      {isAdminView && (
        <AdminVotePurchases baseUrl={baseUrl} />
      )}

      {/* LIST */}
      <div className="grid gap-4 xl:grid-cols-2">
        {paginatedPayments.map((payment) => (
          <PaymentCard
            key={payment.key}
            payment={payment}
            invoiceUrl={`${basePath}/payments/${payment.order_id}?festival=${selectedFestival}`}
            isAdminView={isAdminView}
            isSuperAdmin={isSuperAdmin}
            baseUrl={baseUrl}
            sibuk={verifyMutation.isPending}
            sibukId={cancellingId ?? deletingId}
            onVerify={handleVerify}
            onCancel={handleCancelPayment}
            onDelete={handleDeleteRegistration}
            onWakil={bukaWakil}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <DataTablePagination
          page={halamanAman}
          totalPages={totalPages}
          perPage={perPage}
          total={kelompok.length}
          onPageChange={setPage}
          onPerPageChange={(n) => {
            setPerPage(n);
            setPage(1);
          }}
        />
      )}

      {wakil && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-slate-900">Ganti perwakilan</h2>
            <p className="mt-1 text-xs text-slate-500">
              {wakil.payment.institution?.nama} · {wakil.payment.event?.nama}
            </p>

            {wakil.loading ? (
              <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
                <Loader2 size={16} className="animate-spin" /> Memuat anggota…
              </div>
            ) : (
              <select
                aria-label="Anggota perwakilan"
                value={wakil.value}
                onChange={(e) =>
                  setWakil((prev) => ({ ...prev, value: e.target.value }))
                }
                className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">Pilih anggota</option>
                {wakil.members
                  .filter((m) => m.mpjapps_id)
                  .map((m) => (
                    <option key={m.mpjapps_id} value={m.mpjapps_id}>
                      {m.nama || m.niam}
                      {m.niam ? ` · ${m.niam}` : ""}
                    </option>
                  ))}
              </select>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setWakil(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={simpanWakil}
                disabled={wakil.loading || wakil.saving || !wakil.value}
                className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
              >
                {wakil.saving && <Loader2 size={14} className="animate-spin" />}
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ PEMBELIAN VOTE BERBAYAR (Admin) ============ */

function AdminVotePurchases({ baseUrl }) {
  const { data } = useAdminVotePurchases();
  const verifyMutation = useVerifyVotePurchase();
  const cancelMutation = useCancelVotePurchase();
  const deleteMutation = useDeleteVotePurchase();

  // Batalkan persetujuan: kuota tambahan dicabut, pembelian kembali antre.
  const handleCancel = (id) => {
    if (
      !window.confirm(
        "Batalkan persetujuan pembelian vote ini? Kuota tambahan langsung dicabut dan pembelian kembali menunggu verifikasi.",
      )
    )
      return;

    cancelMutation.mutate(id, {
      onSuccess: (res) => toast.success(res?.message || "Persetujuan dibatalkan."),
      onError: (err) =>
        toast.error(err?.response?.data?.message || "Gagal membatalkan."),
    });
  };

  // Hapus data: dipakai untuk unggahan uji coba / salah input.
  const handleDelete = (id, nama) => {
    if (
      !window.confirm(
        `Hapus data pembelian vote ${nama ? "milik " + nama : "ini"}? Data tidak bisa dikembalikan.${" "}Bila pembelian sudah disetujui, kuotanya ikut hilang.`,
      )
    )
      return;

    deleteMutation.mutate(id, {
      onSuccess: (res) => toast.success(res?.message || "Pembelian vote dihapus."),
      onError: (err) =>
        toast.error(err?.response?.data?.message || "Gagal menghapus."),
    });
  };

  // Respons berupa paginator { data: [...] } — tangani juga bentuk array biasa
  const raw = data?.data;
  const allItems = Array.isArray(raw) ? raw : raw?.data ?? [];

  const items = allItems.filter((i) => i.status === "menunggu_verifikasi");

  // Riwayat tetap tampil setelah diverifikasi — sebelumnya baris hilang
  // begitu disetujui sehingga admin mengira datanya lenyap.
  const riwayat = allItems.filter((i) => i.status !== "menunggu_verifikasi");

  if (allItems.length === 0) return null;

  const formatRp = (n) =>
    "Rp " + Number(n || 0).toLocaleString("id-ID");

  const formatWaktu = (v) =>
    v
      ? new Date(v).toLocaleString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-";

  const badgeStatus = (status) => {
    if (status === "settlement" || status === "success")
      return {
        label: "Disetujui",
        cls: "bg-green-100 text-green-700 ring-green-200",
      };
    if (status === "ditolak" || status === "reject" || status === "failed")
      return {
        label: "Ditolak",
        cls: "bg-red-100 text-red-600 ring-red-200",
      };
    if (status === "pending" || status === "menunggu_pembayaran")
      return {
        label: "Menunggu Dibayar",
        cls: "bg-slate-100 text-slate-600 ring-slate-200",
      };
    return {
      label: status || "-",
      cls: "bg-slate-100 text-slate-600 ring-slate-200",
    };
  };

  const handleVerify = (id, action) => {
    const confirmMsg =
      action === "accept"
        ? "Setujui pembelian vote ini? Kuota vote tambahan langsung aktif."
        : "Tolak pembelian vote ini?";

    if (!window.confirm(confirmMsg)) return;

    verifyMutation.mutate(
      { id, action },
      {
        onSuccess: (res) =>
          toast.success(res?.message || "Berhasil."),
        onError: (err) =>
          toast.error(err?.response?.data?.message || "Gagal memverifikasi."),
      },
    );
  };

  return (
    <div className="rounded-2xl border border-amber-200 bg-white p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
          <Vote size={20} />
        </span>
        <div>
          <h2 className="font-black text-slate-900">
            Pembelian Vote Berbayar
          </h2>
          <p className="text-sm text-slate-500">
            {items.length > 0
              ? `${items.length} pembelian menunggu verifikasi bukti`
              : "Tidak ada pembelian yang menunggu verifikasi"}
            {riwayat.length > 0 && ` • ${riwayat.length} sudah diverifikasi`}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center gap-4 rounded-2xl border border-amber-100 bg-amber-50/40 p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900">
                {item.voting?.event?.nama || "Event"}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                {item.voter_nama || "-"}
                {item.voter_email ? ` • ${item.voter_email}` : ""}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-amber-700">
                {item.qty} vote × {formatRp(item.amount / Math.max(1, item.qty))}{" "}
                = {formatRp(item.amount)}
              </p>
            </div>

            {item.proof_path && (
              <img
                src={
                  item.proof_url || `${baseUrl}/storage/${item.proof_path}`
                }
                alt="Bukti pembayaran vote"
                className="max-h-28 rounded-xl border border-amber-100 bg-white object-contain"
              />
            )}

            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => handleVerify(item.id, "accept")}
                disabled={verifyMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-bold text-white shadow transition hover:bg-green-700 disabled:opacity-50"
              >
                <Check size={15} />
                Setujui
              </button>

              <button
                onClick={() => handleVerify(item.id, "reject")}
                disabled={verifyMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <X size={15} />
                Tolak
              </button>

              <button
                onClick={() => handleDelete(item.id, item.voter_nama)}
                disabled={deleteMutation.isPending}
                title="Hapus data pembelian vote"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <Trash2 size={15} />
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {riwayat.length > 0 && (
        <details className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
          <summary className="cursor-pointer text-sm font-bold text-slate-700">
            Riwayat verifikasi ({riwayat.length}), klik untuk lihat
          </summary>

          <div className="mt-3 space-y-2">
            {riwayat.map((item) => {
              const badge = badgeStatus(item.status);

              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-800">
                      {item.voting?.event?.nama || "Event"}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {item.voter_nama || "-"}
                      {item.voter_email ? ` • ${item.voter_email}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.qty} vote = {formatRp(item.amount)} •{" "}
                      {formatWaktu(item.updated_at || item.created_at)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-black ring-1 ${badge.cls}`}
                  >
                    {badge.label}
                  </span>

                  {item.proof_path && (
                    <a
                      href={
                        item.proof_url || `${baseUrl}/storage/${item.proof_path}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-green-300 hover:text-green-700"
                    >
                      Bukti
                    </a>
                  )}

                  {item.submission_id != null && (
                    <span className="text-xs font-medium text-slate-600">QRIS otomatis</span>
                  )}

                  {item.submission_id == null && (item.status === "settlement" || item.status === "success") && (
                    <button
                      onClick={() => handleCancel(item.id)}
                      disabled={cancelMutation.isPending}
                      title="Batalkan persetujuan, pembelian kembali menunggu verifikasi"
                      className="shrink-0 rounded-lg border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-700 transition hover:bg-amber-50 disabled:opacity-50"
                    >
                      Batalkan
                    </button>
                  )}

                  {item.submission_id == null && (
                    <button
                      onClick={() => handleDelete(item.id, item.voter_nama)}
                      disabled={deleteMutation.isPending}
                      title="Hapus data pembelian vote"
                      className="shrink-0 rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </details>
      )}

    </div>
  );
}
