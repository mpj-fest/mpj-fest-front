import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { QRCode } from "react-qr-code";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

import {
Receipt,
CalendarDays,
MapPin,
Ticket,
Sparkles,
Copy,
Check,
Landmark,
QrCode,
MessageCircle,
Clock,
RotateCcw,
} from "lucide-react";

import { useInvoice } from "../hooks/useInvoice";
import StatusBadge from "../components/StatusBadge";
import BuktiTransferCard from "../components/BuktiTransferCard";
import LoadingState from "@/components/shared/LoadingState";

const sisaWaktu = (iso) => {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return null;
  return target - Date.now();
};

const formatSisa = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const jam = Math.floor(total / 3600);
  const menit = Math.floor((total % 3600) / 60);
  if (jam >= 24) {
    const hari = Math.floor(jam / 24);
    return `${hari} hari ${jam % 24} jam`;
  }
  return jam > 0 ? `${jam} jam ${menit} menit` : `${menit} menit`;
};

/** Hitung mundur tenggat bayar; berubah merah bila sudah lewat. */
function BatasBayar({ iso, lunas }) {
  const [sisa, setSisa] = useState(() => (iso ? sisaWaktu(iso) : null));

  useEffect(() => {
    if (!iso) return undefined;
    setSisa(sisaWaktu(iso));
    const timer = setInterval(() => setSisa(sisaWaktu(iso)), 30000);
    return () => clearInterval(timer);
  }, [iso]);

  if (lunas || !iso || sisa === null) return null;

  const lewat = sisa <= 0;

  return (
    <div
      className={`mb-4 flex items-start gap-3 rounded-2xl border p-4 text-sm ${
        lewat
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-amber-200 bg-amber-50 text-amber-800"
      }`}
    >
      <Clock size={18} className="mt-0.5 shrink-0" />
      <p>
        {lewat ? (
          <>
            <b>Batas waktu pembayaran sudah lewat.</b> Segera unggah bukti
            transfer atau hubungi panitia — pendaftaran yang tidak dilunasi
            akan dihanguskan dan kuotanya dibebaskan.
          </>
        ) : (
          <>
            <b>Selesaikan pembayaran dalam {formatSisa(sisa)}.</b> Pendaftaran
            otomatis hangus bila lewat tenggat.
          </>
        )}
      </p>
    </div>
  );
}

export default function InvoicePage() {
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedAkun, setCopiedAkun] = useState(null);
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useInvoice(orderId);
  const [memisah, setMemisah] = useState(null);
  const [mengaktifkan, setMengaktifkan] = useState(false);
  const [qris, setQris] = useState(null);
  const [memuatQris, setMemuatQris] = useState(false);
  const queryClient = useQueryClient();

  if (isLoading) {
    return <LoadingState label="Memuat data…" />;
  }

  const invoice = data?.data;

  // QR akses acara hanya muncul saat pembayaran lunas & event NON-LOMBA
  // (server kirim qr_code_raw=null bila tidak memenuhi syarat)
  const qrAllowed = invoice?.ticket?.access_allowed && invoice?.ticket?.qr_code_raw;
  const isLomba = invoice?.ticket?.event_jenis === "lomba";
  const isLunas =
    invoice?.status_pembayaran === "settlement" ||
    invoice?.status_pembayaran === "success";

  const ringkasan = invoice?.payment_summary || {};
  const items = invoice?.items ?? [];
  const subtotal = Number(ringkasan.subtotal ?? invoice?.item?.price ?? 0);
  const potongan = Number(ringkasan.discount ?? 0);
  const kodeUnik = Number(ringkasan.kode_unik ?? 0);
  const totalTransfer = Number(
    ringkasan.total_transfer ?? ringkasan.total_pay ?? subtotal,
  );
  const rekening = invoice?.payment_accounts ?? [];
  const qrisUrl = invoice?.qris_url ?? null;

  /*
   * Peserta kadang terlanjur menggabungkan beberapa lomba lalu hanya ingin
   * membayar satu lomba. Tombol ini memisahkan baris itu ke invoice sendiri,
   * lalu membuka halaman pembayarannya.
   */
  // Tagihan yang lewat tenggat menjadi "Hangus". Peserta tetap boleh bayar:
  // aktifkan lagi tanpa daftar ulang, nominal tetap snapshot checkout.
  const adaHangus =
    !isLunas &&
    items.some((row) =>
      ["expired", "expire"].includes(row.status_pembayaran)
    );

  const aktifkanTagihan = async () => {
    setMengaktifkan(true);

    try {
      const res = await api.post(`/payments/invoice/${orderId}/aktifkan`);

      toast.success(res?.data?.message || "Tagihan aktif lagi.");
      queryClient.invalidateQueries({ queryKey: ["invoice", orderId] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Gagal mengaktifkan tagihan."
      );
    } finally {
      setMengaktifkan(false);
    }
  };

  // Bayar QRIS online (khusus invoice ber-add-on transportasi).
  const bayarQris = async () => {
    setMemuatQris(true);

    try {
      const res = await api.post(`/payments/paymenku/${orderId}`);

      setQris(res?.data?.data || null);
      toast.success(res?.data?.message || "QRIS siap dibayar.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Gagal membuat pembayaran QRIS."
      );
    } finally {
      setMemuatQris(false);
    }
  };

  const pisahTagihan = async (registrationId) => {
    setMemisah(registrationId);

    try {
      const res = await api.post(`/payments/invoice/${orderId}/pisah`, {
        registration_id: registrationId,
      });
      const orderBaru = res?.data?.data?.order_id;

      toast.success(res?.data?.message || "Tagihan dipisah.");
      if (orderBaru) navigate(`/participant/payments/${orderBaru}`);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Gagal memisahkan tagihan.",
      );
    } finally {
      setMemisah(null);
    }
  };

  const salinTotal = async () => {
    if (!totalTransfer) return;

    try {
      await navigator.clipboard.writeText(String(totalTransfer));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Peramban yang memblokir clipboard: peserta masih bisa menyalin manual.
      setCopied(false);
    }
  };

  const salinRekening = async (nomor, key) => {
    if (!nomor) return;

    try {
      await navigator.clipboard.writeText(String(nomor));
      setCopiedAkun(key);
      setTimeout(() => setCopiedAkun(null), 2000);
    } catch {
      setCopiedAkun(null);
    }
  };

const handleDownload = async () => {
  if (!invoice || downloading) return;
  setDownloading(true);

  try {
    // Lazy-load library PDF hanya saat tombol diklik (hemat 1.4MB chunk)
    const [{ pdf }, { default: InvoicePDF }] = await Promise.all([
      import("@react-pdf/renderer"),
      import("../components/InvoicePDF"),
    ]);

    const blob = await pdf(
      <InvoicePDF invoice={invoice} orderId={orderId} />
    ).toBlob();

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `invoice-${invoice.invoice_number}.pdf`;
    link.click();

    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Gagal membuat PDF invoice:", err);
  } finally {
    setDownloading(false);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-4 sm:px-4 sm:py-8">
      <div className="mx-auto max-w-4xl space-y-5 sm:space-y-8">

        {/* HEADER */}
        <div className="relative overflow-hidden rounded-3xl border-slate-200 bg-white/70 backdrop-blur-xl p-4 sm:p-8 border">
          <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full  blur-3xl opacity-30" />

          <div className="flex items-start justify-between relative">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <Sparkles size={12} />
                Pembayaran
              </span>

              <h1 className="text-lg font-semibold">
                Tagihan Pembayaran
              </h1>

              <p className="mt-2 text-slate-500">
                {invoice.invoice_number}
              </p>
              <button
  onClick={handleDownload}
  disabled={downloading}
  className="mt-3 min-h-11 rounded-xl bg-emerald-600 px-4 py-2 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
>
  {downloading ? "Memproses PDF..." : "Unduh tagihan"}
</button>
            </div>
          </div>
        </div>

        {/* INVOICE CARD */}
        <div className="overflow-hidden rounded-3xl border bg-white border-slate-200 print:w-[210mm] print:h-[297mm]"
>

          {/* TOP BAR */}
          <div className="bg-gradient-to-r from-[#2a7d4b] via-[#2a7d4b] to-[#2a7d4bcc] p-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold">INVOICE</h2>
                <p className="text-white !text-white">{invoice.invoice_number}</p>
              </div>

              <div className="scale-95">
                <StatusBadge status={invoice.status_pembayaran} />
              </div>
            </div>
          </div>

          <div className="space-y-6 p-4 sm:space-y-10 sm:p-8">

            {invoice?.bisa_qris && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 print:hidden">
                <p className="text-sm font-bold text-emerald-800">
                  Bayar QRIS (online)
                </p>
                <p className="mt-1 text-sm text-emerald-700">
                  Termasuk add-on transportasi. Status lunas tercatat otomatis
                  setelah pembayaran berhasil — tidak perlu unggah bukti.
                </p>

                {!qris?.qr_url && !qris?.qr_string && (
                  <button
                    type="button"
                    onClick={bayarQris}
                    disabled={memuatQris}
                    className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <QrCode size={16} />
                    {memuatQris ? "Menyiapkan QRIS…" : "Tampilkan QRIS"}
                  </button>
                )}

                {qris?.qr_url && (
                  <img
                    src={qris.qr_url}
                    alt="QRIS pembayaran"
                    className="mt-3 h-56 w-56 rounded-xl border border-emerald-200 bg-white object-contain p-2"
                  />
                )}

                {qris?.pay_url && (
                  <a
                    href={qris.pay_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    Buka halaman pembayaran →
                  </a>
                )}

                {qris?.expired_at && (
                  <p className="mt-2 text-xs text-emerald-700">
                    Berlaku sampai {new Date(qris.expired_at).toLocaleString("id-ID")}
                  </p>
                )}
              </div>
            )}

            {adaHangus && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 print:hidden">
                <p className="text-sm font-bold text-rose-800">
                  Tagihan ini sudah hangus karena melewati batas bayar
                </p>
                <p className="mt-1 text-sm text-rose-700">
                  Anda belum melakukan transfer? Tidak perlu daftar ulang —
                  aktifkan tagihan ini lalu bayar dengan nominal yang sama.
                </p>

                <button
                  type="button"
                  onClick={aktifkanTagihan}
                  disabled={mengaktifkan}
                  className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  <RotateCcw size={16} />
                  {mengaktifkan ? "Mengaktifkan…" : "Aktifkan & bayar sekarang"}
                </button>
              </div>
            )}

            {/* EVENT INFO */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Informasi Event
              </h3>

              <div className="mt-5 grid gap-4 md:grid-cols-2">

                {[
                  {
                    icon: Ticket,
                    label: "Nama Event",
                    value: invoice.item.event_name,
                  },
                  {
                    icon: MapPin,
                    label: "Lokasi",
                    value: invoice.item.location,
                  },
                  {
                    icon: CalendarDays,
                    label: "Order ID",
                    value: orderId,
                  },
                  {
                    icon: Receipt,
                    label: "Invoice",
                    value: invoice.invoice_number,
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5"
                  >
                    <div className="flex gap-3">
                      <item.icon className="text-emerald-600" size={20} />

                      <div>
                        <p className="text-xs text-slate-400">{item.label}</p>
                        <p className="mt-1 font-semibold text-slate-900">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

              </div>
            </div>

            {/* PAYMENT */}
            <div>
              <BatasBayar iso={invoice?.batas_bayar} lunas={isLunas} />

              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Detail Pembayaran
              </h3>

              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                {items.length > 0 ? (
                  items.map((row) => {
                    const hargaAwal = Number(row.gross ?? row.price ?? 0);
                    const diskonBaris = Number(row.discount ?? 0);

                    return (
                      <div
                        key={row.registration_id}
                        className="flex justify-between gap-4 border-b border-slate-100 p-5 text-slate-600"
                      >
                        <span>
                          {row.peserta_nama && (
                            <span className="block text-sm font-semibold text-slate-800">
                              {row.peserta_nama}
                            </span>
                          )}
                          <span
                            className={
                              row.peserta_nama
                                ? "block text-xs text-slate-500"
                                : undefined
                            }
                          >
                            {row.event_name}
                            {row.gelombang ? ` · ${row.gelombang}` : ""}
                          </span>
                          {diskonBaris > 0 && (
                            <span className="ml-2 text-xs font-medium text-emerald-700">
                              − Rp {diskonBaris.toLocaleString("id-ID")}
                              {row.discount_label ? ` (${row.discount_label})` : ""}
                            </span>
                          )}
                          {hargaAwal > 0 && diskonBaris > 0 && (
                            <span className="ml-1 text-xs text-slate-400 line-through">
                              Rp {hargaAwal.toLocaleString("id-ID")}
                            </span>
                          )}
                          {row.status_pembayaran === "expired" && (
                            <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 text-xs font-semibold text-red-600">
                              Hangus
                            </span>
                          )}
                          {row.kode_unik > 0 && (
                            <span className="ml-2 text-xs text-slate-400">
                              + kode unik {row.kode_unik}
                            </span>
                          )}

                          {items.length > 1 && !row.lunas && !isLunas && (
                            <button
                              type="button"
                              onClick={() => pisahTagihan(row.registration_id)}
                              disabled={memisah === row.registration_id}
                              className="mt-2 flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
                            >
                              {memisah === row.registration_id
                                ? "Memisahkan…"
                                : "Bayar satu ini saja"}
                            </button>
                          )}

                          {row.grup_wa_url && (
                            <a
                              href={row.grup_wa_url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 flex w-fit items-center gap-2 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                            >
                              <MessageCircle size={14} />
                              Gabung Grup WhatsApp
                            </a>
                          )}
                        </span>
                        <span className="whitespace-nowrap">
                          Rp {Number(row.price).toLocaleString("id-ID")}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex justify-between p-5 text-slate-600">
                    <span>Tiket Event</span>
                    <span>Rp {subtotal.toLocaleString("id-ID")}</span>
                  </div>
                )}

                {potongan > 0 && (
                  <div className="flex justify-between border-t border-slate-100 p-5 text-emerald-700">
                    <span>Potongan acara</span>
                    <span className="font-semibold">
                      − Rp {potongan.toLocaleString("id-ID")}
                    </span>
                  </div>
                )}

                {kodeUnik > 0 && (
                  <div className="flex justify-between border-t border-slate-100 p-5 text-slate-600">
                    <span>Kode unik transfer</span>
                    <span className="font-semibold text-slate-800">
                      {kodeUnik}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between bg-gradient-to-r from-emerald-50 to-white p-6 text-lg font-bold">
                  <span>Total transfer</span>
                  <span className="flex items-center gap-3 text-emerald-700">
                    Rp {totalTransfer.toLocaleString("id-ID")}

                    {totalTransfer > 0 && (
                      <button
                        type="button"
                        onClick={salinTotal}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
                      >
                        {copied ? <Check size={13} /> : <Copy size={13} />}
                        {copied ? "Tersalin" : "Salin total"}
                      </button>
                    )}
                  </span>
                </div>
              </div>

              {kodeUnik > 0 && (
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Transfer <strong>tepat sampai 3 angka terakhir</strong>. Kode
                  unik membuat nominal Anda mudah dikenali panitia. Contoh: Rp
                  {totalTransfer.toLocaleString("id-ID")} (bukan Rp
                  {subtotal.toLocaleString("id-ID")}).
                </p>
              )}

              {/* TUJUAN TRANSFER — rekening dari pengaturan pembayaran panitia */}
              {(rekening.length > 0 || qrisUrl) && (
                <div className="mt-8">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Rekening Pembayaran
                  </h3>

                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {rekening.map((akun, i) => {
                      const key = `${akun.bank}-${akun.account_number}-${i}`;

                      return (
                        <div
                          key={key}
                          className="rounded-2xl border border-slate-200 bg-white p-5"
                        >
                          <div className="flex items-center gap-3">
                            <Landmark className="text-emerald-600" size={18} />
                            <div>
                              <p className="text-xs uppercase tracking-wide text-slate-400">
                                {akun.bank}
                              </p>
                              <p className="font-mono text-lg font-semibold tracking-wide text-slate-900">
                                {akun.account_number}
                              </p>
                              {akun.account_name && (
                                <p className="text-xs text-slate-500">
                                  a.n. {akun.account_name}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => salinRekening(akun.account_number, key)}
                            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                          >
                            {copiedAkun === key ? <Check size={13} /> : <Copy size={13} />}
                            {copiedAkun === key ? "Tersalin" : "Salin no. rekening"}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {qrisUrl && (
                    <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-center">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <QrCode size={14} /> QRIS
                      </span>
                      <img
                        src={qrisUrl}
                        alt="QRIS pembayaran MPJ Fest"
                        className="h-52 w-52 object-contain"
                      />
                      <p className="text-xs text-slate-500">
                        Pindai dengan aplikasi bank/e-wallet, lalu masukkan nominal
                        total transfer.
                      </p>
                    </div>
                  )}

                  {rekening.length === 0 && !qrisUrl && (
                    <p className="mt-2 text-xs text-slate-500">
                      Panitia belum mengunggah rekening pembayaran.
                    </p>
                  )}
                </div>
              )}

              {/* BUKTI TRANSFER — satu unggahan untuk seluruh tagihan invoice */}
              <BuktiTransferCard
                orderId={orderId}
                bukti={invoice?.bukti}
                lunas={isLunas}
              />
            </div>

            {/* QR — hanya untuk pembayaran LUNAS & event NON-LOMBA */}
            <div className="border-t border-dashed border-slate-200 pt-10 text-center">
              {qrAllowed ? (
                <>
                  <h3 className="font-semibold text-slate-900">
                    QR Ticket Access
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Tunjukkan QR ini saat check-in
                  </p>

                  <div className="mt-6 inline-flex rounded-3xl bg-white p-6 ring-1 ring-slate-200">
                    <QRCode
                      size={220}
                      value={invoice.ticket.qr_code_raw}
                    />
                  </div>
                </>
              ) : isLomba ? (
                <div className="mx-auto max-w-md">
                  <p className="font-semibold text-slate-900">
                    Event ini tidak menggunakan tiket QR
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Lomba tidak memerlukan tiket akses — kehadiran cukup
                    diverifikasi oleh panitia saat hari-H.
                  </p>
                </div>
              ) : (
                <div className="mx-auto max-w-md">
                  <p className="font-semibold text-slate-900">
                    QR tiket belum tersedia
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {isLunas
                      ? "QR akses akan tersedia setelah verifikasi pembayaran Anda."
                      : "QR akses acara akan muncul setelah pembayaran Anda lunas."}
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}