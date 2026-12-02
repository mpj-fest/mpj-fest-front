import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CheckCircle,
  Clock3,
  MapPin,
  CreditCard,
  UploadCloud,
  ImageIcon,
  Landmark,
  Loader2,
  QrCode,
  ShieldCheck,
  Copy,
  Check,
} from "lucide-react";

import { useRegistrationDetail } from "../hooks/useRegistrationDetail";
import { registrationApi } from "../api/registrationApi";
import { usePaymentConfig } from "@/features/payments/hooks/useManualPayment";
import LoadingState from "@/components/shared/LoadingState";
import MidtransLoader from "@/components/shared/MidtransLoader";

// Midtrans memakai `settlement`, gateway lain `success`. Keduanya lunas.
const LUNAS = ["settlement", "success"];

export default function RegistrationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tersalin, setTersalin] = useState(false);

  const { data, isLoading, isError } = useRegistrationDetail(id);
  const { data: paymentConfig } = usePaymentConfig();

  const apiUrl = import.meta.env.VITE_API_URL || "";
  const baseUrl = apiUrl.replace(/\/api\/?$/, "");

  const midtransEnabled = !!paymentConfig?.midtrans_enabled;
  const banks = paymentConfig?.bank_accounts || [];
  const qrisUrl = paymentConfig?.qris_url || null;

  const uploadMutation = useMutation({
    mutationFn: (file) => registrationApi.uploadProof(id, file),
    onSuccess: (res) => {
      toast.success(res?.message || "Bukti terkirim.");
      queryClient.invalidateQueries({ queryKey: ["registration", id] });
      queryClient.invalidateQueries({ queryKey: ["my-registrations"] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Gagal mengunggah bukti.");
    },
  });

  if (isLoading) {
    return <LoadingState label="Memuat detail registrasi…" />;
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-4xl space-y-10 py-16 text-center text-slate-500">
        Data registrasi tidak ditemukan
      </div>
    );
  }

  const registration = data?.data;
  const event = registration?.event;
  const status = registration?.status_pembayaran;

  const handlePaySnap = () => {
    if (!window.snap) {
      toast.error("Midtrans belum dimuat");
      return;
    }
    if (!registration?.snap_token) {
      toast.error("Token pembayaran tidak ditemukan");
      return;
    }
    window.snap.pay(registration.snap_token, {
      onSuccess: () => {
        toast.success("Pembayaran berhasil");
        setTimeout(() => navigate("/participant/my-events"), 1200);
      },
      onPending: () => {
        toast.info("Menunggu pembayaran");
        queryClient.invalidateQueries({ queryKey: ["registration", id] });
      },
      onError: () => toast.error("Pembayaran gagal"),
    });
  };

  const tagihan = registration?.tagihan;
  const nominalTransfer = Number(tagihan?.total ?? registration?.total_amount ?? 0);
  const formatRupiah = (nilai) =>
    "Rp " + new Intl.NumberFormat("id-ID").format(Number(nilai) || 0);

  const handleCopyNominal = async () => {
    const teks = String(nominalTransfer);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(teks);
      } else {
        const area = document.createElement("textarea");
        area.value = teks;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
      setTersalin(true);
      toast.success("Nominal disalin: " + formatRupiah(teks));
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      toast.error("Gagal menyalin. Salin manual: " + teks);
    }
  };

  const handleProofUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadMutation.mutate(file);
    e.target.value = "";
  };

  const proofUrl = registration?.proof_path
    ? `${baseUrl}/storage/${registration.proof_path}`
    : null;

  const canUploadManual =
    (status === "pending" || status === "menunggu_verifikasi") &&
    !midtransEnabled;

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      {/* Muat Midtrans hanya bila mode midtrans aktif (cadangan) */}
      {midtransEnabled && <MidtransLoader />}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        {/* HEADER */}
        <div className="border-b border-slate-100 p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
              {event?.kategori}
            </span>

            <StatusBadge status={status} />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-900 md:text-3xl">
            {event?.nama}
          </h1>

          <p className="mt-3 text-slate-600">
            Order ID: {registration?.order_id}
          </p>
        </div>

        {/* CONTENT */}
        <div className="p-6 md:p-8">
          <div className="grid gap-6 md:grid-cols-2">
            <Info icon={<CreditCard size={18} />} label="Status" value={STATUS_LABEL[status] || status} />
            <Info icon={<MapPin size={18} />} label="Jenis" value={event?.jenis} />
            <Info icon={<MapPin size={18} />} label="Kategori" value={event?.kategori} />
            <Info icon={<MapPin size={18} />} label="Lokasi" value={event?.lokasi} />
          </div>

          {/* ── AREA PEMBAYARAN ── */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            {/* MIDTRANS (dormant — aktif bila config.midtrans_enabled) */}
            {status === "pending" && midtransEnabled && (
              <button
                onClick={handlePaySnap}
                className="h-12 w-full rounded-xl bg-green-600 font-semibold text-white transition-colors hover:bg-green-700"
              >
                Bayar Sekarang (Midtrans)
              </button>
            )}

            {/* MANUAL: instruksi + upload bukti */}
            {!midtransEnabled && status !== "settlement" && (
              <div className="overflow-hidden rounded-3xl border border-slate-200">
                <div className="bg-gradient-to-r from-emerald-50 to-green-50 px-6 py-4">
                  <h3 className="flex items-center gap-2 font-bold text-slate-900">
                    <CreditCard size={18} className="text-emerald-600" />
                    Pembayaran Manual
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Transfer ke rekening di bawah atau scan QRIS, lalu unggah
                    bukti pembayaran. Admin akan memverifikasinya secara manual.
                  </p>
                </div>

                <div className="space-y-5 p-6">
                  {/* nominal transfer */}
                  {nominalTransfer > 0 && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        Jumlah yang harus ditransfer
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3">
                        <p className="text-2xl font-black tracking-tight text-emerald-900">
                          {formatRupiah(nominalTransfer)}
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyNominal}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                        >
                          {tersalin ? <Check size={14} /> : <Copy size={14} />}
                          {tersalin ? "Tersalin" : "Salin nominal"}
                        </button>
                      </div>
                      {Array.isArray(tagihan?.rincian) && tagihan.rincian.length > 0 && (
                        <div className="mt-3 space-y-2 border-t border-emerald-200 pt-3">
                          {tagihan.rincian.map((baris) => (
                            <div key={baris.registration_id} className="text-xs text-emerald-900">
                              <p className="flex items-start justify-between gap-3 font-semibold">
                                <span>{baris.event_name}</span>
                                <span className="shrink-0">{formatRupiah(baris.total)}</span>
                              </p>
                              <p className="mt-0.5 flex flex-wrap gap-x-2 text-emerald-800/80">
                                <span>Harga tiket {formatRupiah(baris.harga)}</span>
                                {baris.potongan > 0 && (
                                  <span className="text-rose-700">
                                    − Potongan {baris.potongan_label || "panitia"}{" "}
                                    {formatRupiah(baris.potongan)}
                                  </span>
                                )}
                                {baris.addons > 0 && (
                                  <span>+ Tambahan {formatRupiah(baris.addons)}</span>
                                )}
                              </p>
                            </div>
                          ))}
                          {tagihan?.kode_unik > 0 && (
                            <p className="flex justify-between gap-3 text-xs text-emerald-900">
                              <span>Kode unik</span>
                              <span className="font-semibold">{formatRupiah(tagihan.kode_unik)}</span>
                            </p>
                          )}
                        </div>
                      )}
                      <p className="mt-2 text-xs text-emerald-800/80">
                        {tagihan?.kode_unik > 0
                          ? `Sudah termasuk kode unik ${formatRupiah(tagihan.kode_unik)} — transfer tepat sampai 3 angka terakhir agar mudah diverifikasi.`
                          : "Transfer tepat sejumlah nominal di atas."}
                        {tagihan?.jumlah > 1
                          ? ` Nominal ini untuk ${tagihan.jumlah} kegiatan dalam satu invoice — cukup satu kali transfer.`
                          : ""}
                      </p>
                    </div>
                  )}

                  {/* rekening */}
                  {banks.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {banks.map((b, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm ring-1 ring-slate-100">
                            <Landmark size={20} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                              {b.bank_name}
                            </p>
                            <p className="truncate font-black text-slate-900">
                              {b.account_number}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              a.n. {b.account_holder || "-"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* QRIS */}
                  {qrisUrl && (
                    <div className="flex flex-wrap items-center gap-5">
                      <img
                        src={qrisUrl}
                        alt="QRIS"
                        className="h-36 w-36 rounded-2xl border border-slate-200 bg-white object-cover p-1"
                      />
                      <div className="max-w-xs text-sm text-slate-500">
                        <QrCode size={16} className="mb-1 text-emerald-600" />
                        Scan QRIS memakai aplikasi m-banking / e-wallet kamu,
                        lalu unggah bukti bayarnya.
                      </div>
                    </div>
                  )}

                  {banks.length === 0 && !qrisUrl && (
                    <p className="text-sm text-slate-400">
                      Metode pembayaran belum diatur panitia — hubungi panitia
                      untuk info pembayaran.
                    </p>
                  )}

                  {/* status menunggu verifikasi */}
                  {status === "menunggu_verifikasi" && (
                    <div className="flex items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-sm text-indigo-700">
                      <Loader2 size={17} className="shrink-0 animate-spin" />
                      Bukti sedang diverifikasi admin — pantau status ini ya.
                    </div>
                  )}

                  {/* bukti lama */}
                  {proofUrl && (
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-100 p-3">
                      <img
                        src={proofUrl}
                        alt="Bukti transfer"
                        className="h-16 w-16 rounded-xl border border-slate-100 object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-700">
                          Bukti yang sudah dikirim
                        </p>
                        <p className="text-xs text-slate-400">
                          {status === "menunggu_verifikasi"
                            ? "Menunggu verifikasi admin."
                            : "Kamu dapat mengirim ulang bukti."}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* upload */}
                  {canUploadManual && (
                    <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 px-5 py-6 text-sm font-semibold text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-50">
                      {uploadMutation.isPending ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Mengunggah…
                        </>
                      ) : (
                        <>
                          <UploadCloud size={18} />
                          {status === "menunggu_verifikasi"
                            ? "Kirim Ulang Bukti Pembayaran"
                            : "Unggah Bukti Pembayaran (foto/SS transfer)"}
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleProofUpload}
                        disabled={uploadMutation.isPending}
                      />
                    </label>
                  )}
                </div>
              </div>
            )}

            {/* SETTLEMENT → aksi lanjutan */}
            {LUNAS.includes(status) && event?.jenis === "lomba" && (
              <button
                onClick={() =>
                  navigate(`/participant/submissions/${registration.id}`)
                }
                className="h-12 w-full rounded-xl border border-blue-200 bg-blue-50 font-semibold text-blue-700 transition-colors hover:bg-blue-100"
              >
                Upload Karya
              </button>
            )}

            {LUNAS.includes(status) && event?.jenis === "non_lomba" && (
              <button
                onClick={() =>
                  navigate(`/participant/tickets/${registration.id}`)
                }
                className="h-12 w-full rounded-xl border border-green-200 bg-green-50 font-semibold text-green-700 transition-colors hover:bg-green-100"
              >
                Lihat Tiket
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= STATUS ================= */

const STATUS_CONFIG = {
  pending: {
    className: "bg-amber-100 text-amber-700",
    icon: <Clock3 size={14} />,
  },
  menunggu_verifikasi: {
    className: "bg-indigo-100 text-indigo-700",
    icon: <ShieldCheck size={14} />,
  },
  settlement: {
    className: "bg-green-100 text-green-700",
    icon: <CheckCircle size={14} />,
  },
  expire: {
    className: "bg-red-100 text-red-600",
    icon: <Clock3 size={14} />,
  },
  cancel: {
    className: "bg-red-100 text-red-600",
    icon: <Clock3 size={14} />,
  },
};

const STATUS_LABEL = {
  pending: "Menunggu Pembayaran",
  menunggu_verifikasi: "Menunggu Verifikasi",
  settlement: "Lunas",
  expire: "Kadaluarsa",
  cancel: "Dibatalkan",
};

function StatusBadge({ status }) {
  const current = STATUS_CONFIG[status] || STATUS_CONFIG.pending;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${current.className}`}
    >
      {current.icon}
      {STATUS_LABEL[status] || status}
    </span>
  );
}

function Info({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
        {icon}
      </div>

      <div>
        <p className="text-xs uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-1 font-medium text-slate-800">{value || "-"}</p>
      </div>
    </div>
  );
}
