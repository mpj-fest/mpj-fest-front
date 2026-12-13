import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { QrCode, Vote, X } from "lucide-react";

import {
  cekVoteQris,
  getVotePaymentConfig,
  payVoteQris,
} from "@/api/votingApi";
import PaidVoteThanks from "./PaidVoteThanks";
import { readPendingPurchase, savePendingPurchase } from "../pendingPurchase";

export default function BuyVoteModal({ open, ...props }) {
  return open ? <BuyVoteCheckout {...props} /> : null;
}

function mergeStatus(current, next) {
  if (!next || current.purchase_id !== next.purchase_id) return { ...current };
  return { ...current, ...Object.fromEntries(Object.entries(next).filter(([, value]) => value != null && value !== "")) };
}

function BuyVoteCheckout({
  onClose,
  slug,
  eventName = "",
  pricePerVote = 0,
  submissionId = null,
  voterId,
  onVoted,
}) {
  const { data: paymentConfig, isPending: loadingConfig, isError: configError, refetch: reloadConfig } = useQuery({
    queryKey: ["voting-payment-config"],
    queryFn: getVotePaymentConfig,
    gcTime: 0,
  });

  const [qris, setQris] = useState(() => readPendingPurchase(localStorage, slug, voterId));
  const [memuatQris, setMemuatQris] = useState(false);
  const [qtyInput, setQtyInput] = useState("1");
  const [checking, setChecking] = useState(false);
  const [pollStopped, setPollStopped] = useState(false);
  const poll = useRef(null);

  const purchaseId = qris?.purchase_id;
  const pending = Boolean(purchaseId) && qris.status === "pending";

  useEffect(() => {
    savePendingPurchase(localStorage, slug, voterId, qris);
  }, [slug, voterId, qris]);

  useEffect(() => {
    if (!pending || checking) return;
    if (poll.current?.id !== purchaseId) poll.current = { id: purchaseId, attempts: 0 };
    if (poll.current.attempts >= 16) return;
    let active = true;
    const timer = setTimeout(async () => {
      poll.current.attempts += 1;
      try {
        const result = await cekVoteQris(slug, purchaseId);
        if (active) {
          setQris((current) => mergeStatus(current, result?.data));
          if (poll.current?.attempts >= 16 && result?.data?.status === "pending") setPollStopped(true);
        }
      } catch {
        if (active) {
          setQris((current) => ({ ...current }));
          if (poll.current?.attempts >= 16) setPollStopped(true);
        }
      }
    }, 8000);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pending, purchaseId, slug, checking, qris]);

  // An elapsed timer cannot silently stop; manual checks remain available.
  const automaticChecksEnded = pending && pollStopped;

  const bisaQrisOnline = Boolean(paymentConfig?.paymenku_aktif);

  const formatRp = (n) =>
    "Rp " + Number(n || 0).toLocaleString("id-ID");

  const qty = Number(qtyInput);
  const total = Number(pricePerVote) * qty;
  const qtyValid = /^\d+$/.test(qtyInput) && Number.isSafeInteger(qty) && qty > 0 &&
    Number.isSafeInteger(total) && total > 0 && total <= 4294967295;
  const settled = qris?.status === "settlement";
  const count = Number(qris?.votes_applied || 0);
  const locked = pending || settled || memuatQris;

  if (settled && count > 0) {
    return <PaidVoteThanks count={count} onDone={onVoted ?? onClose} />;
  }

  const bayarOnline = async () => {
    if (!qtyValid || locked) return;
    setMemuatQris(true);
    try {
      const res = await payVoteQris(slug, qty, submissionId);
      poll.current = null;
      setPollStopped(false);
      setQris({ ...res.data, submission_id: submissionId });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal membuat pembayaran QRIS.");
    } finally {
      setMemuatQris(false);
    }
  };

  const cekStatus = async () => {
    if (!pending || checking) return;
    setChecking(true);
    try {
      const res = await cekVoteQris(slug, purchaseId);
      setQris((current) => mergeStatus(current, res?.data));
      if (res?.data?.status === "pending") {
        toast.info("Pembayaran belum terkonfirmasi. Tunggu sebentar, lalu cek lagi.");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal mengecek status.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl sm:p-8">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-black text-green-800 ring-1 ring-green-900/10">
              <Vote size={12} />
              Vote Berbayar
            </span>
            <h3 className="mt-3 text-xl font-extrabold text-green-900">
              {submissionId ? "Tambah Vote untuk Karya Ini" : "Jatah Gratis Habis"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {eventName} — setiap vote tambahan{" "}
              <b className="text-green-900">{formatRp(pricePerVote)}</b>.
            </p>
          </div>
          <button
            onClick={onVoted ?? onClose}
            aria-label="Tutup pembelian vote"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-800 transition hover:bg-green-200"
          >
            <X size={16} />
          </button>
        </div>

        {/* CARA BAYAR */}
        <div className="mt-6 space-y-4">
          {/* Jumlah vote */}
          <div className="rounded-2xl border border-green-900/12 bg-white px-4 py-3">
            <label htmlFor="paid-vote-qty" className="text-sm font-bold text-slate-800">
              Jumlah vote
            </label>
            <input
              id="paid-vote-qty"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={qtyInput}
              onChange={(event) => setQtyInput(event.target.value)}
              disabled={locked}
              aria-describedby="paid-vote-qty-help"
              className="mt-2 min-h-11 w-full rounded-xl border border-green-900/15 px-3 text-lg font-bold text-slate-900 focus-visible:outline-2 focus-visible:outline-green-700 disabled:bg-slate-50"
            />
            <p id="paid-vote-qty-help" className={`mt-2 text-xs ${qtyValid ? "text-slate-600" : "text-red-700"}`}>
              {qtyValid ? "Ketik jumlah vote yang ingin dibeli." : "Masukkan jumlah vote yang valid, minimal 1 dan sesuai batas nominal pembayaran."}
            </p>
          </div>

          {/* Nominal + tombol salin */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-green-900/12 bg-green-50 px-4 py-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wide text-green-800">
                Total pembayaran
              </p>
              <p className="text-lg font-black text-green-900">
                {qtyValid ? formatRp(total) : "—"}
              </p>
            </div>

          </div>

          {loadingConfig && <p role="status" className="text-sm text-slate-600">Memuat pilihan pembayaran…</p>}
          {configError && (
            <button type="button" onClick={() => reloadConfig()} className="min-h-11 text-sm font-bold text-red-700 underline">
              Gagal memuat pilihan pembayaran. Coba lagi.
            </button>
          )}
          {(bisaQrisOnline || pending) && (
            <div className="rounded-2xl border border-green-900/12 bg-green-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-700 shadow-sm ring-1 ring-green-900/10">
                  <QrCode size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-green-900">
                    Bayar online (QRIS)
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                    Paling cepat — vote aktif otomatis setelah pembayaran
                    diterima. Tanpa unggah bukti.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={bayarOnline}
                disabled={locked || !qtyValid || !bisaQrisOnline}
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-green-800 px-4 text-sm font-black text-white transition hover:bg-green-700 disabled:opacity-60"
              >
                {memuatQris ? "Menyiapkan…" : pending ? "Menunggu pembayaran" : "Bayar Online (QRIS)"}
              </button>

              {pending && (
                <div className="mt-3 flex flex-col items-center gap-1.5 rounded-xl bg-white p-3 text-center">
                  {automaticChecksEnded && <p role="status" className="text-sm font-semibold text-amber-800">Polling otomatis berhenti. Pembayaran belum terkonfirmasi; gunakan Cek status untuk memeriksa kembali.</p>}
                  {qris.qr_url && <img src={qris.qr_url} alt="QRIS pembayaran vote" className="h-48 w-48 max-w-full object-contain" />}
                  <p className="text-sm text-slate-700">Setelah bayar, kembali ke sini untuk melihat konfirmasinya.</p>
                  {qris.expiration_date && (
                    <p className="text-[11px] text-slate-500">
                      Berlaku sampai{" "}
                      {new Date(qris.expiration_date).toLocaleString("id-ID")}
                    </p>
                  )}
                  {qris.pay_url && (
                    <a
                      href={qris.pay_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-green-800 underline"
                    >
                      Buka halaman pembayaran
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={cekStatus}
                    disabled={checking}
                    className="mt-1 min-h-9 rounded-lg bg-green-100 px-3 text-[11px] font-bold text-green-800 transition hover:bg-green-200 disabled:opacity-60"
                  >
                    {checking ? "Mengecek…" : "Sudah bayar? Cek status"}
                  </button>
                </div>
              )}
            </div>
          )}

          {qris?.status === "rejected" && (
            <p role="status" className="text-sm text-amber-800">Pembayaran QRIS ini sudah tidak berlaku. Buat pembayaran baru jika belum membayar.</p>
          )}
          {settled && (
            <p role="status" className="text-sm text-green-800">Pembayaran diterima. Vote masuk sebagai saldo dan belum diberikan ke karya ini.</p>
          )}
          {paymentConfig && !bisaQrisOnline && !qris && (
            <p role="status" className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
              QRIS untuk vote belum tersedia. Silakan coba lagi nanti.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
