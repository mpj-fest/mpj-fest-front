import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { QRCode } from "react-qr-code";
import JsBarcode from "jsbarcode";
import { Sparkles, Ticket, Check, Bus, Users, MessageCircle } from "lucide-react";
import HalaqahGroupLinks from "../HalaqahGroupLinks";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { labelTitikTransport, namaTitikTransport } from "@/lib/transport";

import { roomDisplay, roomPendingMessage } from "@/features/halaqah/roomView";
import { evaluationApi } from "@/features/halaqah/api";
import { ticketApi } from "../api/ticketApi";
import { useTicket } from "../hooks/useTicket";
import LoadingState from "@/components/shared/LoadingState";

export default function TicketPage() {
  const { registrationId } = useParams();
  const { data, isLoading, error } = useTicket(registrationId);
  const queryClient = useQueryClient();

  const simpanGender = useMutation({
    mutationFn: (jenisKelamin) =>
      ticketApi.simpanJenisKelamin(registrationId, jenisKelamin),
    onSuccess: () => {
      toast.success("Jenis kelamin tersimpan.");
      queryClient.invalidateQueries({ queryKey: ["ticket", registrationId] });
    },
    onError: (err) =>
      toast.error(
        err?.response?.data?.message || "Gagal menyimpan. Coba lagi."
      ),
  });

  const ticket = data?.data;

  // Kuesioner evaluasi Halaqah (pasca-acara) — tidak mengunci tiket.
  const { data: evaluation } = useQuery({
    queryKey: ["halaqah-evaluation-form", registrationId],
    queryFn: () => evaluationApi.participant(registrationId),
    enabled: Boolean(registrationId) && ticket?.status_pembayaran !== undefined,
    retry: false,
  });
  const evaluationData = evaluation;
  const evaluationPending = evaluationData?.open && !evaluationData?.completed;

const isUsed = ticket?.is_scanned === true || ticket?.is_scanned === 1 || ticket?.is_scanned === "1";

const isSettled =
  ticket?.status_pembayaran === "settlement" ||
  ticket?.status_pembayaran === "success";

  const status = getStatusStyle(ticket?.status_pembayaran);

  // Server menolak tiket utk event LOMBA (400: "khusus event non-lomba")
  const isLombaEvent =
    error?.response?.status === 400 &&
    String(error?.response?.data?.message || "").includes("non-lomba");

  if (isLoading) {
    return <LoadingState label="Memuat tiket…" />;
  }

  if (isLombaEvent) {
    return (
      <div className="mx-auto max-w-4xl space-y-10">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-200">
            <Ticket className="text-emerald-600" />
          </div>

          <p className="font-medium text-slate-700">
            Event ini tidak menggunakan tiket QR
          </p>

          <p className="text-sm text-slate-500">
            Tiket QR khusus event non-lomba. Untuk lomba, cukup unggah karya
            dan ikuti ketentuan yang diumumkan panitia.
          </p>
        </div>
      </div>
    );
  }

  if ((error?.response?.status === 423 && error?.response?.data?.data?.halaqah_required === true) || ticket?.halaqah_required === true) {
    return <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white p-7 shadow-sm">
      <p className="text-sm font-semibold text-emerald-700">Pembayaran Anda telah terverifikasi!</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Satu langkah lagi untuk mendapatkan tiket Anda.</h1>
      <p className="mt-3 text-slate-700">Lengkapi Form Pemetaan Halaqah dan jenis kelamin agar Anda mendapat komisi serta grup WhatsApp yang sesuai. Estimasi pengisian: 3 menit.</p>
      <Link to={`/participant/registrations/${registrationId}/halaqah`} className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800">Lengkapi Form Pemetaan</Link>
    </div>;
  }

  if (error) return <div role="alert" className="mx-auto max-w-2xl rounded-xl border border-red-200 bg-white p-6 text-red-700">{error.response?.data?.message || "Tiket tidak dapat dimuat."}</div>;

  if (!isSettled) {
    return (
      <div className="mx-auto max-w-4xl space-y-10">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 ring-1 ring-red-200">
            <Ticket className="text-red-500" />
          </div>

          <p className="font-medium text-slate-700">
            Tiket belum tersedia
          </p>

          <p className="text-sm text-slate-500">
            QR tiket akses akan muncul setelah pembayaran Anda lunas
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10">

      {/* HEADER */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Sparkles size={12} />
              Event Ticket
            </span>

            <h1 className="mt-4 text-3xl font-bold text-slate-900">
              Tiket Anda
            </h1>

            <p className="mt-2 text-slate-500">
              Tunjukkan QR Code saat check-in
            </p>
          </div>
        </div>
      </div>

      {/* LENGKAPI JENIS KELAMIN + GRUP WA */}
      {ticket?.halaqah ? <HalaqahGroupLinks ticket={ticket} registrationId={registrationId} /> : !ticket?.jenis_kelamin ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <Users size={16} /> Lengkapi jenis kelamin
          </p>
          <p className="mt-1 text-sm text-amber-800">
            Dibutuhkan untuk mengarahkan Anda ke grup WhatsApp putra atau putri.
            Tidak perlu daftar atau bayar ulang.
          </p>

          <div className="mt-3 flex gap-2">
            {["putra", "putri"].map((jk) => (
              <button
                key={jk}
                type="button"
                onClick={() => simpanGender.mutate(jk)}
                disabled={simpanGender.isPending}
                className="h-11 flex-1 rounded-xl bg-white text-sm font-semibold capitalize text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100 disabled:opacity-60"
              >
                {jk}
              </button>
            ))}
          </div>
        </div>
      ) : ticket?.grup_wa_url ? (
        <a
          href={ticket.grup_wa_url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
        >
          <span className="flex items-center gap-2">
            <MessageCircle size={16} /> Gabung grup WhatsApp{" "}
            {ticket.jenis_kelamin === "putri" ? "Putri" : "Putra"}
          </span>
          <span className="text-xs font-medium text-emerald-700">Buka →</span>
        </a>
      ) : null}

      {/* TICKET LANDSCAPE */}
{/* PREMIUM TICKET */}
<div
  className={`relative overflow-hidden rounded-[32px] border shadow-[0_10x_30px_rgba(0,0,0,0.08)] ${
    isUsed
      ? "border-slate-200 shadow-sm bg-white"
      : "border-slate-200 shadow-sm bg-white"
  }`}
>
  {/* Background Decoration */}
  <div className="absolute inset-0 overflow-hidden">
    <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-60" />

    <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full opacity-70" />

    <div className="absolute right-10 bottom-0 text-[140px] font-black text-slate-50 select-none pointer-events-none">
      PASS
    </div>
  </div>

  {/* Ticket Cutouts */}
  <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-slate-100" />

  <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-slate-100" />

  <div className="relative flex flex-col md:flex-row">

    {/* LEFT */}
    <div className="flex flex-col items-center justify-center p-10 md:w-[340px]">

      <div
        className="
          relative
          rounded-[28px]
          bg-white
          p-6
          shadow-[0_5px_5px_rgba(0,0,0,0.08)]
          ring-1
          ring-slate-200
        "
      >
        {ticket?.qr_code_content ? (
          <QRCode
            value={ticket.qr_code_content}
            size={220}
            className={isUsed ? "opacity-25" : ""}
          />
        ) : (
          <div className="flex h-[220px] w-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
            Kode tiket belum tersedia. Muat ulang halaman ini; bila tetap kosong,
            hubungi panitia.
          </div>
        )}

        {isUsed && (
  <div className="absolute inset-0 flex items-center justify-center rounded-[28px] bg-white/75 backdrop-blur-sm">
    <div className="flex flex-col items-center gap-3">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg">
        <Check size={28} />
      </div>

      <div className="text-center">
        <p className="font-semibold text-slate-900">
          Check-in Complete
        </p>

        <p className="text-xs text-slate-500">
          Ticket has been redeemed
        </p>
      </div>
    </div>
  </div>
)}
      </div>
    </div>

    {/* Divider */}
    <div className="hidden md:flex items-stretch py-8">
      <div
        className="
          w-px
          bg-[repeating-linear-gradient(
          to_bottom,
          #CBD5E1,
          #CBD5E1_8px,
          transparent_8px,
          transparent_16px
          )]
        "
      />
    </div>

    {/* RIGHT */}
    <div className="flex-1 p-8 md:p-10">

      {/* Top */}
      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 backdrop-blur-xl">
            <Sparkles size={12} />
            Verified Ticket
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {ticket?.nama_acara}
          </h2>

          <p className="mt-2 text-slate-500">
            Tunjukkan QR Code saat check-in event
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Ticket ID #{ticket?.ticket_id}
          </p>

        </div>
      </div>

      {/* Status */}
      <div className="mt-6 flex flex-wrap gap-2">

        <span
          className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ring-1 ${status.style}`}
        >
          {status.label}
        </span>

        {isUsed && (
          <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-red-50 text-red-700 ring-1 ring-red-200">
            Sudah Check-in
          </span>
        )}
      </div>

      {/* Info */}
      <div className="mt-8 grid gap-3">

        <Info
          label="Peserta"
          value={ticket?.nama_peserta}
        />
        {ticket?.halaqah && <>
          <Info label="Komisi" value={ticket.halaqah.commission?.name || ticket.halaqah.commission} />
          <Info label="Ruangan komisi" value={ticket.halaqah.location || "Menunggu pengaturan panitia"} />
          {roomDisplay(ticket.halaqah) ? <Info label="Penginapan" value={roomDisplay(ticket.halaqah)} /> : <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{roomPendingMessage(ticket.halaqah)}</p>}
        </>}

        <Info
          label="Order ID"
          value={ticket?.order_id}
        />

        {isUsed && (
          <Info
            label="Check-in"
            value={ticket?.scanned_at}
          />
        )}
      </div>
    </div>
  </div>
</div>
      {/* KUESIONER EVALUASI HALAQAH (pasca-acara) */}
      {evaluationPending && (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
          <p className="text-sm font-semibold text-emerald-800">Evaluasi Halaqah</p>
          <h3 className="mt-1 text-lg font-bold text-slate-900">Bagaimana Halaqah tahun ini?</h3>
          <p className="mt-2 text-sm text-slate-700">
            Isi kuesioner singkat agar panitia bisa memperbaiki Halaqah berikutnya. Jawaban tidak memengaruhi tiket Anda.
          </p>
          <Link
            to={`/participant/registrations/${registrationId}/halaqah/evaluation`}
            className="mt-4 inline-flex rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Isi Kuesioner Evaluasi
          </Link>
        </div>
      )}

      {evaluationData?.completed && (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
          Terima kasih — jawaban evaluasi Halaqah Anda sudah tersimpan.
        </div>
      )}

      {/* TIKET TRANSPORTASI — satu QR per arah (PP = dua QR) */}
      {ticket?.transport?.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-200">
              <Bus size={18} className="text-emerald-600" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Tiket Transportasi
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Barcode ini terpisah dari tiket masuk. Tunjukkan ke petugas
                transportasi saat naik kendaraan.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {ticket.transport.map((tiket) => (
              <TransportTicket
                key={tiket.id}
                addon={tiket}
                peserta={ticket?.nama_peserta}
                acara={ticket?.nama_acara}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Tiket transportasi satu arah.
 *
 * Kode `TRP-<registrasi>-<addon>-J|P` dibaca petugas di titik jemput;
 * status "Sudah Naik" diambil dari `naik_at`, bukan dari tiket masuk.
 */
/** Tanggal slot (YYYY-MM-DD) -> "25 Des 2026". */
const tanggalPendek = (iso) => {
  if (!iso) return "";

  const bulan = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  const [tahun, bulanKe, hari] = String(iso).slice(0, 10).split("-");

  if (!tahun || !bulanKe || !hari) return iso;

  return `${Number(hari)} ${bulan[Number(bulanKe) - 1]} ${tahun}`;
};

function TransportTicket({ addon, peserta, acara }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current || !addon?.kode) return;

    try {
      JsBarcode(svgRef.current, String(addon.kode), {
        format: "CODE128",
        displayValue: true,
        fontSize: 13,
        height: 64,
        margin: 6,
        lineColor: "#0f172a",
        background: "#ffffff",
      });
    } catch {
      // Barcode gagal digambar (kode aneh) — kode teks tetap tampil di bawah.
    }
  }, [addon?.kode]);

  const dipakai = Boolean(addon?.sudah_naik);
  const slot = addon?.slot;
  const jadwal = slot
    ? `${tanggalPendek(slot.tanggal)} · ${slot.jam} WIB · ${labelTitikTransport(addon?.arah)}: ${namaTitikTransport(slot)}`
    : null;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Tiket Transportasi
          </p>
          <p className="mt-1 truncate text-base font-bold text-slate-900">
            {addon?.addon} · {addon?.arah_label}
          </p>
          <p className="truncate text-xs text-slate-500">{peserta}</p>
          <p className="truncate text-xs text-slate-500">{acara}</p>
          {jadwal ? (
            <p className="mt-1 text-xs font-medium text-emerald-700">
              {jadwal}
            </p>
          ) : (
            <p className="mt-1 text-xs font-medium text-amber-700">
              Jadwal belum dipilih — pilih di Portal Peserta.
            </p>
          )}
          {slot?.gelombang ? (
            <p className="text-[11px] text-slate-500">{slot.gelombang}</p>
          ) : null}
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
            dipakai
              ? "bg-slate-100 text-slate-600 ring-slate-200"
              : "bg-emerald-50 text-emerald-700 ring-emerald-200"
          }`}
        >
          {dipakai ? "Sudah dipakai" : "Aktif"}
        </span>
      </div>

      <div className={`mt-4 rounded-xl bg-white p-2 ring-1 ring-slate-100 ${dipakai ? "opacity-40" : ""}`}>
        <svg ref={svgRef} className="mx-auto block h-auto w-full max-w-[300px]" role="img" aria-label={`Barcode tiket transportasi ${addon?.kode}`} />
      </div>

      <p className="mt-2 break-all text-center font-mono text-[11px] text-slate-500">
        {addon?.kode}
      </p>

      {dipakai && (
        <p className="mt-1 text-center text-[11px] text-slate-500">
          Sudah Naik
          {addon?.naik_at ? ` · ${addon.naik_at}` : ""}
        </p>
      )}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-slate-50/80 px-5 py-4 ring-1 ring-slate-100">
      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span className="max-w-[60%] break-all text-right text-sm font-semibold text-slate-900">
        {value || "-"}
      </span>
    </div>
  );
}

function getStatusStyle(status) {
  switch (status) {
    case "settlement":
      return {
        label: "Settlement",
        style: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      };

    case "pending":
      return {
        label: "Pending",
        style: "bg-amber-50 text-amber-700 ring-amber-200",
      };

    case "expired":
    case "failed":
    case "cancelled":
      return {
        label: "Failed",
        style: "bg-red-50 text-red-700 ring-red-200",
      };

    default:
      return {
        label: "Unknown",
        style: "bg-slate-50 text-slate-700 ring-slate-200",
      };
  }
}