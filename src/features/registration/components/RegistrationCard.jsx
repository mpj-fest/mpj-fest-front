import { Link } from "react-router-dom";
import { Calendar, MapPin, MessageCircle, QrCode } from "lucide-react";

import StatusBadge from "@/features/payments/components/StatusBadge";

const waktuEvent = (iso) =>
  iso
    ? new Date(iso).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })
    : "Jadwal menyusul";

export default function RegistrationCard({ registration }) {
  const { event } = registration;
  // Tiket transport dadakan dari sopir: bukan tiket masuk acara.
  const hanyaTransport = Boolean(registration.transport_only);
  const lomba = event?.jenis === "lomba";
  const lunas = ["settlement", "success"].includes(registration.status_pembayaran);
  const nama =
    registration.pic?.nama || registration.peserta_nama || registration.user?.nama;
  const peserta = [registration.institution?.nama, nama].filter(Boolean).join(" · ");

  const utama =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700";
  const kedua =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:border-green-300 hover:text-green-700";

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-600">
          {hanyaTransport ? "Tiket transportasi" : lomba ? "Lomba" : "Kegiatan"}
        </span>
        <StatusBadge status={registration.status_pembayaran} />
      </div>

      <h2 className="mt-2 text-lg font-bold leading-snug text-slate-900">{event?.nama}</h2>
      {peserta && <p className="mt-0.5 text-sm text-slate-700">{peserta}</p>}

      <dl className="mt-3 space-y-2 text-sm text-slate-600">
        <div className="flex items-start gap-2">
          <dt className="mt-0.5 shrink-0">
            <Calendar size={16} className="text-slate-500" aria-hidden="true" />
            <span className="sr-only">Waktu</span>
          </dt>
          <dd>{waktuEvent(event?.waktu_mulai)}</dd>
        </div>
        <div className="flex items-start gap-2">
          <dt className="mt-0.5 shrink-0">
            <MapPin size={16} className="text-slate-500" aria-hidden="true" />
            <span className="sr-only">Lokasi</span>
          </dt>
          <dd className="min-w-0">{event?.lokasi || "Lokasi menyusul"}</dd>
        </div>
      </dl>

      {!lunas && registration.alasan_tolak && (
        <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700 wrap-anywhere">
          Bukti bayar ditolak, unggah ulang lewat tagihan. Alasan: {registration.alasan_tolak}
        </p>
      )}

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {lunas && !lomba && (
          <Link to={`/participant/tickets/${registration.id}`} className={utama}>
            <QrCode size={16} aria-hidden="true" /> {hanyaTransport ? "Buka QR transport" : "Buka QR tiket"}
          </Link>
        )}

        {!lunas && registration.order_id && (
          <Link to={`/participant/payments/${registration.order_id}`} className={utama}>
            {registration.status_pembayaran === "menunggu_verifikasi"
              ? "Lihat tagihan"
              : "Bayar tagihan"}
          </Link>
        )}

        <Link to={`/participant/registrations/${registration.id}`} className={kedua}>
          Lihat detail
        </Link>

        {registration.grup_wa_url && (
          <a href={registration.grup_wa_url} target="_blank" rel="noreferrer" className={kedua}>
            <MessageCircle size={16} aria-hidden="true" /> Grup WhatsApp
          </a>
        )}
      </div>

      <p className="mt-3 text-xs text-slate-600 wrap-anywhere">
        No. pesanan {registration.order_id || "-"}
      </p>
    </article>
  );
}
