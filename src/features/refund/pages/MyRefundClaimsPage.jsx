import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  CircleDollarSign,
  Info,
  Loader2,
  RefreshCcw,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { useMyRegistrations } from "@/features/registration/hooks/useMyRegistrations";
import { usePaymentConfig } from "@/features/payments/hooks/useManualPayment";
import { refundApi } from "../api/refundApi";

const rupiah = (nilai) =>
  `Rp ${Number(nilai || 0).toLocaleString("id-ID")}`;

const STATUS_GAYA = {
  diajukan: "bg-amber-50 text-amber-700 border-amber-200",
  diverifikasi: "bg-sky-50 text-sky-700 border-sky-200",
  dicairkan: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ditolak: "bg-rose-50 text-rose-700 border-rose-200",
};

const LANGKAH = ["diajukan", "diverifikasi", "dicairkan"];

/** Klaim dana peserta: refund kelebihan bayar & cashback bundling. */
export default function MyRefundClaimsPage() {
  const queryClient = useQueryClient();

  const { data: regData, isLoading: regLoading } = useMyRegistrations();
  const registrations = (regData?.data || []).filter(
    (item) => item.status_pembayaran === "settlement"
  );

  const { data: claimData, isLoading: claimLoading } = useQuery({
    queryKey: ["my-refund-claims"],
    queryFn: refundApi.mine,
  });
  const claims = claimData?.data || [];

  const { data: paymentConfig } = usePaymentConfig();
  const refundOpen = !!paymentConfig?.refund_enabled;
  const cashbackOpen = !!paymentConfig?.cashback_enabled;
  const programTutup = !refundOpen && !cashbackOpen;

  const [form, setForm] = useState({
    registration_id: "",
    jenis: "cashback",
    alasan: "",
    bukti: null,
  });

  // Sesuaikan pilihan dengan program yang dibuka panitia.
  useEffect(() => {
    if (!paymentConfig) return;
    setForm((f) => {
      if (f.jenis === "cashback" && !cashbackOpen && refundOpen) {
        return { ...f, jenis: "refund" };
      }
      if (f.jenis === "refund" && !refundOpen && cashbackOpen) {
        return { ...f, jenis: "cashback" };
      }
      return f;
    });
  }, [paymentConfig, cashbackOpen, refundOpen]);

  const ajukan = useMutation({
    mutationFn: () =>
      refundApi.ajukan({
        registrationId: form.registration_id,
        jenis: form.jenis,
        alasan: form.alasan,
        bukti: form.bukti,
      }),
    onSuccess: (res) => {
      toast.success(res?.message || "Klaim diajukan");
      setForm({ registration_id: "", jenis: "cashback", alasan: "", bukti: null });
      queryClient.invalidateQueries({ queryKey: ["my-refund-claims"] });
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal mengajukan klaim"),
  });

  const kirim = () => {
    if (programTutup) {
      toast.error("Program klaim dana belum dibuka panitia.");
      return;
    }
    if (!form.registration_id) {
      toast.error("Pilih pendaftaran yang mau diklaim");
      return;
    }
    if (form.alasan.trim().length < 5) {
      toast.error("Tulis alasan klaim minimal 5 karakter");
      return;
    }
    ajukan.mutate();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Wallet className="h-3.5 w-3.5" /> Klaim dana
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Refund &amp; cashback
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Ajukan pengembalian dana atau cashback untuk pendaftaran yang sudah
          lunas. Panitia memverifikasi, lalu mentransfer manual dan mengunggah
          bukti.
        </p>
      </header>

      {programTutup ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <b>Program klaim dana belum dibuka panitia.</b> Formulir pengajuan
            aktif otomatis begitu refund atau cashback dibuka.
          </p>
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-800">Ajukan klaim</h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Pendaftaran lunas
            </span>
            <select
              value={form.registration_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, registration_id: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">
                {regLoading ? "Memuat…" : "— pilih pendaftaran —"}
              </option>
              {registrations.map((reg) => (
                <option key={reg.id} value={reg.id}>
                  {reg.event?.nama || `Registrasi #${reg.id}`} ·{" "}
                  {rupiah(reg.total_amount ?? reg.nominal ?? reg.event?.htm)}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Jenis</span>
            <select
              value={form.jenis}
              onChange={(e) => setForm((f) => ({ ...f, jenis: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              {cashbackOpen && (
                <option value="cashback">Cashback bundling</option>
              )}
              {refundOpen && (
                <option value="refund">Refund kelebihan bayar</option>
              )}
              {programTutup && (
                <option value="">Program belum dibuka</option>
              )}
            </select>
          </label>
        </div>

        <label className="mt-3 block text-sm">
          <span className="mb-1 block font-medium text-slate-700">Alasan</span>
          <textarea
            rows={3}
            value={form.alasan}
            onChange={(e) => setForm((f) => ({ ...f, alasan: e.target.value }))}
            placeholder="Contoh: ikut 4 lomba sesuai paket bundling"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </label>

        <label className="mt-3 block text-sm">
          <span className="mb-1 block font-medium text-slate-700">
            Bukti pendukung (opsional)
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setForm((f) => ({ ...f, bukti: e.target.files?.[0] || null }))
            }
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </label>

        <button
          type="button"
          onClick={kirim}
          disabled={ajukan.isPending || programTutup}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {ajukan.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CircleDollarSign className="h-4 w-4" />
          )}
          Kirim klaim
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-800">Klaim saya</h2>

        {claimLoading ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat…
          </p>
        ) : claims.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Belum ada klaim.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {claims.map((claim) => (
              <li
                key={claim.id}
                className="rounded-xl border border-slate-200 p-4 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-medium text-slate-900">
                    {claim.registration?.event?.nama || "Registrasi"} ·{" "}
                    {claim.jenis === "cashback" ? "Cashback" : "Refund"}
                  </div>
                  <span
                    className={[
                      "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                      STATUS_GAYA[claim.status] ||
                        "border-slate-200 bg-slate-50 text-slate-600",
                    ].join(" ")}
                  >
                    {claim.status}
                  </span>
                </div>

                <div className="mt-1 text-slate-600">
                  Nominal {rupiah(claim.amount)}
                </div>
                <p className="mt-1 text-slate-500">{claim.alasan}</p>

                {claim.catatan_admin && (
                  <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    Catatan panitia: {claim.catatan_admin}
                  </p>
                )}

                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  {LANGKAH.map((step, i) => {
                    const aktif =
                      claim.status === step ||
                      LANGKAH.indexOf(claim.status) > i ||
                      (claim.status === "dicairkan" && i <= 2);
                    return (
                      <span key={step} className="inline-flex items-center gap-1">
                        <BadgeCheck
                          className={[
                            "h-3.5 w-3.5",
                            aktif ? "text-emerald-600" : "text-slate-300",
                          ].join(" ")}
                        />
                        <span className={aktif ? "text-slate-700" : ""}>
                          {step}
                        </span>
                        {i < LANGKAH.length - 1 && (
                          <RefreshCcw className="h-3 w-3 text-slate-300" />
                        )}
                      </span>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
