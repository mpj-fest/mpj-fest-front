import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Download,
  Gift,
  Search,
  Trophy,
  Users,
  Vote,
  Wallet,
} from "lucide-react";

import LoadingState from "@/components/shared/LoadingState";
import { useVotingDetail } from "../hooks/useVotingDetail";
import { buildVotingDetailCsv, formatWaktu } from "../votingDetailCsv";

const TAB = [
  { kunci: "karya", label: "Karya" },
  { kunci: "pemilih", label: "Pemilih" },
  { kunci: "aktivitas", label: "Aktivitas" },
];

const rupiah = (nilai) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(
    Number(nilai || 0),
  );

function Kartu({ ikon: Ikon, label, nilai, keterangan, aksen = "text-emerald-700 bg-emerald-50" }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${aksen}`}>
        <Ikon size={16} />
      </span>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{nilai}</p>
      {keterangan ? <p className="mt-1 text-xs text-slate-500">{keterangan}</p> : null}
    </div>
  );
}

function Lencana({ children, warna = "bg-slate-100 text-slate-600" }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${warna}`}>
      {children}
    </span>
  );
}

export default function VotingDetailPage() {
  const { eventId } = useParams();
  const { data, isLoading, isError, error, refetch, isFetching } = useVotingDetail(eventId);

  const [tab, setTab] = useState("karya");
  const [cari, setCari] = useState("");

  const detail = data?.data;
  const ringkasan = detail?.ringkasan || {};
  const pembelian = detail?.pembelian || {};
  const voting = detail?.voting || {};
  const indikasi = Array.isArray(detail?.indikasi) ? detail.indikasi : [];

  const kueri = cari.trim().toLowerCase();

  const karya = useMemo(() => {
    const rows = Array.isArray(detail?.karya) ? detail.karya : [];
    if (!kueri) return rows;

    return rows.filter((k) =>
      [k.judul_karya, k.peserta, k.pesantren].filter(Boolean).some((teks) => String(teks).toLowerCase().includes(kueri)),
    );
  }, [detail, kueri]);

  const pemilih = useMemo(() => {
    const rows = Array.isArray(detail?.pemilih) ? detail.pemilih : [];
    if (!kueri) return rows;

    return rows.filter((p) =>
      [p.nama, p.email, p.ip_address].filter(Boolean).some((teks) => String(teks).toLowerCase().includes(kueri)) ||
      (p.karya || []).some((k) => String(k.judul_karya || "").toLowerCase().includes(kueri)),
    );
  }, [detail, kueri]);

  const aktivitas = useMemo(() => {
    const rows = Array.isArray(detail?.aktivitas) ? detail.aktivitas : [];
    if (!kueri) return rows;

    return rows.filter((a) =>
      [a.nama, a.email, a.judul_karya, a.ip_address].filter(Boolean).some((teks) => String(teks).toLowerCase().includes(kueri)),
    );
  }, [detail, kueri]);

  const unduhCsv = () => {
    if (!detail) return;
    const { filename, content } = buildVotingDetailCsv(detail, tab, detail.event?.nama || "event");
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = url;
    tautan.download = filename;
    document.body.appendChild(tautan);
    tautan.click();
    tautan.remove();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return <LoadingState label="Memuat detail voting…" />;
  }

  if (isError) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center">
        <AlertTriangle size={32} className="mx-auto text-rose-500" />
        <h1 className="mt-3 text-xl font-bold text-rose-900">Detail voting gagal dimuat</h1>
        <p className="mt-2 text-sm text-rose-800">
          {error?.response?.status === 403
            ? "Akun Anda tidak ditugaskan sebagai admin pada lomba ini."
            : error?.response?.status === 404
              ? "Voting untuk lomba ini belum disetel."
              : error?.response?.data?.message || "Periksa koneksi lalu coba lagi."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />
        <div className="relative">
          <Link
            to={`/admin-event/events/${eventId}/voting`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline"
          >
            <ArrowLeft size={16} /> Pengaturan voting
          </Link>

          <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <BarChart3 size={12} /> Pengecekan voting
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Detail Voting</h1>
          <p className="mt-2 text-slate-500">
            {detail?.event?.nama || "Lomba"} — rekap suara, pemilih, dan aktivitas terbaru untuk diperiksa panitia.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <Lencana warna={voting.is_published ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}>
              {voting.is_published ? "Dipublikasikan" : "Belum dipublikasikan"}
            </Lencana>
            <Lencana>Jatah gratis: {voting.batas_voting ?? "—"} suara/akun</Lencana>
            <Lencana>{voting.harga_vote ? `${rupiah(voting.harga_vote)} / suara` : "Tanpa suara berbayar"}</Lencana>
            <Lencana>
              Jendela: {formatWaktu(voting.waktu_buka)} – {formatWaktu(voting.waktu_tutup)}
            </Lencana>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Kartu ikon={Vote} label="Total suara" nilai={ringkasan.total_suara ?? 0} keterangan="Seluruh suara yang tercatat" />
        <Kartu
          ikon={Gift}
          label="Suara gratis"
          nilai={ringkasan.suara_gratis ?? 0}
          keterangan="Dari jatah gratis tiap akun"
          aksen="text-sky-700 bg-sky-50"
        />
        <Kartu
          ikon={Wallet}
          label="Suara berbayar"
          nilai={ringkasan.suara_berbayar ?? 0}
          keterangan={`${ringkasan.suara_terarah ?? 0} di antaranya terarah ke karya`}
          aksen="text-violet-700 bg-violet-50"
        />
        <Kartu
          ikon={Users}
          label="Pemilih"
          nilai={ringkasan.jumlah_pemilih ?? 0}
          keterangan={`${ringkasan.pemilih_google ?? 0} akun Google · ${ringkasan.pemilih_panel ?? 0} akun panel`}
          aksen="text-amber-700 bg-amber-50"
        />
        <Kartu
          ikon={Trophy}
          label="Karya bersuara"
          nilai={`${ringkasan.karya_bersuara ?? 0}/${ringkasan.jumlah_karya ?? 0}`}
          keterangan="Karya terverifikasi yang punya suara"
          aksen="text-rose-700 bg-rose-50"
        />
        <Kartu
          ikon={Wallet}
          label="Pembelian lunas"
          nilai={pembelian.lunas_transaksi ?? 0}
          keterangan={`${pembelian.lunas_suara ?? 0} suara · ${rupiah(pembelian.lunas_nilai)}${pembelian.pending_transaksi ? ` · ${pembelian.pending_transaksi} pending` : ""}`}
          aksen="text-teal-700 bg-teal-50"
        />
      </div>

      {indikasi.length > 0 && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-amber-900">
            <AlertTriangle size={18} /> Perlu diperiksa ({indikasi.length})
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-amber-900">
            {indikasi.map((item, index) => (
              <li key={`${item.jenis}-${index}`} className="rounded-xl bg-white/70 px-3 py-2">
                <span className="mr-2 rounded-full bg-amber-200 px-2 py-0.5 text-[11px] font-bold uppercase">
                  {item.jenis.replace(/_/g, " ")}
                </span>
                {item.pesan}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-amber-800">
            Ini indikasi awal, bukan kesimpulan. Periksa manual sebelum mengambil tindakan.
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {TAB.map((item) => {
              const jumlah = Array.isArray(detail?.[item.kunci]) ? detail[item.kunci].length : 0;
              const aktif = tab === item.kunci;

              return (
                <button
                  key={item.kunci}
                  type="button"
                  onClick={() => setTab(item.kunci)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    aktif ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {item.label}
                  <span className={`rounded-full px-1.5 text-xs ${aktif ? "bg-white/20" : "bg-white"}`}>{jumlah}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama, karya, email, IP…"
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-emerald-400 sm:w-64"
              />
            </label>
            <button
              type="button"
              onClick={unduhCsv}
              disabled={!detail}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
            >
              <Download size={15} /> Unduh CSV
            </button>
          </div>
        </div>

        {isFetching && !isLoading && <p className="px-6 pt-3 text-xs text-slate-400">Menyegarkan data…</p>}

        {tab === "karya" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3">#</th>
                  <th className="px-6 py-3">Karya</th>
                  <th className="px-6 py-3">Peserta</th>
                  <th className="px-6 py-3 text-right">Suara</th>
                  <th className="px-6 py-3 text-right">Pemilih</th>
                  <th className="px-6 py-3 text-right">Gratis</th>
                  <th className="px-6 py-3 text-right">Berbayar</th>
                </tr>
              </thead>
              <tbody>
                {karya.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-500">
                      Tidak ada karya yang cocok.
                    </td>
                  </tr>
                ) : (
                  karya.map((k) => (
                    <tr key={k.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-3 font-semibold text-slate-500">{k.rank}</td>
                      <td className="px-6 py-3 font-medium text-slate-900">{k.judul_karya}</td>
                      <td className="px-6 py-3 text-sm text-slate-600">
                        <span className="block">{k.peserta}</span>
                        {k.pesantren ? <span className="block text-xs text-slate-400">{k.pesantren}</span> : null}
                      </td>
                      <td className="px-6 py-3 text-right font-bold text-emerald-700">{k.votes_count}</td>
                      <td className="px-6 py-3 text-right text-slate-600">{k.pemilih}</td>
                      <td className="px-6 py-3 text-right text-slate-600">{k.suara_gratis}</td>
                      <td className="px-6 py-3 text-right text-slate-600">{k.suara_berbayar}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "pemilih" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3">Pemilih</th>
                  <th className="px-6 py-3">Jenis</th>
                  <th className="px-6 py-3 text-right">Suara</th>
                  <th className="px-6 py-3 text-right">Gratis</th>
                  <th className="px-6 py-3 text-right">Berbayar</th>
                  <th className="px-6 py-3">Karya dipilih</th>
                  <th className="px-6 py-3">Terakhir</th>
                </tr>
              </thead>
              <tbody>
                {pemilih.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-500">
                      Tidak ada pemilih yang cocok.
                    </td>
                  </tr>
                ) : (
                  pemilih.map((p) => (
                    <tr key={`${p.voter_type}-${p.user_id}`} className="border-t border-slate-100 align-top hover:bg-slate-50">
                      <td className="px-6 py-3">
                        <span className="block font-medium text-slate-900">{p.nama}</span>
                        <span className="block text-xs text-slate-500">{p.email || "email tidak tersedia"}</span>
                        {p.ip_address ? <span className="block text-[11px] text-slate-400">IP {p.ip_address}</span> : null}
                      </td>
                      <td className="px-6 py-3">
                        <Lencana warna={p.voter_type === "google" ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-800"}>
                          {p.voter_type === "google" ? "Google" : "Panel"}
                        </Lencana>
                      </td>
                      <td className="px-6 py-3 text-right font-bold text-emerald-700">{p.jumlah_suara}</td>
                      <td className="px-6 py-3 text-right text-slate-600">{p.gratis}</td>
                      <td className="px-6 py-3 text-right text-slate-600">{p.berbayar}</td>
                      <td className="px-6 py-3 text-sm text-slate-600">
                        <ul className="space-y-1">
                          {(p.karya || []).map((k) => (
                            <li key={k.id} className="flex items-start gap-2">
                              <span className="font-semibold text-slate-800">{k.qty}×</span>
                              <span className="min-w-0">
                                {k.judul_karya}
                                {k.terarah ? (
                                  <Lencana warna="bg-violet-100 text-violet-800"> terarah</Lencana>
                                ) : null}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-500">{formatWaktu(p.terakhir_vote)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "aktivitas" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3">Waktu</th>
                  <th className="px-6 py-3">Pemilih</th>
                  <th className="px-6 py-3">Karya</th>
                  <th className="px-6 py-3 text-right">Jumlah</th>
                  <th className="px-6 py-3">Sumber</th>
                  <th className="px-6 py-3">IP</th>
                </tr>
              </thead>
              <tbody>
                {aktivitas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                      {kueri ? "Tidak ada aktivitas yang cocok." : "Belum ada suara yang tercatat."}
                    </td>
                  </tr>
                ) : (
                  aktivitas.map((a, index) => (
                    <tr key={`${a.waktu || "lama"}-${index}`} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-3 text-xs text-slate-500">{formatWaktu(a.waktu)}</td>
                      <td className="px-6 py-3 text-sm">
                        <span className="block font-medium text-slate-900">{a.nama}</span>
                        <span className="block text-xs text-slate-500">{a.email || "—"}</span>
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-700">{a.judul_karya}</td>
                      <td className="px-6 py-3 text-right font-semibold text-slate-800">{a.qty}</td>
                      <td className="px-6 py-3">
                        <Lencana warna={a.terarah ? "bg-violet-100 text-violet-800" : "bg-slate-100 text-slate-600"}>
                          {a.terarah ? "Berbayar terarah" : "Bebas"}
                        </Lencana>
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-500">{a.ip_address || "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Waktu suara lama (sebelum pencatatan waktu diaktifkan) tampil sebagai “—”. Data aktivitas menampilkan maksimal
        200 suara terbaru.
      </p>
    </div>
  );
}
