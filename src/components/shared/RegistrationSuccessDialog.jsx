import { Link } from "react-router-dom";
import { CheckCircle2, Clock3, Wallet, X } from "lucide-react";

/**
 * Dialog hasil pendaftaran.
 *
 * Dipakai setelah peserta berhasil mendaftar: memberi tahu bahwa pendaftaran
 * tercatat, lalu menjelaskan langkah berikutnya (bayar / tunggu verifikasi).
 * Dibuat sebagai komponen bersama supaya alur lomba dan bundling seragam.
 */
export default function RegistrationSuccessDialog({
  open,
  status = "pending",
  judul,
  pesan,
  detailUrl,
  eventUrl = "/participant/my-events",
  onClose,
}) {
  if (!open) return null;

  const lunas =
    status === "settlement" || status === "success" || status === "gratis";
  const Icon = lunas ? CheckCircle2 : Clock3;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-hasil-pendaftaran"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
        <div className="flex items-start justify-between">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
              lunas
                ? "bg-emerald-50 text-emerald-600"
                : "bg-amber-50 text-amber-600"
            }`}
          >
            <Icon size={24} />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <h2
          id="judul-hasil-pendaftaran"
          className="mt-5 text-xl font-bold text-slate-900"
        >
          {judul || (lunas ? "Pendaftaran Berhasil" : "Menunggu Pembayaran")}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {pesan ||
            (lunas
              ? "Pembayaran sudah kami terima. Tiket dan detail kegiatan bisa dibuka kapan saja dari menu Event Saya."
              : "Pendaftaran sudah tercatat. Selesaikan pembayaran agar keikutsertaan Anda aktif — status akan berubah otomatis setelah pembayaran diverifikasi.")}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          {detailUrl && (
            <Link
              to={detailUrl}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.01]"
            >
              <Wallet size={16} />
              {lunas ? "Lihat Detail Pendaftaran" : "Lihat Cara Pembayaran"}
            </Link>
          )}

          <Link
            to={eventUrl}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
          >
            Buka Event Saya
          </Link>
        </div>
      </div>
    </div>
  );
}
