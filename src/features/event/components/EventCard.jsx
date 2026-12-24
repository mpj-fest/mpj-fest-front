import { Link } from "react-router-dom";
import { Calendar, MapPin, Users } from "lucide-react";

import { hargaBerlaku, hargaCoret } from "@/lib/hargaTiket";

const PESERTA = {
  semua: "Terbuka untuk semua",
  aktif: "Khusus anggota aktif",
  umum: "Peserta umum",
};

const rupiah = (nilai) => `Rp ${Number(nilai || 0).toLocaleString("id-ID")}`;

export default function EventCard({ event }) {
  const lomba = event.jenis === "lomba";
  const harga = Number(hargaBerlaku(event) || 0);
  const coret = hargaCoret(event);

  return (
    <Link
      to={`/participant/events/${event.id}`}
      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-green-300"
    >
      {event.poster_url && (
        <img
          src={event.poster_url}
          alt={`Poster ${event.nama}`}
          loading="lazy"
          width={640}
          height={360}
          className="aspect-video w-full bg-slate-100 object-cover object-top"
        />
      )}

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
              lomba
                ? "bg-amber-50 text-amber-800 ring-amber-200"
                : "bg-green-100 text-green-800 ring-green-300"
            }`}
          >
            {lomba ? "Lomba" : "Kegiatan"}
          </span>
          <span className="whitespace-nowrap text-xs font-medium text-slate-600">
            {PESERTA[event.permission_peserta] || "Peserta terbatas"}
          </span>
        </div>

        <h2 className="mt-2 text-lg font-bold leading-snug text-slate-900">{event.nama}</h2>

        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          <li className="flex items-start gap-2">
            <Calendar size={16} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
            {event.waktu_mulai
              ? new Date(event.waktu_mulai).toLocaleDateString("id-ID", { dateStyle: "long" })
              : "Jadwal menyusul"}
          </li>
          <li className="flex items-start gap-2">
            <MapPin size={16} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
            <span className="min-w-0">{event.lokasi || "Lokasi menyusul"}</span>
          </li>
          <li className="flex items-start gap-2">
            <Users size={16} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
            {Number(event.kuota) > 0 ? `Kuota ${event.kuota} ` : "Untuk "}
            {lomba ? "lembaga, lewat Admin Pesantren" : "peserta"}
          </li>
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="font-bold text-slate-900">
            {coret && (
              <span className="block text-xs font-medium text-slate-600 line-through">
                {rupiah(coret)}
              </span>
            )}
            {harga > 0 ? rupiah(harga) : "Gratis"}
            {harga > 0 && (
              <span className="ml-1 text-sm font-medium text-slate-600">
                per {lomba ? "lembaga" : "peserta"}
              </span>
            )}
          </p>
          <span className="shrink-0 text-sm font-semibold text-green-700">Lihat detail</span>
        </div>
      </div>
    </Link>
  );
}
