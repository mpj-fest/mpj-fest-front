import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Ban,
  Info,
  Loader2,
  Search,
  Upload,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { useAuthStore } from "@/app/store/authStore";
import { usePaymentConfig } from "@/features/payments/hooks/useManualPayment";
import { refundApi } from "../api/refundApi";

const rupiah = (nilai) => `Rp ${Number(nilai || 0).toLocaleString("id-ID")}`;

const STATUS_GAYA = {
  diajukan: "border-amber-200 bg-amber-50 text-amber-700",
  diverifikasi: "border-sky-200 bg-sky-50 text-sky-700",
  dicairkan: "border-emerald-200 bg-emerald-50 text-emerald-700",
  ditolak: "border-rose-200 bg-rose-50 text-rose-700",
};

/** Antrean klaim refund/cashback untuk panitia. Uang ditransfer manual. */
export default function RefundClaimsAdminPage() {
  const queryClient = useQueryClient();

  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [catatan, setCatatan] = useState({});
  const [bukti, setBukti] = useState({});

  const { data, isLoading } = useQuery({
    queryKey: ["admin-refund-claims", status, q],
    queryFn: () =>
      refundApi.adminIndex({
        ...(status ? { status } : {}),
        ...(q ? { q } : {}),
      }),
  });

  const klaim = data?.data || [];
  const ringkasan = data?.ringkasan || [];

  const role = useAuthStore((s) => s.user?.role);
  const { data: paymentConfig } = usePaymentConfig();
  const refundOpen = !!paymentConfig?.refund_enabled;
  const cashbackOpen = !!paymentConfig?.cashback_enabled;
  const programTutup = !refundOpen && !cashbackOpen;

  const segarkan = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-refund-claims"] });

  const verifikasi = useMutation({
    mutationFn: (id) => refundApi.verify(id, catatan[id] || ""),
    onSuccess: () => {
      toast.success("Klaim diverifikasi");
      segarkan();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal verifikasi"),
  });

  const tolak = useMutation({
    mutationFn: (id) => refundApi.reject(id, catatan[id] || ""),
    onSuccess: () => {
      toast.success("Klaim ditolak");
      segarkan();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal menolak klaim"),
  });

  const cairkan = useMutation({
    mutationFn: (id) => refundApi.disburse(id, bukti[id]),
    onSuccess: () => {
      toast.success("Klaim ditandai sudah dicairkan");
      segarkan();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal menandai pencairan"),
  });

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Wallet className="h-3.5 w-3.5" /> Klaim dana
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Antrean refund &amp; cashback
        </h1>
        <p className="text-sm text-slate-600">
          Verifikasi klaim, tolak dengan alasan, lalu tandai pencairan setelah
          transfer manual dilakukan.
        </p>
      </header>

      <div
        className={[
          "flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm",
          programTutup
            ? "border-amber-200 bg-amber-50 text-amber-800"
            : "border-emerald-200 bg-emerald-50 text-emerald-800",
        ].join(" ")}
      >
        <span className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          {programTutup
            ? "Program klaim dana sedang tertutup. Peserta belum bisa mengajukan klaim."
            : `Program terbuka, refund ${refundOpen ? "aktif" : "mati"}, cashback ${
                cashbackOpen ? "aktif" : "mati"
              }.`}
        </span>

        {role === "super_admin" && (
          <Link
            to="/super-admin/payments/settings"
            className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
          >
            Atur program klaim
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
          <Search className="h-4 w-4 text-slate-500" />
          <input aria-label="Cari nama / pesantren"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama / pesantren"
            className="w-56 bg-transparent text-sm outline-none"
          />
        </div>

        <select aria-label="Saring menurut status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">Semua status</option>
          <option value="diajukan">Diajukan</option>
          <option value="diverifikasi">Diverifikasi</option>
          <option value="dicairkan">Dicairkan</option>
          <option value="ditolak">Ditolak</option>
        </select>

        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
          {ringkasan.map((row) => (
            <span
              key={row.status}
              className="rounded-full border border-slate-200 bg-white px-3 py-1"
            >
              <b className="capitalize">{row.status}</b>: {row.jumlah} ·{" "}
              {rupiah(row.nominal)}
            </span>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Memuat klaim…
        </p>
      ) : klaim.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-sm text-slate-500">
          Tidak ada klaim pada filter ini.
        </div>
      ) : (
        <div className="space-y-3">
          {klaim.map((claim) => (
            <article
              key={claim.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    {claim.user?.nama || "Peserta"} ·{" "}
                    {claim.registration?.institution?.nama || "-"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {claim.registration?.event?.nama || "Lomba"} ·{" "}
                    {claim.registration?.institution?.region || "tanpa regional"}
                  </p>
                </div>
                <span
                  className={[
                    "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                    STATUS_GAYA[claim.status] || "border-slate-200 bg-slate-50",
                  ].join(" ")}
                >
                  {claim.status}
                </span>
              </div>

              <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
                <div>
                  <span className="text-xs text-slate-500">Jenis</span>
                  <div className="font-medium capitalize">{claim.jenis}</div>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Nominal</span>
                  <div className="font-medium">{rupiah(claim.amount)}</div>
                </div>
                <div>
                  <span className="text-xs text-slate-500">WhatsApp</span>
                  <div className="font-medium">{claim.user?.whatsapp || "-"}</div>
                </div>
              </div>

              <p className="mt-2 text-sm text-slate-600">{claim.alasan}</p>

              {claim.status !== "dicairkan" && claim.status !== "ditolak" && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <textarea aria-label="Catatan panitia (wajib saat menolak)"
                    rows={2}
                    value={catatan[claim.id] || ""}
                    onChange={(e) =>
                      setCatatan((prev) => ({ ...prev, [claim.id]: e.target.value }))
                    }
                    placeholder="Catatan panitia (wajib saat menolak)"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    {claim.status === "diajukan" && (
                      <button
                        type="button"
                        onClick={() => verifikasi.mutate(claim.id)}
                        disabled={verifikasi.isPending}
                        className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
                      >
                        <BadgeCheck className="h-3.5 w-3.5" /> Verifikasi
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => tolak.mutate(claim.id)}
                      disabled={tolak.isPending}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                    >
                      <Ban className="h-3.5 w-3.5" /> Tolak
                    </button>
                  </div>
                </div>
              )}

              {claim.status === "diverifikasi" && (
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-emerald-50/60 p-3">
                  <input aria-label="Foto bukti transfer"
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setBukti((prev) => ({
                        ...prev,
                        [claim.id]: e.target.files?.[0] || null,
                      }))
                    }
                    className="text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!bukti[claim.id]) {
                        toast.error("Unggah bukti transfer dulu");
                        return;
                      }
                      cairkan.mutate(claim.id);
                    }}
                    disabled={cairkan.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" /> Tandai dicairkan
                  </button>
                </div>
              )}

              {claim.bukti_cair_path && (
                <p className="mt-2 text-xs text-emerald-700">
                  Bukti transfer sudah diunggah.
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
