import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MapPin,
  Wallet,
} from "lucide-react";

import api from "@/lib/axios";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

/**
 * Pendaftaran PAKET SARASEHAN untuk peserta umum.
 *
 * Aturan harga dari panitia (POST /registrations/umum/quote):
 *  - 1 sarasehan  : Rp100.000
 *  - 2 sarasehan  : Rp150.000 (Paket 2 Sarasehan)
 *  - pilihan bayar: online (Midtrans/transfer) atau DI TEMPAT (khusus
 *    sarasehan umum — bayar tunai ke panitia saat acara).
 */
export default function SarasehanBundlePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [dipilih, setDipilih] = useState(() => {
    const awal = Number(params.get("event"));
    return Number.isFinite(awal) && awal > 0 ? [awal] : [];
  });
  const [metode, setMetode] = useState("online");

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events-publik"],
    queryFn: async () => (await api.get("/events/public", { params: { festival_id: "all" } })).data?.data ?? [],
  });

  // Kandidat paket: sarasehan non-lomba yang dibuka khusus peserta umum.
  const sarasehan = useMemo(
    () =>
      (events || []).filter(
        (e) =>
          e.jenis !== "lomba" &&
          e.permission_peserta === "umum" &&
          e.status === "published" &&
          e.pendaftaran_dibuka !== false,
      ),
    [events],
  );

  const quote = useQuery({
    queryKey: ["umum-quote", [...dipilih].sort().join(",")],
    queryFn: async () =>
      (
        await api.post("/registrations/umum/quote", {
          event_ids: dipilih,
        })
      ).data?.data,
    enabled: dipilih.length > 0,
    retry: false,
  });

  const [kirim, setKirim] = useState(false);

  const toggle = (id) => {
    setDipilih((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) {
        toast.info("Paket maksimal 2 sarasehan.");
        return prev;
      }
      return [...prev, id];
    });
  };

  const daftar = async () => {
    if (dipilih.length === 0) return;
    setKirim(true);
    try {
      const res = await api.post("/registrations/umum/bundle", {
        event_ids: dipilih,
        metode_bayar: metode,
      });
      const orderId = res?.data?.data?.order_id;
      toast.success(res?.data?.message || "Pendaftaran berhasil.");
      if (orderId) navigate(`/participant/payments/${orderId}`);
      else navigate("/participant/payments");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Gagal mendaftar paket sarasehan.",
      );
    } finally {
      setKirim(false);
    }
  };

  const q = quote.data;
  const galatQuote = quote.error?.response?.data?.message;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft size={16} /> Kembali
      </button>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Paket Sarasehan Umum
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Ikut 1 sarasehan Rp100.000. Ikut 2 sarasehan cukup Rp150.000. Bisa
          bayar di tempat khusus sarasehan umum.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Memuat sarasehan…</p>
      ) : sarasehan.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
          Belum ada sarasehan umum yang dibuka untuk pendaftaran.
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {sarasehan.map((ev) => {
              const aktif = dipilih.includes(ev.id);
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => toggle(ev.id)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    aktif
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-200 bg-white hover:border-emerald-300"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      aktif
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {aktif && <CheckCircle2 size={14} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-900">
                      {ev.nama}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      {ev.waktu_mulai && (
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={12} /> {ev.waktu_mulai}
                        </span>
                      )}
                      {ev.lokasi && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} /> {ev.lokasi}
                        </span>
                      )}
                      <span className="font-semibold text-emerald-700">
                        {rupiah(ev.htm_berlaku ?? ev.htm)}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-500">
            Pilih 1 atau 2 sarasehan. Potongan paket dihitung otomatis saat dua
            sarasehan dipilih.
          </p>

          {galatQuote && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              {galatQuote}
            </div>
          )}

          {dipilih.length > 0 && q && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-800">Rincian</h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {(q.items || []).map((it) => (
                  <li key={it.event_id} className="flex justify-between gap-3">
                    <span className="min-w-0 text-slate-600">
                      {it.nama}
                      {it.discount > 0 && (
                        <span className="ml-1 text-xs text-emerald-700">
                          · diskon {rupiah(it.discount)}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-medium text-slate-800">
                      {rupiah(it.total)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-sm text-slate-500">Total bayar</span>
                <span className="text-lg font-bold text-emerald-700">
                  {rupiah(q.total)}
                </span>
              </div>
              {q.tier?.label && (
                <p className="mt-1 text-xs text-emerald-700">
                  Hemat {rupiah(q.discount)} dengan {q.tier.label}.
                </p>
              )}
            </div>
          )}

          {dipilih.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Wallet size={16} className="text-emerald-600" /> Cara
                pembayaran
              </h2>

              <div className="mt-3 space-y-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                    metode === "online"
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="metode_bayar"
                    value="online"
                    checked={metode === "online"}
                    onChange={() => setMetode("online")}
                    className="mt-1"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      Bayar online
                    </span>
                    <span className="block text-xs text-slate-500">
                      Lewat Midtrans atau transfer manual sesuai petunjuk
                      invoice.
                    </span>
                  </span>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                    metode === "di_tempat"
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="metode_bayar"
                    value="di_tempat"
                    checked={metode === "di_tempat"}
                    onChange={() => setMetode("di_tempat")}
                    className="mt-1"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      Bayar di tempat
                    </span>
                    <span className="block text-xs text-slate-500">
                      Khusus sarasehan umum: bayar tunai ke panitia saat acara.
                      Pendaftaran langsung tercatat tanpa tenggat hangus; tiket
                      QR aktif setelah panitia mengonfirmasi pembayaran.
                    </span>
                  </span>
                </label>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={daftar}
            disabled={dipilih.length === 0 || kirim || quote.isFetching || !!galatQuote}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {kirim ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Memproses…
              </>
            ) : (
              "Daftar Paket Sarasehan"
            )}
          </button>
        </>
      )}
    </div>
  );
}
