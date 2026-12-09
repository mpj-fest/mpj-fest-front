import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Check,
  Copy,
  ImageIcon,
  Landmark,
  Loader2,
  QrCode,
  Send,
  ShieldCheck,
  Vote,
  X,
} from "lucide-react";

import {
  cekVoteQris,
  getVotePaymentConfig,
  payVoteQris,
  purchaseVotes,
} from "@/api/votingApi";
import PaidVoteThanks from "./PaidVoteThanks";

/**
 * Modal beli VOTE TAMBAHAN (kuota gratis habis).
 * Menampilkan QRIS/rekening dari pengaturan pembayaran + upload bukti.
 * Setelah terkirim → status menunggu_verifikasi → admin setujui → kuota aktif.
 */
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
  onVoted,
}) {
  const { data: paymentConfig, isPending: loadingConfig, isError: configError, refetch: reloadConfig } = useQuery({
    queryKey: ["voting-payment-config"],
    queryFn: getVotePaymentConfig,
    gcTime: 0,
  });

  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState("");
  const [qris, setQris] = useState(null);
  const [memuatQris, setMemuatQris] = useState(false);
  const [qtyInput, setQtyInput] = useState("1");
  const [checking, setChecking] = useState(false);
  const [proofSent, setProofSent] = useState(false);
  const poll = useRef(null);

  const purchaseId = qris?.purchase_id;
  const pending = Boolean(purchaseId) && qris.status === "pending";

  useEffect(() => {
    if (!pending || checking) return;
    if (poll.current?.id !== purchaseId) poll.current = { id: purchaseId, attempts: 0 };
    if (poll.current.attempts >= 16) return;
    let active = true;
    const timer = setTimeout(async () => {
      poll.current.attempts += 1;
      try {
        const result = await cekVoteQris(slug, purchaseId);
        if (active) setQris((current) => mergeStatus(current, result?.data));
      } catch {
        if (active) setQris((current) => ({ ...current }));
      }
    }, 8000);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pending, purchaseId, slug, checking, qris]);

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(String(text));
      setCopied(key);
      setTimeout(() => setCopied(""), 1600);
    } catch {
      toast.error("Gagal menyalin — salin manual ya.");
    }
  };

  const banks = paymentConfig?.bank_accounts || [];
  // Kanal QRIS online khusus VOTE berbayar; aktif hanya bila panitia
  // membukanya di Pengaturan Pembayaran (mode uji/publik).
  const bisaQrisOnline = Boolean(paymentConfig?.paymenku_aktif);
  const qrisUrl = paymentConfig?.qris_url || null;

  const formatRp = (n) =>
    "Rp " + Number(n || 0).toLocaleString("id-ID");

  const qty = Number(qtyInput);
  const total = Number(pricePerVote) * qty;
  const qtyValid = /^\d+$/.test(qtyInput) && Number.isSafeInteger(qty) && qty > 0 &&
    Number.isSafeInteger(total) && total > 0 && total <= 4294967295;
  const settled = qris?.status === "settlement";
  const count = Number(qris?.votes_applied || 0);
  const locked = pending || settled || memuatQris || submitting || proofSent;

  if (settled && count > 0) {
    return <PaidVoteThanks count={count} onDone={onVoted ?? onClose} />;
  }

  const bayarOnline = async () => {
    if (!qtyValid || locked) return;
    setMemuatQris(true);
    try {
      const res = await payVoteQris(slug, qty, submissionId);
      setQris(res.data);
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

  const handleUpload = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected || !qtyValid || locked) return;

    // Batas 5 MB — sama dengan aturan di server.
    if (selected.size > 5 * 1024 * 1024) {
      toast.error("Ukuran bukti maksimal 5 MB. Kompres dulu fotonya.");
      e.target.value = "";
      return;
    }

    setFile(selected);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("proof", selected);
      formData.append("qty", String(qty));

      const res = await purchaseVotes(slug, formData);

      toast.success(
        res?.message || "Bukti terkirim — menunggu verifikasi admin.",
      );
      setFile(null);
      e.target.value = "";
      setProofSent(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal mengirim bukti.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[32px] bg-white p-6 shadow-2xl sm:rounded-[32px] sm:p-8">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700 ring-1 ring-amber-200">
              <Vote size={12} />
              Vote Berbayar
            </span>
            <h3 className="mt-3 text-xl font-black text-slate-900">
              {submissionId ? "Tambah Vote untuk Karya Ini" : "Jatah Gratis Habis"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {eventName} — setiap vote tambahan{" "}
              <b className="text-slate-800">{formatRp(pricePerVote)}</b>.
            </p>
          </div>
          <button
            onClick={onVoted ?? onClose}
            aria-label="Tutup pembelian vote"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
          >
            <X size={16} />
          </button>
        </div>

        {/* CARA BAYAR */}
        <div className="mt-6 space-y-4">
          {/* Jumlah vote */}
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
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
              className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-lg font-bold focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:bg-slate-50"
            />
            <p id="paid-vote-qty-help" className={`mt-2 text-xs ${qtyValid ? "text-slate-600" : "text-red-700"}`}>
              {qtyValid ? "Ketik jumlah vote yang ingin dibeli." : "Masukkan jumlah vote yang valid, minimal 1 dan sesuai batas nominal pembayaran."}
            </p>
          </div>

          {/* Nominal + tombol salin */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wide text-emerald-700">
                Total pembayaran
              </p>
              <p className="text-lg font-black text-slate-900">
                {qtyValid ? formatRp(total) : "—"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copy(total, "nominal")}
              disabled={!qtyValid}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-emerald-700 shadow-sm ring-1 ring-emerald-200 transition hover:bg-emerald-50"
            >
              {copied === "nominal" ? (
                <>
                  <Check size={13} /> Tersalin
                </>
              ) : (
                <>
                  <Copy size={13} /> Salin nominal
                </>
              )}
            </button>
          </div>

          {loadingConfig && <p role="status" className="text-sm text-slate-600">Memuat pilihan pembayaran…</p>}
          {configError && (
            <button type="button" onClick={() => reloadConfig()} className="min-h-11 text-sm font-bold text-red-700 underline">
              Gagal memuat pilihan pembayaran. Coba lagi.
            </button>
          )}
          {bisaQrisOnline && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm ring-1 ring-emerald-100">
                  <QrCode size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-slate-900">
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
                disabled={locked || !qtyValid}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-black text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {memuatQris ? "Menyiapkan…" : pending ? "Menunggu pembayaran" : "Bayar Online (QRIS)"}
              </button>

              {pending && (
                <div className="mt-3 flex flex-col items-center gap-1.5 rounded-xl bg-white p-3 text-center">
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
                      className="text-[11px] font-bold text-emerald-700 underline"
                    >
                      Buka halaman pembayaran
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={cekStatus}
                    disabled={checking}
                    className="mt-1 rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-200 disabled:opacity-60"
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
            <p role="status" className="text-sm text-emerald-800">Pembayaran diterima. Vote masuk sebagai saldo dan belum diberikan ke karya ini.</p>
          )}
          {proofSent && (
            <p role="status" className="text-sm text-emerald-800">Bukti terkirim. Vote tersedia setelah panitia menyetujui pembayaran.</p>
          )}
          {!pending && !settled && !proofSent && !memuatQris && (
            <>
          {banks.length > 0 && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {banks.map((b, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm ring-1 ring-slate-100">
                    <Landmark size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">
                      {b.bank_name}
                    </p>
                    <p className="truncate text-sm font-black text-slate-900">
                      {b.account_number}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      a.n. {b.account_holder || "-"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(b.account_number, "rek-" + i)}
                    aria-label={`Salin nomor rekening ${b.bank_name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm ring-1 ring-slate-100 transition hover:text-emerald-600"
                  >
                    {copied === "rek-" + i ? (
                      <Check size={15} className="text-emerald-600" />
                    ) : (
                      <Copy size={15} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          {qrisUrl && (
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
              <img
                src={qrisUrl}
                alt="QRIS"
                className="h-28 w-28 rounded-xl border border-slate-200 bg-white object-cover p-1"
              />
              <div className="min-w-0 flex-1 text-sm text-slate-500">
                <QrCode size={16} className="mb-1 text-emerald-600" />
                Scan QRIS memakai m-banking / e-wallet, transfer sesuai nominal
                di atas, lalu unggah buktinya.
              </div>
            </div>
          )}

          {paymentConfig && banks.length === 0 && !qrisUrl && !bisaQrisOnline && (
            <p className="rounded-2xl border border-dashed border-slate-200 p-5 text-center text-sm text-slate-400">
              Metode pembayaran belum diatur panitia — hubungi panitia untuk
              info pembayaran vote.
            </p>
          )}

          {(banks.length > 0 || qrisUrl) && (
          <label
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-5 py-5 text-center text-sm font-bold transition ${
              file
                ? "border-green-400 bg-green-50 text-green-700"
                : "border-emerald-300 bg-emerald-50/40 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-50"
            }`}
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Mengirim bukti…
              </>
            ) : file ? (
              <>
                <ImageIcon size={18} />
                {file.name} — terkirim ✓
              </>
            ) : (
              <>
                <Send size={18} />
                Unggah Bukti Pembayaran — maks. 5 MB
              </>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
              disabled={locked || !qtyValid}
            />
          </label>
          )}

          {(banks.length > 0 || qrisUrl) && (
          <p className="flex items-start gap-2 rounded-2xl bg-indigo-50/70 px-4 py-3 text-xs leading-relaxed text-indigo-700">
            <ShieldCheck size={15} className="mt-0.5 shrink-0" />
            Bukti diverifikasi manual oleh admin. Vote tambahan aktif setelah
            pembelian disetujui.
          </p>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
