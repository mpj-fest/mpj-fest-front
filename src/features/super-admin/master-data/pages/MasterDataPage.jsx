import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bus,
  ChevronLeft,
  ChevronRight,
  Database,
  Gift,
  MapPin,
  RefreshCw,
  Search,
  Ticket,
  Users,
  Vote,
  Wallet,
} from "lucide-react";

import api from "@/lib/axios";
import { toast } from "sonner";
import { masterDataApi } from "../api/masterDataApi";
import LoadingState from "@/components/shared/LoadingState";
import TabKeuangan from "../components/TabKeuangan";

const rupiah = (nilai) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(nilai || 0));

const waktu = (nilai) => {
  if (!nilai) return "-";
  const d = new Date(nilai);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const tanggalIndo = (nilai) => {
  if (!nilai) return "-";
  const d = new Date(`${String(nilai).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return String(nilai);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const LABEL_STATUS = {
  settlement: "Lunas",
  success: "Lunas",
  pending: "Belum dibayar",
  menunggu_verifikasi: "Menunggu verifikasi",
  rejected: "Ditolak",
  expired: "Kedaluwarsa",
  failed: "Gagal",
  cancelled: "Dibatalkan",
};

const WARNA_STATUS = {
  settlement: "bg-emerald-50 text-emerald-700",
  success: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  menunggu_verifikasi: "bg-sky-50 text-sky-700",
  rejected: "bg-rose-50 text-rose-700",
  expired: "bg-slate-100 text-slate-600",
  failed: "bg-rose-50 text-rose-700",
  cancelled: "bg-slate-100 text-slate-600",
};

function Lencana({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
        WARNA_STATUS[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {LABEL_STATUS[status] || status || "-"}
    </span>
  );
}

function Kartu({ ikon: Ikon, label, nilai, keterangan, aksen = "bg-emerald-50 text-emerald-700" }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${aksen}`}>
        <Ikon size={16} />
      </span>
      <p className="mt-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-0.5 text-xl font-black tracking-tight text-slate-900">{nilai}</p>
      {keterangan && <p className="mt-0.5 text-[11px] text-slate-500">{keterangan}</p>}
    </div>
  );
}

function Pagination({ meta, onPage }) {
  const halaman = Number(meta?.page || 1);
  const totalHalaman = Number(meta?.total_pages || 1);
  if (totalHalaman <= 1) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
      <span>
        Halaman {halaman} dari {totalHalaman} · {meta?.total ?? 0} baris
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={halaman <= 1}
          onClick={() => onPage(halaman - 1)}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 font-bold text-slate-700 disabled:opacity-40"
        >
          <ChevronLeft size={13} /> Sebelumnya
        </button>
        <button
          type="button"
          disabled={halaman >= totalHalaman}
          onClick={() => onPage(halaman + 1)}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 font-bold text-slate-700 disabled:opacity-40"
        >
          Berikutnya <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}

function TabVote() {
  const [eventId, setEventId] = useState("");
  const [jenis, setJenis] = useState("semua");
  const [q, setQ] = useState("");
  const [cari, setCari] = useState("");
  const [halaman, setHalaman] = useState(1);

  const [eventBeli, setEventBeli] = useState("");
  const [statusBeli, setStatusBeli] = useState("");
  const [qBeli, setQBeli] = useState("");
  const [cariBeli, setCariBeli] = useState("");
  const [halamanBeli, setHalamanBeli] = useState(1);

  const voteQuery = useQuery({
    queryKey: ["master-data-vote", eventId, jenis, cari, halaman],
    queryFn: () =>
      masterDataApi.votes({
        event_id: eventId,
        jenis,
        q: cari,
        page: halaman,
        per_page: 25,
      }),
  });

  const beliQuery = useQuery({
    queryKey: ["master-data-vote-purchases", eventBeli, statusBeli, cariBeli, halamanBeli],
    queryFn: () =>
      masterDataApi.votePurchases({
        event_id: eventBeli,
        status: statusBeli,
        q: cariBeli,
        page: halamanBeli,
        per_page: 25,
      }),
  });

  const d = voteQuery.data?.data || {};
  const ringkasan = d.ringkasan || {};
  const pembelian = ringkasan.pembelian || {};
  const events = d.events || [];
  const rows = d.rows || [];

  const db = beliQuery.data?.data || {};
  const rowsBeli = db.rows || [];

  const kolom =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

  const kirimCari = (e) => {
    e.preventDefault();
    setHalaman(1);
    setCari(q.trim());
  };

  const kirimCariBeli = (e) => {
    e.preventDefault();
    setHalamanBeli(1);
    setCariBeli(qBeli.trim());
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kartu ikon={Users} label="Pemilih" nilai={ringkasan.pemilih ?? 0} />
        <Kartu
          ikon={Gift}
          label="Suara Gratis"
          nilai={ringkasan.suara_gratis ?? 0}
          aksen="bg-sky-50 text-sky-700"
        />
        <Kartu
          ikon={Wallet}
          label="Suara Berbayar"
          nilai={ringkasan.suara_berbayar ?? 0}
          aksen="bg-amber-50 text-amber-700"
        />
        <Kartu
          ikon={Vote}
          label="Total Suara"
          nilai={ringkasan.total_suara ?? 0}
          keterangan={
            <>
              Lunas: {pembelian.lunas_transaksi ?? 0} transaksi ·{" "}
              {pembelian.lunas_suara ?? 0} suara · {rupiah(pembelian.lunas_nilai)}
            </>
          }
          aksen="bg-violet-50 text-violet-700"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Data Vote per Pemilih</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Rekap suara gratis dan berbayar tiap pemilih lintas event.
            </p>
          </div>
          <button
            type="button"
            onClick={() => voteQuery.refetch()}
            disabled={voteQuery.isFetching}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={13} className={voteQuery.isFetching ? "animate-spin" : ""} /> Muat ulang
          </button>
        </div>

        <form onSubmit={kirimCari} className="mt-4 grid gap-3 md:grid-cols-4">
          <select aria-label="Pilih event"
            value={eventId}
            onChange={(e) => {
              setEventId(e.target.value);
              setHalaman(1);
            }}
            className={kolom}
          >
            <option value="">Semua event</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.nama}
              </option>
            ))}
          </select>

          <select aria-label="Saring menurut jenis"
            value={jenis}
            onChange={(e) => {
              setJenis(e.target.value);
              setHalaman(1);
            }}
            className={kolom}
          >
            <option value="semua">Semua jenis suara</option>
            <option value="gratis">Punya suara gratis</option>
            <option value="berbayar">Punya suara berbayar</option>
          </select>

          <div className="relative md:col-span-2">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input aria-label="Cari nama atau email pemilih"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama atau email pemilih…"
              className={kolom}
            />
          </div>
        </form>

        <div className="mt-4 overflow-x-auto">
          {voteQuery.isLoading ? (
            <LoadingState bentuk="daftar" compact label="Memuat data vote…" />
          ) : (
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <th className="py-2.5 pr-4">Pemilih</th>
                  <th className="py-2.5 pr-4">Event</th>
                  <th className="py-2.5 pr-4">Karya</th>
                  <th className="py-2.5 pr-4 text-right">Gratis</th>
                  <th className="py-2.5 pr-4 text-right">Berbayar</th>
                  <th className="py-2.5 pr-4 text-right">Total</th>
                  <th className="py-2.5 text-right">Terakhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-sm text-slate-500">
                      Tidak ada data vote yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={`${r.event_id}-${r.voter_type}-${r.user_id}`}>
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-slate-900">{r.nama}</div>
                        <div className="text-[11px] text-slate-500">
                          {r.email || "-"} · {r.voter_type === "google" ? "Google" : "Panel"}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-slate-700">{r.event}</td>
                      <td className="py-3 pr-4">
                        {(r.karya || []).length === 0 ? (
                          <span className="text-xs text-slate-500">-</span>
                        ) : (
                          <div className="flex max-w-64 flex-wrap gap-1">
                            {r.karya.map((k) => (
                              <span
                                key={k.id}
                                className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                                title={k.judul_karya}
                              >
                                {k.judul_karya} · {k.qty}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-right font-semibold text-sky-700">{r.gratis}</td>
                      <td className="py-3 pr-4 text-right font-semibold text-amber-700">{r.berbayar}</td>
                      <td className="py-3 pr-4 text-right font-bold text-slate-900">{r.total}</td>
                      <td className="py-3 text-right text-xs text-slate-500">{waktu(r.terakhir)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
        <Pagination meta={d.meta} onPage={setHalaman} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Pembelian Vote Berbayar</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Riwayat transaksi suara berbayar. Menunggu: {pembelian.pending_transaksi ?? 0} transaksi ·{" "}
              {pembelian.pending_suara ?? 0} suara · {rupiah(pembelian.pending_nilai)}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => beliQuery.refetch()}
            disabled={beliQuery.isFetching}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={13} className={beliQuery.isFetching ? "animate-spin" : ""} /> Muat ulang
          </button>
        </div>

        <form onSubmit={kirimCariBeli} className="mt-3 grid gap-3 md:grid-cols-4">
          <select aria-label="Saring menurut event"
            value={eventBeli}
            onChange={(e) => {
              setEventBeli(e.target.value);
              setHalamanBeli(1);
            }}
            className={kolom}
          >
            <option value="">Semua event</option>
            {(db.events || []).map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.nama}
              </option>
            ))}
          </select>

          <select aria-label="Saring menurut status"
            value={statusBeli}
            onChange={(e) => {
              setStatusBeli(e.target.value);
              setHalamanBeli(1);
            }}
            className={kolom}
          >
            <option value="">Semua status</option>
            <option value="settlement">Lunas</option>
            <option value="pending">Belum dibayar</option>
            <option value="menunggu_verifikasi">Menunggu verifikasi</option>
            <option value="rejected">Ditolak</option>
            <option value="expired">Kedaluwarsa</option>
          </select>

          <div className="relative md:col-span-2">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input aria-label="Cari nama, email, atau order ref"
              value={qBeli}
              onChange={(e) => setQBeli(e.target.value)}
              placeholder="Cari nama, email, atau order ref…"
              className={kolom}
            />
          </div>
        </form>

        <div className="mt-4 overflow-x-auto">
          {beliQuery.isLoading ? (
            <LoadingState bentuk="daftar" compact label="Memuat pembelian vote…" />
          ) : (
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <th className="py-2.5 pr-4">Pembeli</th>
                  <th className="py-2.5 pr-4">Event</th>
                  <th className="py-2.5 pr-4">Karya</th>
                  <th className="py-2.5 pr-4 text-right">Qty</th>
                  <th className="py-2.5 pr-4 text-right">Nominal</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rowsBeli.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-sm text-slate-500">
                      Belum ada transaksi vote berbayar yang cocok.
                    </td>
                  </tr>
                ) : (
                  rowsBeli.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-slate-900">{r.voter_nama || "-"}</div>
                        <div className="text-[11px] text-slate-500">{r.voter_email || r.order_ref || "-"}</div>
                      </td>
                      <td className="py-3 pr-4 text-slate-700">{r.event || "-"}</td>
                      <td className="py-3 pr-4 text-slate-600">{r.submission_judul || "-"}</td>
                      <td className="py-3 pr-4 text-right font-semibold text-slate-900">{r.qty}</td>
                      <td className="py-3 pr-4 text-right text-slate-700">{rupiah(r.amount)}</td>
                      <td className="py-3 pr-4">
                        <Lencana status={r.status} />
                      </td>
                      <td className="py-3 text-right text-xs text-slate-500">
                        {waktu(r.dibayar || r.dibuat)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
        <Pagination meta={db.meta} onPage={setHalamanBeli} />
      </div>
    </div>
  );
}

function TabTransport() {
  const queryClient = useQueryClient();
  const [eventId, setEventId] = useState("");
  const [addonId, setAddonId] = useState("");
  const [status, setStatus] = useState("semua");
  const [q, setQ] = useState("");
  const [cari, setCari] = useState("");
  const [halaman, setHalaman] = useState(1);

  const pilihJadwal = useMutation({
    mutationFn: async ({ id, slot_id }) =>
      (
        await api.post(`/panel/master-data/transport/${id}/slot`, {
          slot_id: Number(slot_id),
        })
      ).data,
    onSuccess: (res) => {
      toast.success(res?.message || "Jadwal transport peserta disimpan.");
      queryClient.invalidateQueries({ queryKey: ["master-data-transport"] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal menyimpan jadwal."),
  });

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["master-data-transport", eventId, addonId, status, cari, halaman],
    queryFn: () =>
      masterDataApi.transport({
        event_id: eventId,
        addon_id: addonId,
        status,
        q: cari,
        page: halaman,
        per_page: 25,
      }),
  });

  const d = data?.data || {};
  const ringkasan = d.ringkasan || {};
  const events = d.events || [];
  const addons = d.addons || [];
  const rows = d.rows || [];

  const kolom =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

  const kirimCari = (e) => {
    e.preventDefault();
    setHalaman(1);
    setCari(q.trim());
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kartu ikon={Ticket} label="Total Tiket" nilai={ringkasan.total ?? 0} />
        <Kartu
          ikon={Wallet}
          label="Lunas"
          nilai={ringkasan.lunas ?? 0}
          aksen="bg-sky-50 text-sky-700"
        />
        <Kartu
          ikon={Bus}
          label="Sudah Naik"
          nilai={ringkasan.sudah_naik ?? 0}
          aksen="bg-violet-50 text-violet-700"
        />
        <Kartu
          ikon={Users}
          label="Belum Naik (Lunas)"
          nilai={ringkasan.belum_naik ?? 0}
          keterangan={`${ringkasan.belum_lunas ?? 0} tiket belum lunas`}
          aksen="bg-amber-50 text-amber-700"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Data Peserta Transportasi</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Daftar peserta transportasi lintas event beserta jadwal, status bayar, dan status naik.
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={13} className={isFetching ? "animate-spin" : ""} /> Muat ulang
          </button>
        </div>

        <form onSubmit={kirimCari} className="mt-4 grid gap-3 md:grid-cols-5">
          <select aria-label="Pilih event"
            value={eventId}
            onChange={(e) => {
              setEventId(e.target.value);
              setAddonId("");
              setHalaman(1);
            }}
            className={kolom}
          >
            <option value="">Semua event</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.nama}
              </option>
            ))}
          </select>

          <select aria-label="Saring menurut layanan"
            value={addonId}
            onChange={(e) => {
              setAddonId(e.target.value);
              setHalaman(1);
            }}
            className={kolom}
          >
            <option value="">Semua add-on</option>
            {addons.map((a) => (
              <option key={a.id} value={a.id}>
                {a.event ? `${a.event}: ${a.nama}` : a.nama}
              </option>
            ))}
          </select>

          <select aria-label="Saring menurut status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setHalaman(1);
            }}
            className={kolom}
          >
            <option value="semua">Semua status</option>
            <option value="lunas">Lunas</option>
            <option value="belum">Belum lunas</option>
          </select>

          <div className="relative md:col-span-2">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input aria-label="Cari nama, NIAM, email, kode tiket"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama, NIAM, email, kode tiket…"
              className={kolom}
            />
          </div>
        </form>

        <div className="mt-4 overflow-x-auto">
          {isLoading ? (
            <LoadingState bentuk="daftar" compact label="Memuat peserta transportasi…" />
          ) : (
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <th className="py-2.5 pr-4">Peserta</th>
                  <th className="py-2.5 pr-4">Event</th>
                  <th className="py-2.5 pr-4">Add-on</th>
                  <th className="py-2.5 pr-4">Arah</th>
                  <th className="py-2.5 pr-4">Jadwal</th>
                  <th className="py-2.5 pr-4">Kontak</th>
                  <th className="py-2.5 pr-4">Bayar</th>
                  <th className="py-2.5">Naik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-sm text-slate-500">
                      Tidak ada peserta transportasi yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-slate-900">{r.nama}</div>
                        <div className="text-[11px] text-slate-500">
                          {r.niam ? `NIAM ${r.niam}` : "-"}
                          {r.institusi ? ` · ${r.institusi}` : ""}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">{r.kode}</div>
                      </td>
                      <td className="py-3 pr-4 text-slate-700">{r.event || "-"}</td>
                      <td className="py-3 pr-4 text-slate-700">{r.addon || "-"}</td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          {r.arah_label}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        {r.sudah_pilih_jadwal ? (
                          <>
                            <div className="text-xs font-semibold text-slate-700">
                              {tanggalIndo(r.tanggal)} · {r.jam || "-"} WIB
                            </div>
                            <div className="mt-0.5 flex items-start gap-1 text-[11px] text-slate-500">
                              <MapPin size={11} className="mt-0.5 shrink-0" />
                              <span>
                                {r.titik_nama || r.titik_jemput || "-"}
                                {r.tujuan ? ` → ${r.tujuan}` : ""}
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="space-y-1.5">
                            <span className="inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                              Belum pilih jadwal
                            </span>
                            {(() => {
                              const addon = addons.find(
                                (a) => String(a.id) === String(r.addon_id)
                              );
                              const opsi = (addon?.jadwal || []).filter(
                                (j) => j.arah === r.arah
                              );
                              return opsi.length > 0 ? (
                                <select aria-label="Tetapkan jadwal"
                                  value=""
                                  disabled={pilihJadwal.isPending}
                                  onChange={(e) =>
                                    e.target.value &&
                                    pilihJadwal.mutate({
                                      id: r.id,
                                      slot_id: e.target.value,
                                    })
                                  }
                                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-[11px]"
                                >
                                  <option value="">Pilihkan jadwal</option>
                                  {opsi.map((j) => (
                                    <option key={j.id} value={j.id} disabled={j.penuh}>
                                      {tanggalIndo(j.tanggal)} · {j.jam} ·{" "}
                                      {j.titik || "-"}
                                      {j.penuh ? " (penuh)" : ""}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <p className="text-[10px] text-slate-500">
                                  Belum ada jadwal aktif untuk layanan ini.
                                </p>
                              );
                            })()}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {r.telepon ? (
                          <a href={`tel:${r.telepon}`} className="underline decoration-slate-300">
                            {r.telepon}
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <Lencana status={r.status_bayar} />
                      </td>
                      <td className="py-3">
                        {r.sudah_naik ? (
                          <div>
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                              Sudah naik
                            </span>
                            <div className="mt-0.5 text-[10px] text-slate-500">{waktu(r.naik_at)}</div>
                          </div>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-500">Belum</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
        <Pagination meta={d.meta} onPage={setHalaman} />
      </div>
    </div>
  );
}

export default function MasterDataPage() {
  const [tab, setTab] = useState("vote");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Database size={22} className="text-[#2a7d4b]" />
            Master Data
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Data vote (gratis & berbayar), peserta transportasi, dan data keuangan lintas event.
          </p>
        </div>
      </div>

      <div className="flex max-w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1 sm:inline-flex">
        <button
          type="button"
          onClick={() => setTab("vote")}
          className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-bold transition ${
            tab === "vote" ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Vote size={15} /> Data Vote
        </button>
        <button
          type="button"
          onClick={() => setTab("transport")}
          className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-bold transition ${
            tab === "transport"
              ? "bg-emerald-600 text-white"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Bus size={15} /> Data Peserta Transportasi
        </button>
        <button
          type="button"
          onClick={() => setTab("keuangan")}
          className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-bold transition ${
            tab === "keuangan"
              ? "bg-emerald-600 text-white"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Wallet size={15} /> Data Keuangan
        </button>
      </div>

      {tab === "vote" && <TabVote />}
      {tab === "transport" && <TabTransport />}
      {tab === "keuangan" && <TabKeuangan />}
    </div>
  );
}
