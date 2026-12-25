import { useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Printer, ScanLine, Undo2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { labelTitikTransport, namaTitikTransport } from "@/lib/transport";

import { eventPricingApi } from "../api/eventPricingApi";
import { useScanTicket } from "@/features/admin-event/hooks/useScanTicket";

/**
 * Manifest satu jadwal transportasi.
 *
 * Dipakai petugas di titik jemput: mencetak daftar peserta (nama lengkap,
 * telepon, NIAM, waktu & lokasi) lalu memindai QR per arah. Scan hanya sah
 * untuk slot ini; QR yang sudah dipakai atau salah slot ditolak server.
 */
export default function TransportManifestPage() {
  const { eventId, addonId, slotId } = useParams();
  const queryClient = useQueryClient();
  const inputRef = useRef(null);
  const [kode, setKode] = useState("");
  const [riwayat, setRiwayat] = useState([]);
  const [membatalkan, setMembatalkan] = useState(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["transport-manifest", eventId, addonId, slotId],
    queryFn: () => eventPricingApi.manifest({ eventId, addonId, slotId }),
    enabled: Boolean(eventId && addonId && slotId),
  });

  const scan = useScanTicket();

  const info = data?.data;
  const slot = info?.slot;
  const peserta = useMemo(() => info?.peserta || [], [info]);

  const kirimScan = async (nilai) => {
    const qr = (nilai || "").trim();

    if (!qr) return;

    try {
      const res = await scan.mutateAsync({ qrCode: qr, slotId: Number(slotId) });

      setRiwayat((prev) => [
        { ok: true, pesan: res?.message || "Sudah Naik", nama: res?.data?.nama_peserta },
        ...prev,
      ]);
      toast.success(res?.message || "Sudah Naik");
      setKode("");
      queryClient.invalidateQueries({ queryKey: ["transport-manifest"] });
    } catch (error) {
      const pesan =
        error?.response?.data?.message || "QR tidak dikenali. Coba lagi.";

      setRiwayat((prev) => [{ ok: false, pesan }, ...prev]);
      toast.error(pesan);
    } finally {
      inputRef.current?.focus();
    }
  };

  const batalkanNaik = async (baris) => {
    const yakin = window.confirm(
      `Batalkan tanda "Sudah Naik" untuk ${baris.nama}? Status peserta kembali menjadi "Belum naik".`,
    );

    if (!yakin) return;

    setMembatalkan(baris.tiket_id);

    try {
      const res = await eventPricingApi.batalNaikTransport(baris.tiket_id);

      toast.success(res?.message || "Tanda sudah naik dibatalkan.");
      await queryClient.invalidateQueries({ queryKey: ["transport-manifest"] });
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Gagal membatalkan tanda sudah naik.",
      );
    } finally {
      setMembatalkan(null);
    }
  };

  const tanggalTeks = (iso) =>
    iso
      ? new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "-";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          to={`/super-admin/events/${eventId}/edit`}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft size={16} /> Kembali
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Printer size={16} /> Cetak daftar jemput
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Memuat manifest…</p>
      ) : !info ? (
        <p className="text-sm text-slate-500">{error ? error.response?.data?.message || "Manifest belum bisa dimuat." : "Manifest tidak ditemukan."}</p>
      ) : (
        <>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h1 className="text-lg font-bold text-slate-900">
              Manifest {info.addon.nama}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {info.event.nama} · {slot?.arah === "pulang" ? "Pulang" : "Jemput"}
            </p>

            <dl className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Tanggal</dt>
                <dd className="font-medium">{tanggalTeks(slot?.tanggal)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Jam (WIB)</dt>
                <dd className="font-medium">{slot?.jam || "-"} WIB</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{labelTitikTransport(slot?.arah)}</dt>
                <dd className="font-medium">{namaTitikTransport(slot)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">
                  Gelombang / kursi
                </dt>
                <dd className="font-medium">
                  {slot?.gelombang || "-"} · terisi {slot?.terisi ?? 0}
                  {slot?.kuota ? ` / ${slot.kuota}` : ""}
                </dd>
              </div>
            </dl>

            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={14} /> {info.sudah_naik} dari {info.jumlah}{" "}
              peserta sudah naik
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 print:hidden">
            <label className="text-xs font-semibold text-slate-700">
              Scan QR tiket arah ini
              <div className="mt-1 flex gap-2">
                <input
                  ref={inputRef}
                  value={kode}
                  onChange={(e) => setKode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      kirimScan(kode);
                    }
                  }}
                  placeholder="TRP-…-J atau TRP-…-P"
                  autoComplete="off"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => kirimScan(kode)}
                  disabled={scan.isPending}
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  <ScanLine size={16} /> Catat
                </button>
              </div>
            </label>

            {riwayat.length > 0 && (
              <ul className="mt-3 space-y-1 text-xs">
                {riwayat.slice(0, 5).map((item, index) => (
                  <li
                    key={index}
                    className={item.ok ? "text-emerald-700" : "text-rose-700"}
                  >
                    {item.ok ? "✓" : "!"} {item.pesan}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-4">
              <h2 className="text-sm font-semibold text-slate-800">
                Print out daftar peserta yang dijemput
              </h2>
              <p className="text-xs text-slate-500">
                Nama lengkap, nomor telepon, NIAM, waktu & lokasi kedatangan.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2">No</th>
                    <th className="px-4 py-2">Nama lengkap</th>
                    <th className="px-4 py-2">Telepon</th>
                    <th className="px-4 py-2">NIAM</th>
                    <th className="px-4 py-2">Waktu & lokasi</th>
                    <th className="px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {peserta.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                        Belum ada peserta di jadwal ini.
                      </td>
                    </tr>
                  ) : (
                    peserta.map((baris, index) => (
                      <tr key={baris.tiket_id} className="border-t border-slate-100">
                        <td className="px-4 py-2 text-slate-500">{index + 1}</td>
                        <td className="px-4 py-2 font-medium text-slate-900">
                          {baris.nama}
                        </td>
                        <td className="px-4 py-2 text-slate-700">
                          {baris.telepon || "-"}
                        </td>
                        <td className="px-4 py-2 font-mono text-xs text-slate-700">
                          {baris.niam || "-"}
                        </td>
                        <td className="px-4 py-2 text-slate-700">
                          {slot?.jam} WIB · {labelTitikTransport(slot?.arah)}: {namaTitikTransport(slot)}
                        </td>
                        <td className="px-4 py-2">
                          {baris.sudah_naik ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                                Sudah Naik
                              </span>

                              <button
                                type="button"
                                onClick={() => batalkanNaik(baris)}
                                disabled={membatalkan === baris.tiket_id}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60 print:hidden"
                                title="Salah pencet? Batalkan agar peserta bisa dipindai ulang"
                              >
                                <Undo2 size={13} aria-hidden="true" />
                                {membatalkan === baris.tiket_id ? "Membatalkan…" : "Batalkan"}
                              </button>
                            </div>
                          ) : baris.lunas ? (
                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                              Belum naik
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
                              Belum lunas
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
