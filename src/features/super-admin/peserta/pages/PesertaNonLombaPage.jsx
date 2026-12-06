import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Bus, Search, Trophy } from "lucide-react";

import api from "@/lib/axios";
import { getEvents } from "../../events/api/eventApi";
import StatusBadge from "@/features/payments/components/StatusBadge";

const labelKategori = {
  panitia: "Panitia",
  anggota: "Anggota",
  umum: "Umum",
};

/**
 * Peserta Non-Lomba (mis. Halaqah).
 *
 * Kategori mengikuti EVENT yang didaftarkan, bukan akun: peserta yang ikut
 * lomba sekaligus Halaqah tetap muncul di tab lomba dan di sini sesuai
 * pendaftarannya. Status pembayaran ditampilkan apa adanya.
 */
export default function PesertaNonLombaPage() {
  const { pathname } = useLocation();
  // Halaman ini dipakai Super Admin dan Admin Event; tab lomba mengikuti prefix.
  const basis = pathname.startsWith("/admin-event") ? "/admin-event" : "/super-admin";

  const [eventId, setEventId] = useState("");
  const [cari, setCari] = useState("");

  const { data: eventData } = useQuery({
    queryKey: ["events-nonlomba"],
    queryFn: getEvents,
  });

  const events = useMemo(
    () => (eventData?.data || []).filter((e) => e.jenis === "non_lomba"),
    [eventData]
  );

  const terpilih = eventId || (events[0] ? String(events[0].id) : "");

  const { data, isLoading } = useQuery({
    queryKey: ["peserta-nonlomba", terpilih],
    queryFn: async () => {
      const res = await api.get(`/reports/events/${terpilih}/participants`);
      return res.data;
    },
    enabled: Boolean(terpilih),
  });

  const baris = useMemo(() => {
    const rows = data?.data || [];
    const kata = cari.trim().toLowerCase();

    if (!kata) return rows;

    return rows.filter((r) =>
      [r.peserta, r.lembaga, r.niam, r.order_id, r.email]
        .filter(Boolean)
        .some((nilai) => String(nilai).toLowerCase().includes(kata))
    );
  }, [data, cari]);

  const jumlahPanitia = baris.filter((r) => r.tarif_kategori === "panitia").length;
  const perluTinjauan = baris.filter((r) => r.perlu_tinjauan).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Peserta</h1>
          <p className="mt-1 text-sm text-slate-600">
            Data pendaftaran kegiatan non-lomba beserta status pembayarannya.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <Link
            to={`${basis}/contests`}
            className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-white"
          >
            <Trophy size={14} /> Peserta Lomba
          </Link>
          <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-emerald-700 shadow-sm">
            <Bus size={14} /> Peserta Non-Lomba
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-slate-600">
          Kegiatan
          <select
            value={terpilih}
            onChange={(e) => setEventId(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nama}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-semibold text-slate-600">
          Cari peserta
          <div className="relative mt-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Nama, lembaga, NIAM, atau nomor tagihan"
              className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm"
            />
          </div>
        </label>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">
          {baris.length} pendaftar
        </span>
        <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200">
          {jumlahPanitia} tarif panitia
        </span>
        {perluTinjauan > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-800 ring-1 ring-amber-200">
            <AlertTriangle size={12} /> {perluTinjauan} panitia bayar tarif umum — tinjau bendahara
          </span>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Memuat data peserta…</p>
      ) : baris.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Belum ada pendaftar untuk kegiatan ini.
        </p>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Peserta</th>
                  <th className="px-4 py-3">Lembaga</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Tagihan</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {baris.map((r) => (
                  <tr key={r.registration_id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{r.peserta}</p>
                      <p className="text-xs text-slate-500">
                        {r.niam || "-"} {r.jenis_kelamin ? `· ${r.jenis_kelamin}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{r.lembaga || "-"}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                        {labelKategori[r.tarif_kategori] || "Umum"}
                      </span>
                      {r.perlu_tinjauan && (
                        <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800">
                          <AlertTriangle size={11} /> tinjau
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      Rp {Number(r.tagihan || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status_pembayaran} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {baris.map((r) => (
              <div
                key={r.registration_id}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{r.peserta}</p>
                    <p className="text-xs text-slate-500">{r.lembaga || "-"}</p>
                  </div>
                  <StatusBadge status={r.status_pembayaran} />
                </div>

                <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="rounded-full bg-slate-100 px-2 py-1 font-semibold">
                    {labelKategori[r.tarif_kategori] || "Umum"}
                  </span>
                  <span>Rp {Number(r.tagihan || 0).toLocaleString("id-ID")}</span>
                  {r.perlu_tinjauan && (
                    <span className="rounded-full bg-amber-50 px-2 py-1 font-semibold text-amber-800">
                      tinjau bendahara
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
