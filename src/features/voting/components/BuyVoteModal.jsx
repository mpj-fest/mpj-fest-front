import { useEffect, useState } from "react";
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
  payVoteQris,
  purchaseVotes,
  submitVote,
} from "@/api/votingApi";
import { usePaymentConfig } from "@/features/payments/hooks/useManualPayment";

/**
 * Modal beli VOTE TAMBAHAN (kuota gratis habis).
 * Menampilkan QRIS/rekening dari pengaturan pembayaran + upload bukti.
 * Setelah terkirim → status menunggu_verifikasi → admin setujui → kuota aktif.
 */
export default function BuyVoteModal({
  open,
  onClose,
  slug,
  eventName = "",
  pricePerVote = 0,
  submissionId = null,
  onVoted,
}) {
  // Fetch konfigurasi bayar HANYA saat modal terbuka — di halaman publik
  // (/v/:slug) query ini TIDAK boleh jalan saat modal tertutup: endpoint
  // /payment-config butuh auth → 401 anonim → interceptor redirect /login
  // (pengunjung "terlempar" dari halaman voting).
  const { data: paymentConfig } = usePaymentConfig(open);

  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState("");
  const [qris, setQris] = useState(null);
  const [memuatQris, setMemuatQris] = useState(false);
  const [qty, setQty] = useState(1);
  const [melunasi, setMelunasi] = useState(false);

  useEffect(() => {
    if (open) {
      setFile(null);
      setQris(null);
      setQty(1);
      setMelunasi(false);
    }
  }, [open]);

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(String(text));
      setCopied(key);
      setTimeout(() => setCopied(""), 1600);
    } catch {
      toast.error("Gagal menyalin — salin manual ya.");
    }
  };

  if (!open) return null;

  const banks = paymentConfig?.bank_accounts || [];
  // Kanal QRIS online khusus VOTE berbayar; aktif hanya bila panitia
  // membukanya di Pengaturan Pembayaran (mode uji/publik).
  const bisaQrisOnline = Boolean(paymentConfig?.paymenku_aktif);
  const qrisUrl = paymentConfig?.qris_url || null;

  const formatRp = (n) =>
    "Rp " + Number(n || 0).toLocaleString("id-ID");

  const total = Number(pricePerVote || 0) * Number(qty || 1);

  // Respons cek-status bisa tidak membawa data QR; jangan sampai nilai kosong
  // menimpa QR yang sudah tampil (QR sempat hilang beberapa detik).
  const gabungQris = (hasil) =>
    setQris((prev) => {
      if (!prev) return prev;

      const next = { ...prev };

      Object.entries(hasil || {}).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== "") next[k] = v;
      });

      return next;
    });

  /**
   * Setelah pembayaran lunas, kredit vote langsung dipakai ke karya yang
   * sedang dibuka — voter tidak perlu klik vote satu per satu.
   */
  const pakaiVote = async () => {
    if (!submissionId) return;

    setMelunasi(true);

    try {
      for (let i = 0; i < qty; i += 1) {
        await submitVote(slug, {
          submission_id: submissionId,
          fingerprint: navigator.userAgent,
        });
      }

      toast.success(`${qty} vote masuk ke karya ini.`);
      onVoted?.();
      onClose?.();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          "Pembayaran lunas, tapi vote gagal dipakai. Coba klik vote lagi.",
      );
      onVoted?.();
    } finally {
      setMelunasi(false);
    }
  };

  const bayarOnline = async () => {
    setMemuatQris(true);

    try {
      const res = await payVoteQris(slug, qty);
      const data = res?.data ?? {};

      setQris(data);
      setMemuatQris(false);

      if (data.pay_url) {
        window.open(data.pay_url, "_blank", "noopener,noreferrer");
      }

      // Pantau status sendiri: begitu webhook Paymenku menyatakan lunas,
      // kredit vote langsung dipakai ke karya yang sedang dibuka.
      for (let i = 0; i < 20 && data.purchase_id; i += 1) {
        await new Promise((r) => setTimeout(r, 8000));

        try {
          const cek = await cekVoteQris(slug, data.purchase_id);
          const hasil = cek?.data ?? {};

          gabungQris(hasil);

          if (hasil.status === "settlement") {
            toast.success("Pembayaran diterima.");
            await pakaiVote();
            return;
          }
        } catch {
          // diamkan — coba lagi pada putaran berikutnya
        }
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Gagal membuat pembayaran QRIS.",
      );
    } finally {
      setMemuatQris(false);
    }
  };

  const cekStatus = async () => {
    if (!qris?.purchase_id) return;

    setMemuatQris(true);

    try {
      const res = await cekVoteQris(slug, qris.purchase_id);
      const data = res?.data ?? {};

      gabungQris(data);

      if (data.status === "settlement") {
        toast.success("Pembayaran diterima.");
        await pakaiVote();
      } else {
        toast.info("Pembayaran belum masuk. Tunggu sebentar lalu cek lagi.");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal mengecek status.");
    } finally {
      setMemuatQris(false);
    }
  };

  const handleUpload = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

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
      setTimeout(onClose, 1600);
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
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
          >
            <X size={16} />
          </button>
        </div>

        {/* CARA BAYAR */}
        <div className="mt-6 space-y-4">
          {/* Jumlah vote */}
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">
              Jumlah vote
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                  disabled={qty <= 1 || Boolean(qris)}
                  className="h-9 w-9 rounded-xl bg-slate-100 text-lg font-black text-slate-600 transition hover:bg-slate-200 disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-10 text-center text-lg font-black text-slate-900">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((n) => Math.min(10, n + 1))}
                  disabled={qty >= 10 || Boolean(qris)}
                  className="h-9 w-9 rounded-xl bg-slate-100 text-lg font-black text-slate-600 transition hover:bg-slate-200 disabled:opacity-40"
                >
                  +
                </button>
              </div>
              <p className="text-sm text-slate-500">
                {qty} × {formatRp(pricePerVote)}
              </p>
            </div>
          </div>

          {/* Nominal + tombol salin */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wide text-emerald-700">
                Total pembayaran ({qty} vote)
              </p>
              <p className="text-lg font-black text-slate-900">
                {formatRp(total)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copy(total, "nominal")}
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
                disabled={memuatQris}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-black text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {melunasi
                  ? "Memasukkan vote…"
                  : memuatQris
                    ? "Menyiapkan…"
                    : "Bayar Online (QRIS)"}
              </button>

              {qris?.qr_url && (
                <div className="mt-3 flex flex-col items-center gap-1.5 rounded-xl bg-white p-3 text-center">
                  <img
                    src={qris.qr_url}
                    alt="QRIS pembayaran vote"
                    className="h-48 w-48 object-contain"
                  />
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
                    disabled={memuatQris || melunasi}
                    className="mt-1 rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-200 disabled:opacity-60"
                  >
                    Sudah bayar? Cek status
                  </button>
                </div>
              )}
            </div>
          )}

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

          {banks.length === 0 && !qrisUrl && (
            <p className="rounded-2xl border border-dashed border-slate-200 p-5 text-center text-sm text-slate-400">
              Metode pembayaran belum diatur panitia — hubungi panitia untuk
              info pembayaran vote.
            </p>
          )}

          {/* upload bukti */}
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
              disabled={submitting}
            />
          </label>

          <p className="flex items-start gap-2 rounded-2xl bg-indigo-50/70 px-4 py-3 text-xs leading-relaxed text-indigo-700">
            <ShieldCheck size={15} className="mt-0.5 shrink-0" />
            Bukti diverifikasi manual oleh admin. Vote tambahan aktif setelah
            pembelian disetujui (± beberapa saat).
          </p>
        </div>
      </div>
    </div>
  );
}
