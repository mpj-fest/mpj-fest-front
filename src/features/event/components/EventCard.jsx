import { Link } from "react-router-dom";
import { Calendar, MapPin, ChevronRight, Users, Building2, UserRound } from "lucide-react";

import { hargaBerlaku, hargaCoret } from "@/lib/hargaTiket";

export default function EventCard({ event }) {

const capitalizeWords = (text) =>
    text
      ?.split("_")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1).toLowerCase()
      )
      .join(" ");

const getPermissionLabel = (perm) => {
  switch (perm) {
    case "semua":
      return { text: "Terbuka Untuk Semua", style: "bg-green-50 text-green-700 ring-green-200" };
    case "aktif":
      return { text: "Khusus Anggota Aktif", style: "bg-blue-50 text-blue-700 ring-blue-200" };
    case "umum":
      return { text: "Peserta Umum", style: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
    default:
      return { text: "Terbatas", style: "bg-slate-50 text-slate-600 ring-slate-200" };
  }
};

const permission = getPermissionLabel(event.permission_peserta);

  return (
    <Link
      to={`/participant/events/${event.id}`}
      className="
        group
        block
        rounded-3xl
        border border-slate-200/70
        bg-white
        p-6
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-xl
      "
    >
      {/* Poster (bila panitia sudah mengunggah) */}
      {event.poster_url && (
        <img
          src={event.poster_url}
          alt={`Poster ${event.nama}`}
          loading="lazy"
          className="mb-5 aspect-square w-full rounded-2xl bg-slate-100 object-contain"
        />
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">

        <span
  className={`
    whitespace-nowrap
    rounded-full
    px-3
    py-1
    text-xs
    font-semibold
    ring-1
    ${permission.style}
  `}
>
  {permission.text}
</span>

        <span
            className={`
              whitespace-nowrap
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              ring-1
              ${
                event.jenis ===
                "lomba"
                  ? "bg-amber-50 text-amber-700 ring-amber-200"
                  : "bg-emerald-50 text-emerald-700 ring-emerald-200"
              }
            `}
          >
            {capitalizeWords(
              event.jenis
            )}
          </span>
      </div>

      {/* Title */}
      <h3
        className="
          mt-5
          text-xl
          font-bold
          text-slate-900
          leading-snug
        "
      >
        {event.nama}
      </h3>

      {/* Info */}
      <div className="mt-6 space-y-4 text-sm text-slate-600">
        <div className="flex items-center gap-3">
          <MapPin size={16} className="text-slate-400" />
          <span>{event.lokasi}</span>
        </div>

        <div className="flex items-center gap-3">
          <Users size={16} className="text-slate-400" />
          <span>
            Kuota {event.kuota}{" "}
            {event.jenis === "lomba" ? "lembaga" : "peserta"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {event.jenis === "lomba" ? (
            <Building2 size={16} className="text-amber-500" />
          ) : (
            <UserRound size={16} className="text-slate-400" />
          )}
          <span>
            Peserta:{" "}
            {event.jenis === "lomba"
              ? "Lembaga (via Admin Pesantren)"
              : "Anggota"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Calendar size={16} className="text-slate-400" />
          <span>
            {new Date(event.waktu_mulai).toLocaleDateString(
              "id-ID",
              {
                day: "numeric",
                month: "long",
                year: "numeric",
              }
            )}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div
        className="
          mt-6
          border-t border-slate-100
          pt-4
          flex
          items-center
          justify-between
        "
      >
        <span className="text-lg font-bold text-slate-900">
          {hargaCoret(event) && (
            <span className="mr-1 text-xs font-medium text-slate-400 line-through">
              Rp {Number(hargaCoret(event)).toLocaleString("id-ID")}
            </span>
          )}
          Rp {Number(hargaBerlaku(event)).toLocaleString("id-ID")}
          <span className="ml-1 text-xs font-medium text-slate-500">
            /{event.jenis === "lomba" ? "entry" : "peserta"}
          </span>
        </span>

        <span
          className="
            text-sm
            font-semibold
            flex
            items-center
            text-slate-700
            group-hover:translate-x-1
            transition-transform
          "
        >
          Detail
          <ChevronRight size={16} />
        </span>
      </div>
    </Link>
  );
}