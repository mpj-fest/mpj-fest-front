import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import QrGambar from "@/features/ticket/components/QrGambar";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { svgKePng } from "@/lib/svgKePng";
import { getRoleBasePath } from "@/utils/rolePath";
import { useAuthStore } from "@/app/store/authStore";

import {
  MapPin,
  Copy,
  Check,
  Download,
  Landmark,
  MessageCircle,
  Clock,
  RotateCcw,
} from "lucide-react";

import { useInvoice } from "../hooks/useInvoice";
import StatusBadge from "../components/StatusBadge";
import BuktiTransferCard from "../components/BuktiTransferCard";
import TiketRombongan from "../components/TiketRombongan";
import PageHeader from "@/components/shared/PageHeader";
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
      className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
        lewat
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-amber-200 bg-amber-50 text-amber-800"
      }`}
    >
      <Clock size={18} className="mt-0.5 shrink-0" />
      <p>
        {lewat ? (
          <>
            <b>Batas waktu pembayaran sudah lewat.</b> Aktifkan kembali tagihan
            ini untuk melanjutkan pembayaran dengan nominal yang sama.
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
  const { data, isLoading, isError } = useInvoice(orderId);
  const [memisah, setMemisah] = useState(null);
  const [mengaktifkan, setMengaktifkan] = useState(false);
  const queryClient = useQueryClient();
  const basePath = getRoleBasePath(useAuthStore((state) => state.user?.role));
  const qrRef = useRef(null);

  if (isLoading) {
    return <LoadingState bentuk="detail" label="Memuat data…" />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-2xl p-6 text-center" role="alert">
        <h1 className="text-lg font-semibold">Gagal memuat tagihan</h1>
        <p className="mt-2 text-slate-600">Terjadi kendala saat mengambil data tagihan. Coba muat ulang halaman.</p>
      </div>
    );
  }

  const invoice = data?.data;

  if (!invoice) {
    return (
      <div className="mx-auto max-w-2xl p-6 text-center" role="alert">
        <h1 className="text-lg font-semibold">Tagihan tidak ditemukan</h1>
        <p className="mt-2 text-slate-600">Periksa tautan tagihan atau hubungi panitia.</p>
      </div>
    );
  }

  // QR akses acara hanya muncul saat pembayaran lunas & event NON-LOMBA
  // (server kirim qr_code_raw=null bila tidak memenuhi syarat)
  const qrAllowed = invoice?.ticket?.access_allowed && invoice?.ticket?.qr_code_raw;
  const isLomba = invoice?.ticket?.event_jenis === "lomba";
  // Tagihan bundle: tampilkan semua tiket yang boleh dilihat, bukan satu saja.
  const tiketRombongan = invoice?.tickets ?? [];
  const modeRombongan = tiketRombongan.length > 1;
  // Pendaftaran "bayar di tempat" (khusus sarasehan umum): tanpa transfer,
  // tanpa kode unik, tanpa unggah bukti.
  const diTempat = invoice?.metode_bayar === "di_tempat";

  const ringkasan = invoice?.payment_summary || {};
  const items = invoice?.items ?? [];
  // Satu invoice bisa memuat beberapa pendaftaran dengan status berbeda;
  // "lunas" hanya bila semua barisnya lunas.
  const belumLunas = items.find((row) => !row.lunas);
  const isLunas = items.length
    ? !belumLunas
    : ["settlement", "success"].includes(invoice.status_pembayaran);
  const statusTagihan = belumLunas?.status_pembayaran || invoice.status_pembayaran;
  const subtotal = Number(ringkasan.subtotal ?? invoice?.item?.price ?? 0);
  const potongan = Number(ringkasan.discount ?? 0);
  const kodeUnik = Number(ringkasan.kode_unik ?? 0);
  const totalTransfer = Number(
    ringkasan.total_transfer ?? ringkasan.total_pay ?? subtotal,
  );
  const rekening = invoice?.payment_accounts ?? [];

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



  const pisahTagihan = async (registrationId) => {
    setMemisah(registrationId);

    try {
      const res = await api.post(`/payments/invoice/${orderId}/pisah`, {
        registration_id: registrationId,
      });
      const orderBaru = res?.data?.data?.order_id;

      toast.success(res?.data?.message || "Tagihan dipisah.");
      if (orderBaru) navigate(`${basePath}/payments/${orderBaru}`);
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

    // QR adalah kunci masuk acara, jadi digambar di perangkat sendiri.
    const qrGambar = await svgKePng(qrRef.current?.querySelector("svg"));

    const blob = await pdf(
      <InvoicePDF invoice={invoice} orderId={orderId} qrGambar={qrGambar} />
    ).toBlob();

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `invoice-${invoice.invoice_number}.pdf`;
    link.click();

    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Gagal membuat PDF invoice:", err);
    toast.error("PDF tagihan gagal dibuat. Coba lagi.");
  } finally {
    setDownloading(false);
  }
};

  const judulSeksi = "text-base font-bold text-slate-900";

  return (
    <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
      <PageHeader
        backTo={`${basePath}/payments`}
        backLabel="Pembayaran"
        title={
          items.length > 1
            ? `Tagihan ${items.length} pendaftaran`
            : invoice.item.event_name
        }
        description={`No. tagihan ${invoice.invoice_number}`}
        actions={
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-green-300 hover:text-green-700 disabled:opacity-60"
          >
            <Download size={16} aria-hidden="true" />
            {downloading ? "Menyiapkan PDF…" : "Unduh tagihan"}
          </button>
        }
      >
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-slate-200 pt-4">
          <div>
            <p className="text-sm text-slate-600">
              {isLunas ? "Total dibayar" : diTempat ? "Total bayar di tempat" : "Total transfer"}
            </p>
            <p className="text-2xl font-extrabold tabular-nums tracking-tight text-green-700 sm:text-3xl">
              Rp {totalTransfer.toLocaleString("id-ID")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={isLunas ? "settlement" : statusTagihan} />

            {!isLunas && !diTempat && totalTransfer > 0 && (
              <button
                type="button"
                onClick={salinTotal}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-green-300 bg-white px-3 text-sm font-semibold text-green-700 transition hover:bg-green-50"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Tersalin" : "Salin total"}
              </button>
            )}
          </div>
        </div>
      </PageHeader>

      {modeRombongan && (
        <TiketRombongan
          tickets={tiketRombongan}
          tiketUtamaId={invoice?.ticket?.ticket_id}
          qrRef={qrRef}
          bisaBukaTiket={basePath === "/participant"}
        />
      )}

      {qrAllowed && !modeRombongan && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 text-center sm:p-6">
          <h2 className={judulSeksi}>QR tiket masuk</h2>
          <p className="mt-1 text-sm text-slate-600">
            Tunjukkan QR ini ke petugas saat datang.
          </p>
          <div ref={qrRef} className="mt-4 inline-flex rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <QrGambar size={220} value={invoice.ticket.qr_code_raw} className="h-auto w-full max-w-[220px]" />
          </div>
        </section>
      )}

      {adaHangus && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:p-5 print:hidden">
          <p className="text-sm font-bold text-rose-800">
            Tagihan ini sudah hangus karena melewati batas bayar
          </p>
          <p className="mt-1 text-sm text-rose-700">
            Belum transfer? Tidak perlu daftar ulang. Aktifkan tagihan ini lalu
            bayar dengan nominal yang sama.
          </p>

          <button
            type="button"
            onClick={aktifkanTagihan}
            disabled={mengaktifkan}
            className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            <RotateCcw size={16} />
            {mengaktifkan ? "Mengaktifkan…" : "Aktifkan dan bayar sekarang"}
          </button>
        </div>
      )}

      {!adaHangus && <BatasBayar iso={invoice?.batas_bayar} lunas={isLunas} />}

      {diTempat && !isLunas && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-900">
          <strong>Bayar di tempat.</strong> Bayar tunai ke panitia saat acara.
          Tiket QR aktif setelah panitia mengonfirmasi pembayaran Anda.
        </div>
      )}

      {!diTempat && !isLunas && (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div>
            <h2 className={judulSeksi}>Transfer ke rekening ini</h2>
            {kodeUnik > 0 && (
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Transfer <strong>tepat sampai 3 angka terakhir</strong>: Rp{" "}
                {totalTransfer.toLocaleString("id-ID")}, bukan Rp{" "}
                {(totalTransfer - kodeUnik).toLocaleString("id-ID")}. Tiga angka
                itu membantu panitia mengenali transfer Anda.
              </p>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {rekening.map((akun, i) => {
              const key = `${akun.bank}-${akun.account_number}-${i}`;

              return (
                <div
                  key={key}
                  className="rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-center gap-3">
                    <Landmark className="text-emerald-600" size={18} />
                    <div>
                      <p className="text-xs font-semibold text-slate-600">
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
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 min-h-11 px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    {copiedAkun === key ? <Check size={13} /> : <Copy size={13} />}
                    {copiedAkun === key ? "Tersalin" : "Salin no. rekening"}
                  </button>
                </div>
              );
            })}
          </div>

          {rekening.length === 0 && (
            <p className="text-sm text-slate-600">
              Rekening pembayaran belum diisi panitia. Hubungi admin sebelum
              transfer.
            </p>
          )}
        </section>
      )}

      {!diTempat && (
        <BuktiTransferCard orderId={orderId} bukti={invoice?.bukti} lunas={isLunas} />
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-4 sm:px-5">
          <h2 className={judulSeksi}>Rincian tagihan</h2>
          {invoice.item.location && invoice.item.location !== "-" && (
            <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
              <MapPin size={16} className="mt-0.5 shrink-0 text-green-700" aria-hidden="true" />
              {invoice.item.location}
            </p>
          )}
        </div>

            {items.length > 0 ? (
              items.map((row) => {
                const hargaAwal = Number(row.gross ?? row.price ?? 0);
                const diskonBaris = Number(row.discount ?? 0);

                return (
                  <div
                    key={row.registration_id}
                    className="flex justify-between gap-4 border-b border-slate-100 p-4 text-sm text-slate-600 sm:px-5"
                  >
                    <span className="min-w-0">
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
                        <span className="ml-1 text-xs text-slate-500 line-through">
                          Rp {hargaAwal.toLocaleString("id-ID")}
                        </span>
                      )}
                      {items.length > 1 && (
                        <span className="ml-2 inline-block align-middle">
                          <StatusBadge status={row.lunas ? "settlement" : row.status_pembayaran} />
                        </span>
                      )}
                      {row.kode_unik > 0 && (
                        <span className="ml-2 text-xs text-slate-500">
                          + kode unik {row.kode_unik}
                        </span>
                      )}

                      {items.length > 1 && !row.lunas && !isLunas && (
                        <button
                          type="button"
                          onClick={() => pisahTagihan(row.registration_id)}
                          disabled={memisah === row.registration_id}
                          className="mt-2 flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white min-h-11 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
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
                          className="mt-2 flex w-fit items-center gap-2 rounded-xl bg-emerald-600 min-h-11 px-3 text-xs font-semibold text-white transition hover:bg-emerald-700"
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
          <div className="flex justify-between gap-4 border-b border-slate-100 p-4 text-sm text-emerald-700 sm:px-5">
            <span>Potongan acara</span>
            <span className="font-semibold">− Rp {potongan.toLocaleString("id-ID")}</span>
          </div>
        )}

        {kodeUnik > 0 && (
          <div className="flex justify-between gap-4 border-b border-slate-100 p-4 text-sm text-slate-600 sm:px-5">
            <span>Kode unik transfer</span>
            <span className="font-semibold text-slate-800">{kodeUnik}</span>
          </div>
        )}

        <div className="flex justify-between gap-4 bg-emerald-50 p-4 font-bold text-slate-900 sm:px-5">
          <span>Total</span>
          <span className="whitespace-nowrap tabular-nums">
            Rp {totalTransfer.toLocaleString("id-ID")}
          </span>
        </div>
      </section>

      {!qrAllowed && (
        <p className="px-1 text-sm text-slate-600">
          {isLomba
            ? "Lomba tidak memakai tiket QR. Kehadiran dicatat panitia saat hari pelaksanaan."
            : isLunas
              ? "QR tiket sedang disiapkan. Buka menu tiket di Event Saya untuk melengkapi data yang diminta."
              : "QR tiket muncul di halaman ini setelah pembayaran lunas."}{" "}
          <Link to={basePath} className="font-semibold text-green-700 underline">
            Kembali ke dashboard
          </Link>
        </p>
      )}
    </div>
  );
}
