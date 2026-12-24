import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Landmark,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Wallet,
} from "lucide-react";

import { masterDataApi } from "../api/masterDataApi";
import LoadingState from "@/components/shared/LoadingState";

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
  diajukan: "Diajukan",
  diverifikasi: "Diverifikasi",
  dicairkan: "Dicairkan",
  ditolak: "Ditolak",
};

const WARNA_STATUS = {
  settlement: "bg-emerald-50 text-emerald-700",
  success: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  menunggu_verifikasi: "bg-sky-50 text-sky-700",
  rejected: "bg-rose-50 text-rose-700",
  expired: "bg-slate-100 text-slate-600",
  failed: "bg-rose-50 text-rose-700",
  diajukan: "bg-amber-50 text-amber-700",
  diverifikasi: "bg-sky-50 text-sky-700",
  dicairkan: "bg-emerald-50 text-emerald-700",
  ditolak: "bg-rose-50 text-rose-700",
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

const KOLOM =
  "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

export default function TabKeuangan() {
  const queryClient = useQueryClient();
  const [sub, setSub] = useState("pendaftaran");

  // Pendaftaran
  const [eventId, setEventId] = useState("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [cari, setCari] = useState("");
  const [halaman, setHalaman] = useState(1);

  // Openings
  const [openingForm, setOpeningForm] = useState({
    tanggal: new Date().toISOString().slice(0, 10),
    saldo_awal: "",
    catatan: "",
  });

  // Vote
  const [eventVote, setEventVote] = useState("");
  const [statusVote, setStatusVote] = useState("");
  const [qVote, setQVote] = useState("");
  const [cariVote, setCariVote] = useState("");
  const [halamanVote, setHalamanVote] = useState(1);

  // Refund
  const [eventRef, setEventRef] = useState("");
  const [statusRef, setStatusRef] = useState("");
  const [jenisRef, setJenisRef] = useState("");
  const [qRef, setQRef] = useState("");
  const [cariRef, setCariRef] = useState("");
  const [halamanRef, setHalamanRef] = useState(1);

  const financeQuery = useQuery({
    queryKey: ["md-finance", eventId, status, cari, halaman],
    queryFn: () =>
      masterDataApi.finance({
        event_id: eventId,
        status,
        q: cari,
        page: halaman,
        per_page: 25,
      }),
  });

  const openingQuery = useQuery({
    queryKey: ["md-finance-openings"],
    queryFn: () => masterDataApi.financeOpenings(),
  });

  const voteQuery = useQuery({
    queryKey: ["md-finance-vote", eventVote, statusVote, cariVote, halamanVote],
    queryFn: () =>
      masterDataApi.votePurchases({
        event_id: eventVote,
        status: statusVote,
        q: cariVote,
        page: halamanVote,
        per_page: 25,
      }),
    enabled: sub === "vote",
  });

  const refundQuery = useQuery({
    queryKey: ["md-finance-refund", eventRef, statusRef, jenisRef, cariRef, halamanRef],
    queryFn: () =>
      masterDataApi.financeRefunds({
        event_id: eventRef,
        status: statusRef,
        jenis: jenisRef,
        q: cariRef,
        page: halamanRef,
        per_page: 25,
      }),
    enabled: sub === "refund",
  });

  const simpanOpening = useMutation({
    mutationFn: () =>
      masterDataApi.simpanOpening({
        tanggal: openingForm.tanggal,
        saldo_awal: Number(openingForm.saldo_awal || 0),
        catatan: openingForm.catatan.trim() || null,
      }),
    onSuccess: (res) => {
      toast.success(res?.message || "Buka kas disimpan.");
      setOpeningForm((s) => ({ ...s, saldo_awal: "", catatan: "" }));
      queryClient.invalidateQueries({ queryKey: ["md-finance-openings"] });
      queryClient.invalidateQueries({ queryKey: ["md-finance"] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal menyimpan buka kas."),
  });

  const hapusOpening = useMutation({
    mutationFn: (id) => masterDataApi.hapusOpening(id),
    onSuccess: () => {
      toast.success("Catatan buka kas dihapus.");
      queryClient.invalidateQueries({ queryKey: ["md-finance-openings"] });
      queryClient.invalidateQueries({ queryKey: ["md-finance"] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal menghapus buka kas."),
  });

  const d = financeQuery.data?.data || {};
  const ringkasan = d.ringkasan || {};
  const kas = ringkasan.kas || {};
  const pend = ringkasan.pendaftaran || {};
  const voteR = ringkasan.vote || {};
  const refundR = ringkasan.refund || {};
  const events = d.events || [];
  const rows = d.rows || [];

  const openings = openingQuery.data?.data?.rows || [];
  const totalOpening = openingQuery.data?.data?.total ?? 0;

  const voteD = voteQuery.data?.data || {};
  const voteRows = voteD.rows || [];

  const refundD = refundQuery.data?.data || {};
  const refundRows = refundD.rows || [];

  const kirimCari = (e) => {
    e.preventDefault();
    setHalaman(1);
    setCari(q.trim());
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kartu
          ikon={Landmark}
          label="Saldo Kas"
          nilai={rupiah(kas.saldo)}
          keterangan="Saldo awal + masuk - keluar"
          aksen="bg-emerald-50 text-emerald-700"
        />
        <Kartu
          ikon={Wallet}
          label="Kas Masuk"
          nilai={rupiah(kas.kas_masuk)}
          keterangan="Pendaftaran lunas + vote lunas"
          aksen="bg-sky-50 text-sky-700"
        />
        <Kartu
          ikon={Wallet}
          label="Kas Keluar"
          nilai={rupiah(kas.kas_keluar)}
          keterangan="Refund/cashback dicairkan"
          aksen="bg-amber-50 text-amber-700"
        />
        <Kartu
          ikon={Landmark}
          label="Saldo Awal (Buka Kas)"
          nilai={rupiah(kas.saldo_awal)}
          keterangan={`${openings.length} catatan buka kas`}
          aksen="bg-violet-50 text-violet-700"
        />
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5">
        {[
          { id: "pendaftaran", label: "Pendaftaran" },
          { id: "vote", label: "Vote Berbayar" },
          { id: "refund", label: "Klaim Dana" },
          { id: "buka-kas", label: "Buka Kas" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSub(t.id)}
            className={`min-h-10 rounded-xl px-3.5 text-xs font-bold transition ${
              sub === t.id
                ? "bg-emerald-600 text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {sub === "pendaftaran" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Data Pendaftaran & Pembayaran
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Lunas: {pend.lunas_transaksi ?? 0} transaksi ({rupiah(pend.lunas_nilai)}) · Pending:{" "}
                {pend.pending_transaksi ?? 0} ({rupiah(pend.pending_nilai)}) · Menunggu verifikasi:{" "}
                {pend.verifikasi_transaksi ?? 0} ({rupiah(pend.verifikasi_nilai)}) · Add-on:{" "}
                {rupiah(pend.addons_nilai)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => financeQuery.refetch()}
              disabled={financeQuery.isFetching}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw size={13} className={financeQuery.isFetching ? "animate-spin" : ""} /> Muat ulang
            </button>
          </div>

          <form onSubmit={kirimCari} className="mt-4 grid gap-3 md:grid-cols-4">
            <select aria-label="Pilih event"
              value={eventId}
              onChange={(e) => {
                setEventId(e.target.value);
                setHalaman(1);
              }}
              className={KOLOM}
            >
              <option value="">Semua event</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.nama}
                </option>
              ))}
            </select>
            <select aria-label="Saring menurut status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setHalaman(1);
              }}
              className={KOLOM}
            >
              <option value="">Semua status</option>
              <option value="settlement">Lunas</option>
              <option value="pending">Belum dibayar</option>
              <option value="menunggu_verifikasi">Menunggu verifikasi</option>
              <option value="expired">Kedaluwarsa</option>
            </select>
            <div className="relative md:col-span-2">
              <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input aria-label="Cari order ID, nama, NIAM, email"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari order ID, nama, NIAM, email…"
                className={KOLOM}
              />
            </div>
          </form>

          <div className="mt-4 overflow-x-auto">
            {financeQuery.isLoading ? (
              <LoadingState bentuk="daftar" compact label="Memuat data keuangan…" />
            ) : (
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <th className="py-2.5 pr-4">Invoice</th>
                    <th className="py-2.5 pr-4">Peserta</th>
                    <th className="py-2.5 pr-4">Event</th>
                    <th className="py-2.5 pr-4 text-right">Total</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Dibayar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                        Tidak ada data pendaftaran yang cocok.
                      </td>
                    </tr>
                  ) : (
                    rows.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 pr-4">
                          <div className="font-mono text-[11px] text-slate-700">{r.order_id || "-"}</div>
                          <div className="text-[10px] text-slate-500">{waktu(r.dibuat)}</div>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-slate-900">{r.peserta_nama || "-"}</div>
                          <div className="text-[11px] text-slate-500">
                            {r.peserta_email || r.institusi || "-"}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-slate-700">{r.event || "-"}</td>
                        <td className="py-3 pr-4 text-right">
                          <div className="font-bold text-slate-900">{rupiah(r.total_amount)}</div>
                          <div className="text-[10px] text-slate-500">
                            {r.addons_total ? `add-on ${rupiah(r.addons_total)} · ` : ""}
                            {r.discount_amount ? `potongan ${rupiah(r.discount_amount)}` : r.price_tier_nama || ""}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <Lencana status={r.status_pembayaran} />
                        </td>
                        <td className="py-3 text-right text-xs text-slate-500">
                          {r.paid_at ? waktu(r.paid_at) : "-"}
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
      )}

      {sub === "vote" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Vote Berbayar</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Lunas: {voteR.lunas_transaksi ?? 0} transaksi · {voteR.lunas_suara ?? 0} suara ·{" "}
                {rupiah(voteR.lunas_nilai)}. Menunggu: {voteR.pending_transaksi ?? 0} transaksi ·{" "}
                {rupiah(voteR.pending_nilai)}.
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

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setHalamanVote(1);
              setCariVote(qVote.trim());
            }}
            className="mt-4 grid gap-3 md:grid-cols-4"
          >
            <select aria-label="Saring menurut event"
              value={eventVote}
              onChange={(e) => {
                setEventVote(e.target.value);
                setHalamanVote(1);
              }}
              className={KOLOM}
            >
              <option value="">Semua event</option>
              {(voteD.events || events).map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.nama}
                </option>
              ))}
            </select>
            <select aria-label="Saring menurut status"
              value={statusVote}
              onChange={(e) => {
                setStatusVote(e.target.value);
                setHalamanVote(1);
              }}
              className={KOLOM}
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
              <input aria-label="Cari nama, email, order ref"
                value={qVote}
                onChange={(e) => setQVote(e.target.value)}
                placeholder="Cari nama, email, order ref…"
                className={KOLOM}
              />
            </div>
          </form>

          <div className="mt-4 overflow-x-auto">
            {voteQuery.isLoading ? (
              <LoadingState bentuk="daftar" compact label="Memuat vote berbayar…" />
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
                  {voteRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-sm text-slate-500">
                        Belum ada transaksi vote berbayar.
                      </td>
                    </tr>
                  ) : (
                    voteRows.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-slate-900">{r.voter_nama || "-"}</div>
                          <div className="text-[11px] text-slate-500">
                            {r.voter_email || r.order_ref || "-"}
                          </div>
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
          <Pagination meta={voteD.meta} onPage={setHalamanVote} />
        </div>
      )}

      {sub === "refund" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Klaim Dana (Refund & Cashback)</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Diajukan: {refundR.diajukan?.jumlah ?? 0} ({rupiah(refundR.diajukan?.nominal)}) · Diverifikasi:{" "}
                {refundR.diverifikasi?.jumlah ?? 0} ({rupiah(refundR.diverifikasi?.nominal)}) · Dicairkan:{" "}
                {refundR.dicairkan?.jumlah ?? 0} ({rupiah(refundR.dicairkan?.nominal)}) · Ditolak:{" "}
                {refundR.ditolak?.jumlah ?? 0} ({rupiah(refundR.ditolak?.nominal)})
              </p>
            </div>
            <button
              type="button"
              onClick={() => refundQuery.refetch()}
              disabled={refundQuery.isFetching}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw size={13} className={refundQuery.isFetching ? "animate-spin" : ""} /> Muat ulang
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setHalamanRef(1);
              setCariRef(qRef.trim());
            }}
            className="mt-4 grid gap-3 md:grid-cols-5"
          >
            <select aria-label="Saring menurut event"
              value={eventRef}
              onChange={(e) => {
                setEventRef(e.target.value);
                setHalamanRef(1);
              }}
              className={KOLOM}
            >
              <option value="">Semua event</option>
              {(refundD.events || events).map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.nama}
                </option>
              ))}
            </select>
            <select aria-label="Saring menurut jenis"
              value={jenisRef}
              onChange={(e) => {
                setJenisRef(e.target.value);
                setHalamanRef(1);
              }}
              className={KOLOM}
            >
              <option value="">Semua jenis</option>
              <option value="refund">Refund</option>
              <option value="cashback">Cashback</option>
            </select>
            <select aria-label="Saring menurut status"
              value={statusRef}
              onChange={(e) => {
                setStatusRef(e.target.value);
                setHalamanRef(1);
              }}
              className={KOLOM}
            >
              <option value="">Semua status</option>
              <option value="diajukan">Diajukan</option>
              <option value="diverifikasi">Diverifikasi</option>
              <option value="dicairkan">Dicairkan</option>
              <option value="ditolak">Ditolak</option>
            </select>
            <div className="relative md:col-span-2">
              <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input aria-label="Cari nama, email, order ID, alasan"
                value={qRef}
                onChange={(e) => setQRef(e.target.value)}
                placeholder="Cari nama, email, order ID, alasan…"
                className={KOLOM}
              />
            </div>
          </form>

          <div className="mt-4 overflow-x-auto">
            {refundQuery.isLoading ? (
              <LoadingState bentuk="daftar" compact label="Memuat klaim dana…" />
            ) : (
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <th className="py-2.5 pr-4">Peserta</th>
                    <th className="py-2.5 pr-4">Event</th>
                    <th className="py-2.5 pr-4">Jenis</th>
                    <th className="py-2.5 pr-4 text-right">Nominal</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Diajukan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {refundRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                        Belum ada klaim dana yang cocok.
                      </td>
                    </tr>
                  ) : (
                    refundRows.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-slate-900">{r.peserta_nama || "-"}</div>
                          <div className="text-[11px] text-slate-500">
                            {r.peserta_email || r.order_id || "-"}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-slate-700">{r.event || "-"}</td>
                        <td className="py-3 pr-4 text-slate-600">{r.jenis_label}</td>
                        <td className="py-3 pr-4 text-right font-bold text-slate-900">{rupiah(r.amount)}</td>
                        <td className="py-3 pr-4">
                          <Lencana status={r.status} />
                        </td>
                        <td className="py-3 text-right text-xs text-slate-500">{waktu(r.diajukan)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
          <Pagination meta={refundD.meta} onPage={setHalamanRef} />
        </div>
      )}

      {sub === "buka-kas" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h2 className="text-base font-extrabold text-slate-900">Catat Buka Kas (Saldo Awal)</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Total saldo awal tercatat: <strong>{rupiah(totalOpening)}</strong>. Saldo ini menjadi dasar
              perhitungan Saldo Kas di MPJ Fest.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              <label className="text-xs font-semibold text-slate-600">
                Tanggal
                <input
                  type="date"
                  value={openingForm.tanggal}
                  onChange={(e) => setOpeningForm((s) => ({ ...s, tanggal: e.target.value }))}
                  className={`mt-1 ${KOLOM}`}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Saldo awal (Rp)
                <input
                  type="number"
                  min="0"
                  value={openingForm.saldo_awal}
                  onChange={(e) => setOpeningForm((s) => ({ ...s, saldo_awal: e.target.value }))}
                  placeholder="0"
                  className={`mt-1 ${KOLOM}`}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600 md:col-span-2">
                Catatan
                <input
                  value={openingForm.catatan}
                  onChange={(e) => setOpeningForm((s) => ({ ...s, catatan: e.target.value }))}
                  placeholder="mis. Kas awal MPJ Fest 2026"
                  className={`mt-1 ${KOLOM}`}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => simpanOpening.mutate()}
              disabled={
                simpanOpening.isPending ||
                !openingForm.tanggal ||
                openingForm.saldo_awal === ""
              }
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-black text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Plus size={15} /> {simpanOpening.isPending ? "Menyimpan…" : "Simpan Buka Kas"}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900">Daftar Buka Kas</h2>
              <button
                type="button"
                onClick={() => openingQuery.refetch()}
                disabled={openingQuery.isFetching}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw size={13} className={openingQuery.isFetching ? "animate-spin" : ""} /> Muat ulang
              </button>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <th className="py-2.5 pr-4">Tanggal</th>
                    <th className="py-2.5 pr-4 text-right">Saldo Awal</th>
                    <th className="py-2.5 pr-4">Catatan</th>
                    <th className="py-2.5 pr-4">Dibuat</th>
                    <th className="py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {openings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                        Belum ada catatan buka kas.
                      </td>
                    </tr>
                  ) : (
                    openings.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-4 font-semibold text-slate-800">
                          {tanggalIndo(o.tanggal)}
                        </td>
                        <td className="py-3 pr-4 text-right font-bold text-slate-900">
                          {rupiah(o.saldo_awal)}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">{o.catatan || "-"}</td>
                        <td className="py-3 pr-4 text-xs text-slate-500">
                          {o.dibuat_oleh || "-"} · {waktu(o.dibuat)}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => hapusOpening.mutate(o.id)}
                            disabled={hapusOpening.isPending}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-rose-200 px-2.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                          >
                            <Trash2 size={12} /> Hapus
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
