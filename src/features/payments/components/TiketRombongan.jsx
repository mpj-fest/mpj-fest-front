import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import QrGambar from "@/features/ticket/components/QrGambar";

/**
 * Semua QR tiket dalam satu tagihan bundle, untuk pemesan rombongan
 * (Admin Pesantren) supaya tidak perlu login ke akun anggota satu per satu.
 * Server hanya mengirim baris yang boleh dilihat pengguna ini.
 */
export default function TiketRombongan({ tickets, tiketUtamaId, qrRef, bisaBukaTiket }) {
  const [cari, setCari] = useState("");
  const siap = tickets.filter((t) => t.qr_code_raw).length;

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter((t) =>
      `${t.peserta_nama ?? ""} ${t.event_name ?? ""}`.toLowerCase().includes(q),
    );
  }, [cari, tickets]);

  const keterangan = (t) => {
    if (!t.lunas) return "Belum lunas, QR muncul setelah pembayaran disetujui.";
    return "QR belum tersedia. Buka tiketnya untuk memuat ulang.";
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="text-base font-bold text-slate-900">Tiket rombongan</h2>
      <p className="mt-1 text-sm text-slate-600">
        {siap} dari {tickets.length} tiket siap dipindai. Tunjukkan QR tiap peserta
        ke petugas, atau screenshot dan kirim ke pesertanya.
      </p>

      {tickets.length > 4 && (
        <div className="mt-3">
          <label htmlFor="cari-tiket-rombongan" className="text-sm font-medium text-slate-700">
            Cari nama peserta
          </label>
          <input
            id="cari-tiket-rombongan"
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200"
          />
        </div>
      )}

      {tampil.length === 0 ? (
        <p role="status" className="mt-4 rounded-xl bg-slate-50 px-3 py-3 text-sm text-slate-600">
          Tidak ada peserta dengan nama itu.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {tampil.map((t) => (
            <li key={t.ticket_id} className="flex flex-col items-center rounded-xl border border-slate-200 p-3 text-center">
              <p className="w-full text-sm font-bold text-slate-900 wrap-anywhere">{t.peserta_nama || "Peserta"}</p>
              <p className="w-full text-xs text-slate-600 wrap-anywhere">{t.event_name}</p>

              {t.qr_code_raw ? (
                <div
                  ref={t.ticket_id === tiketUtamaId ? qrRef : undefined}
                  className="mt-3 rounded-xl bg-white p-2 ring-1 ring-slate-200"
                >
                  <QrGambar size={180} value={t.qr_code_raw} className="h-auto w-full max-w-[180px]" />
                </div>
              ) : (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{keterangan(t)}</p>
              )}

              {t.qr_code_raw && t.halaqah_required && (
                <p className="mt-2 text-xs text-amber-800">
                  Belum mengisi Form Pemetaan Halaqah. QR tetap bisa dipakai.
                </p>
              )}

              {t.is_scanned && (
                <p className="mt-2 text-xs font-semibold text-green-700">Sudah hadir</p>
              )}

              {bisaBukaTiket && (
                <Link
                  to={`/participant/tickets/${t.ticket_id}`}
                  className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-green-700 underline"
                >
                  Buka tiket {t.peserta_nama ? t.peserta_nama.split(" ")[0] : ""}
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
