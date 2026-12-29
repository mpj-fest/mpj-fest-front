import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bus,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  RotateCcw,
  Search,
  QrCode,
  ScanLine,
  Trophy,
  Undo2,
  XCircle,
} from "lucide-react";

import api from "@/lib/axios";
import StatusBadge from "@/features/payments/components/StatusBadge";
import { arahLabel, downloadPesertaNonLomba, genderPeserta, hangus, labelGender, labelKategori, lunas } from "@/utils/pesertaNonLombaExcel";

const selectClass = "mt-1 block h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900";
const statusOptions = {
  semua: "Semua status",
  pending: "Menunggu pembayaran",
  menunggu_verifikasi: "Menunggu verifikasi",
  lunas: "Lunas",
  hangus: "Hangus",
};

const identitas = (r) => (
  <div className="space-y-1">
    <p className="font-semibold text-slate-900">{r.peserta || "Peserta tanpa nama"}</p>
    <p className="text-xs text-slate-600">{r.lembaga || "Tanpa lembaga"}</p>
    {(r.niam || r.jenis_kelamin) && (
      <p className="text-xs text-slate-500">{[r.niam && `NIAM ${r.niam}`, r.jenis_kelamin && labelGender[genderPeserta(r)]].filter(Boolean).join(" · ")}</p>
    )}
    <div className="flex flex-wrap gap-1 pt-1">
      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{labelKategori[r.tarif_kategori] || "Umum"}</span>
      {r.perlu_tinjauan && <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">Tinjau bendahara</span>}
    </div>
  </div>
);

const pembayaran = (r) => (
  <div className="space-y-1">
    <p className="text-sm font-semibold tabular-nums text-slate-900">Rp {Number(r.tagihan || 0).toLocaleString("id-ID")}</p>
    <StatusBadge status={hangus(r) ? "expired" : r.status_pembayaran} />
    {r.gelombang && <p className="text-xs text-slate-500">{r.gelombang}</p>}
  </div>
);

/**
 * Peserta Non-Lomba (mis. Halaqah).
 *
 * Kategori mengikuti EVENT yang didaftarkan, bukan akun: peserta yang ikut
 * lomba sekaligus Halaqah tetap muncul di tab lomba dan di sini sesuai
 * pendaftarannya. Add-on transportasi ikut tampil supaya panitia mudah
 * memeriksa jemput/pulang dan jadwalnya, plus aksi verifikasi pembayaran.
 */
export default function PesertaNonLombaPage() {
  const { pathname } = useLocation();
  // Halaman ini dipakai Super Admin dan Admin Event; tab lomba mengikuti prefix.
  const basis = pathname.startsWith("/admin-event") ? "/admin-event" : "/super-admin";

  const [eventId, setEventId] = useState("");
  const [cari, setCari] = useState("");
  const [filterKategori, setFilterKategori] = useState("semua");
  const [filterGender, setFilterGender] = useState("semua");
  const [filterAddon, setFilterAddon] = useState("semua");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [mengunduh, setMengunduh] = useState(false);
  const queryClient = useQueryClient();

  const { data: eventData, isLoading: loadingEvents, isError: errorEvents, refetch: refetchEvents } = useQuery({
    queryKey: ["events-nonlomba"],
    // `/events?semua=1` hanya untuk super_admin; Admin Event ditolak 403
    // (tercatat 7× di log). `/panel/events` terbuka untuk keduanya dan sudah
    // dibatasi ke event yang ditugaskan bagi Admin Event.
    queryFn: async () => (await api.get("/panel/events")).data,
  });

  const events = useMemo(
    () => (eventData?.data || []).filter((e) => e.jenis === "non_lomba"),
    [eventData]
  );

  const terpilih = eventId || (events[0] ? String(events[0].id) : "");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["peserta-nonlomba", terpilih],
    queryFn: async () => {
      const res = await api.get(`/reports/events/${terpilih}/participants`);
      return res.data;
    },
    enabled: Boolean(terpilih),
  });

  const segarkan = () => {
    queryClient.invalidateQueries({ queryKey: ["peserta-nonlomba"] });
    queryClient.invalidateQueries({ queryKey: ["payments"] });
  };

  const verifikasi = useMutation({
    mutationFn: async ({ id, action }) => {
      const { data } = await api.post(`/registrations/${id}/verify-payment`, {
        action,
      });
      return data;
    },
    onSuccess: (res) => {
      toast.success(res?.message || "Pembayaran diperbarui.");
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal memverifikasi."),
  });

  const batalVerifikasi = useMutation({
    mutationFn: async (id) => {
      const { data } = await api.post(
        `/registrations/${id}/batalkan-verifikasi`
      );
      return data;
    },
    onSuccess: (res) => {
      toast.success(res?.message || "Verifikasi dibatalkan.");
      segarkan();
    },
    onError: (err) =>
      toast.error(
        err?.response?.data?.message || "Gagal membatalkan verifikasi."
      ),
  });

  const aktifkan = useMutation({
    mutationFn: async (orderId) => {
      const { data } = await api.post(`/payments/invoice/${orderId}/aktifkan`);
      return data;
    },
    onSuccess: (res) => {
      toast.success(res?.message || "Tagihan diaktifkan.");
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal mengaktifkan tagihan."),
  });

  // Pilihan filter add-on diambil dari data yang benar-benar ada.
  const opsiAddon = useMemo(() => {
    const nama = new Set();

    (data?.data || []).forEach((r) =>
      (r.addons || []).forEach((a) => a.nama && nama.add(a.nama))
    );

    return [...nama].sort();
  }, [data]);

  const { data: panitiaData } = useQuery({
    queryKey: ["panitia-registrations", terpilih],
    queryFn: async () =>
      (await api.get(`/panel/events/${terpilih}/panitia-registrations`)).data,
    enabled: Boolean(terpilih),
  });

  const panitiaEvent = panitiaData?.data || [];
  const panitiaBelum = panitiaEvent.filter((p) => !p.terdaftar);

  const baris = useMemo(() => {
    const rows = data?.data || [];
    const kata = cari.trim().toLowerCase();

    return rows.filter((r) => {
      if (kata) {
        const cocok = [r.peserta, r.lembaga, r.niam, r.order_id, r.email]
          .filter(Boolean)
          .some((nilai) => String(nilai).toLowerCase().includes(kata));

        if (!cocok) return false;
      }

      if (filterKategori !== "semua" && (r.tarif_kategori || "umum") !== filterKategori) {
        return false;
      }

      if (filterGender !== "semua" && genderPeserta(r) !== filterGender) return false;

      if (filterStatus !== "semua") {
        if (filterStatus === "lunas" && !lunas(r)) return false;
        if (filterStatus === "hangus" && !hangus(r)) return false;
        if (
          !["lunas", "hangus"].includes(filterStatus) &&
          r.status_pembayaran !== filterStatus
        ) {
          return false;
        }
      }

      if (filterAddon !== "semua") {
        const daftar = (r.addons || []).map((a) => a.nama);
        const adaTransport = (r.transport || []).length > 0;

        if (filterAddon === "transport" && !adaTransport) return false;
        if (filterAddon === "tanpa" && daftar.length > 0) return false;
        if (!["transport", "tanpa"].includes(filterAddon) && !daftar.includes(filterAddon)) {
          return false;
        }
      }

      return true;
    });
  }, [data, cari, filterKategori, filterGender, filterAddon, filterStatus]);

  const jumlahPanitia = baris.filter((r) => r.tarif_kategori === "panitia").length;
  const perluTinjauan = baris.filter((r) => r.perlu_tinjauan).length;
  const jumlahTransport = baris.filter((r) => (r.transport || []).length > 0).length;
  const jumlahPendaftar = data?.data?.length || 0;
  const adaFilter = Boolean(cari.trim()) || [filterKategori, filterGender, filterAddon, filterStatus].some((value) => value !== "semua");
  const resetFilter = () => {
    setCari("");
    setFilterKategori("semua");
    setFilterGender("semua");
    setFilterAddon("semua");
    setFilterStatus("semua");
  };

  /** Ringkasan add-on + tiket transport satu baris. */
  const selAddon = (r) => (
    <div className="space-y-2">
      {(r.addons || []).length === 0 ? (
        <p className="text-xs text-slate-500">Tanpa add-on</p>
      ) : (
        <p className="text-xs text-slate-700">
          {(r.addons || []).map((a) => a.nama).join(" · ")}
        </p>
      )}

      {(r.transport || []).map((t, index) => (
        <p
          key={`${t.kode}-${index}`}
          className="rounded-lg bg-slate-50 px-2.5 py-2 text-xs text-slate-600"
        >
          <span className="mb-1 flex flex-wrap items-center gap-1.5 font-semibold text-slate-800">
            <Bus size={13} className="text-emerald-700" aria-hidden="true" /> {arahLabel(t.arah)}
          </span>
          <span className="block">
            {[t.tanggal, t.jam && `${t.jam} WIB`, t.tujuan || t.titik_tujuan || t.titik_jemput, t.gelombang].filter(Boolean).join(" · ") || "Jadwal belum tersedia"}
          </span>
          {t.sudah_naik && (
            <span className="mt-1 inline-block rounded-full bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
              Sudah Naik
            </span>
          )}
        </p>
      ))}
    </div>
  );

  /** Tombol aksi sesuai status pembayaran. */
  const selAksi = (r) => (
    <div className="flex flex-wrap items-center gap-1.5">
      {r.proof_url && (
        <a
          href={r.proof_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ImageIcon size={12} /> Bukti
        </a>
      )}

      {r.status_pembayaran === "menunggu_verifikasi" && (
        <>
          <button
            type="button"
            onClick={() =>
              verifikasi.mutate({ id: r.registration_id, action: "accept" })
            }
            disabled={verifikasi.isPending}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            <CheckCircle2 size={12} /> Setujui
          </button>
          <button
            type="button"
            onClick={() =>
              verifikasi.mutate({ id: r.registration_id, action: "reject" })
            }
            disabled={verifikasi.isPending}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 px-2 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
          >
            <XCircle size={12} /> Tolak
          </button>
        </>
      )}

      {lunas(r) && (
        <button
          type="button"
          onClick={() => batalVerifikasi.mutate(r.registration_id)}
          disabled={batalVerifikasi.isPending}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-200 px-2 text-[11px] font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-60"
        >
          <Undo2 size={12} /> Batalkan verifikasi
        </button>
      )}

      {/* Evaluasi 2026: peserta transfer tapi tidak unggah bukti, lalu
          tagihannya hangus dan namanya tidak tampil sebagai peserta. Panitia
          yang sudah mengecek mutasi rekening bisa langsung menandai lunas. */}
      {(hangus(r) || r.status_pembayaran === "pending") && (
        <button
          type="button"
          onClick={() => {
            if (
              window.confirm(
                `Tandai tagihan ${r.order_id} (${r.peserta || "peserta"}) sebagai lunas?\n\nLakukan hanya bila transfernya sudah Anda temukan di mutasi rekening panitia.`,
              )
            ) {
              verifikasi.mutate({ id: r.registration_id, action: "accept" });
            }
          }}
          disabled={verifikasi.isPending}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-300 px-2 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60"
        >
          <CheckCircle2 size={12} /> Sudah transfer, tandai lunas
        </button>
      )}

      {hangus(r) && (
        <button
          type="button"
          onClick={() => aktifkan.mutate(r.order_id)}
          disabled={aktifkan.isPending}
          className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-600 px-2 text-[11px] font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          <RotateCcw size={12} /> Aktifkan
        </button>
      )}

      <Link
        to={`${basis}/tickets/${r.registration_id}`}
        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
      >
        <QrCode size={12} /> Tiket
      </Link>

      <Link
        to={`${basis}/payments/${r.order_id}`}
        className="inline-flex h-8 items-center rounded-lg border border-slate-200 px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
      >
        Tagihan
      </Link>
    </div>
  );

  const opsiLayanan = {
    semua: "Semua add-on",
    transport: "Ambil transportasi",
    tanpa: "Tanpa add-on",
  };
  const unduhExcel = async () => {
    if (mengunduh || isError || !baris.length) return;
    setMengunduh(true);
    try {
      await downloadPesertaNonLomba({
        eventId: terpilih,
        eventName: data?.event?.nama || events.find((e) => String(e.id) === terpilih)?.nama || `Kegiatan ${terpilih}`,
        participants: baris,
        filters: [
          cari.trim() && `Pencarian: ${cari.trim()}`,
          filterKategori !== "semua" && `Kategori: ${labelKategori[filterKategori]}`,
          filterGender !== "semua" && `Jenis kelamin: ${labelGender[filterGender]}`,
          filterAddon !== "semua" && `Add-on: ${opsiLayanan[filterAddon] || filterAddon}`,
          filterStatus !== "semua" && `Status: ${statusOptions[filterStatus]}`,
        ].filter(Boolean),
      });
    } catch {
      toast.error("Gagal mengunduh Excel. Silakan coba lagi.");
    } finally {
      setMengunduh(false);
    }
  };

  return (
    <div className="@container min-w-0 space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Peserta Non-Lomba</h1>
          <p className="mt-1 text-sm text-slate-600">Kelola pendaftaran, pembayaran, dan transportasi peserta.</p>
        </div>
        <Link to={`${basis}/contests`} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <Trophy size={15} aria-hidden="true" /> Peserta Lomba
        </Link>
      </header>

      <section aria-label="Kegiatan dan filter" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="grid gap-4 @xl:grid-cols-2">
          <label className="min-w-0 text-xs font-semibold text-slate-700">
            Kegiatan
            <select value={terpilih} disabled={!events.length} className={selectClass}
              onChange={(e) => { setEventId(e.target.value); setFilterAddon("semua"); }}>
              {!events.length && <option value="">{loadingEvents ? "Memuat kegiatan…" : "Tidak ada kegiatan"}</option>}
              {events.map((e) => <option key={e.id} value={e.id}>{e.nama}</option>)}
            </select>
          </label>
          <label className="min-w-0 text-xs font-semibold text-slate-700">
            Cari peserta
            <div className="relative mt-1">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="search" value={cari} onChange={(e) => setCari(e.target.value)}
                placeholder="Nama, lembaga, NIAM, atau tagihan"
                className="h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm font-normal text-slate-900" />
            </div>
          </label>
        </div>
        <div className="mt-4 grid gap-4 @xl:grid-cols-2 @3xl:grid-cols-4">
          <label className="min-w-0 text-xs font-semibold text-slate-700">
            Jenis kelamin
            <select value={filterGender} onChange={(e) => setFilterGender(e.target.value)} className={selectClass}>
              <option value="semua">Putra dan putri</option>
              {Object.entries(labelGender).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="min-w-0 text-xs font-semibold text-slate-700">
            Kategori tarif
            <select value={filterKategori} onChange={(e) => setFilterKategori(e.target.value)} className={selectClass}>
              <option value="semua">Semua kategori</option>
              {Object.entries(labelKategori).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="min-w-0 text-xs font-semibold text-slate-700">
            Add-on
            <select value={filterAddon} onChange={(e) => setFilterAddon(e.target.value)} className={selectClass}>
              {Object.entries(opsiLayanan).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              {opsiAddon.map((nama) => <option key={nama} value={nama}>{nama}</option>)}
            </select>
          </label>
          <label className="min-w-0 text-xs font-semibold text-slate-700">
            Status pembayaran
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={selectClass}>
              {Object.entries(statusOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
        <nav aria-label="Operasional kegiatan" className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 text-xs font-semibold">
          <Link to="/admin-event/scan" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-50 px-3 text-emerald-800 hover:bg-emerald-100">
            <ScanLine size={14} aria-hidden="true" /> Scan tiket / transport
          </Link>
          <Link to={`${basis}/attendance`} className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 px-3 text-slate-700 hover:bg-slate-50">
            Daftar hadir & crosscheck
          </Link>
          {terpilih && basis === "/super-admin" && (
            <Link to={`${basis}/events/${terpilih}/edit`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-slate-700 hover:bg-slate-50">
              <Bus size={14} aria-hidden="true" /> Manifest & cetak jemput
            </Link>
          )}
        </nav>
      </section>

      {panitiaEvent.length > 0 && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-emerald-900">
              Panitia ditugaskan: {panitiaEvent.length} orang ·{" "}
              {panitiaEvent.length - panitiaBelum.length} sudah daftar
            </p>

            {panitiaBelum.length > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-800">
                {panitiaBelum.length} belum mendaftar Halaqah
              </span>
            )}
          </div>

          {panitiaBelum.length > 0 && (
            <p className="mt-2 text-xs text-emerald-800">
              Belum daftar:{" "}
              {panitiaBelum
                .map((p) => `${p.nama}${p.divisi ? ` (${p.divisi})` : ""}`)
                .join(", ")}
              . Minta mereka masuk lewat akun MPJ Fest masing-masing → Daftar
              Event → Halaqah, agar tarif panitia dipakai.
            </p>
          )}
        </div>
      )}

      <section aria-labelledby="daftar-peserta" className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 p-4 sm:p-5">
          <div className="min-w-0">
            <h2 id="daftar-peserta" className="text-lg font-bold text-slate-900">Daftar peserta</h2>
            {!loadingEvents && !isLoading && !isError && !errorEvents && terpilih && (
              <p className="mt-1 text-sm text-slate-600" aria-live="polite">
                {adaFilter ? `${baris.length} dari ${jumlahPendaftar} pendaftar` : `${jumlahPendaftar} pendaftar`}
                {` · ${jumlahPanitia} tarif panitia · ${jumlahTransport} dengan tiket transportasi`}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {adaFilter && <button type="button" onClick={resetFilter} className="min-h-10 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">Reset filter</button>}
            <button type="button" onClick={unduhExcel} disabled={mengunduh || isError || errorEvents || !baris.length}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
              <Download size={16} aria-hidden="true" /> {mengunduh ? "Menyiapkan Excel…" : "Unduh Excel (.xlsx)"}
            </button>
          </div>
        </div>
        {perluTinjauan > 0 && (
          <p className="flex items-start gap-2 border-b border-amber-100 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 sm:px-5">
            <AlertTriangle size={15} className="shrink-0" aria-hidden="true" /> {perluTinjauan} panitia membayar dengan tarif umum dan perlu ditinjau bendahara.
          </p>
        )}
        {loadingEvents || isLoading ? (
          <p role="status" className="p-6 text-sm text-slate-600">{loadingEvents ? "Memuat kegiatan…" : "Memuat data peserta…"}</p>
        ) : errorEvents || isError ? (
          <div role="alert" className="p-6 text-sm text-slate-700">
            <p>{errorEvents ? "Daftar kegiatan gagal dimuat." : "Daftar peserta gagal dimuat."}</p>
            <button type="button" onClick={() => errorEvents ? refetchEvents() : refetch()} className="mt-2 font-semibold text-emerald-800 underline">Coba lagi</button>
          </div>
        ) : !baris.length ? (
          <p className="p-6 text-sm text-slate-600">
            {!terpilih ? "Belum ada kegiatan non-lomba." : jumlahPendaftar ? "Tidak ada peserta yang cocok dengan pencarian atau filter." : "Belum ada pendaftar untuk kegiatan ini."}
          </p>
        ) : (
          <>
            <table className="hidden w-full table-fixed text-sm @3xl:table" aria-labelledby="daftar-peserta">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-700">
                <tr>
                  <th scope="col" className="w-[29%] px-4 py-3">Peserta & lembaga</th>
                  <th scope="col" className="w-[24%] px-4 py-3">Add-on & transportasi</th>
                  <th scope="col" className="w-[23%] px-4 py-3">Pembayaran</th>
                  <th scope="col" className="w-[24%] px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {baris.map((r) => (
                  <tr key={r.registration_id} className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-4 [overflow-wrap:anywhere]">{identitas(r)}</td>
                    <td className="px-4 py-4 [overflow-wrap:anywhere]">{selAddon(r)}</td>
                    <td className="px-4 py-4 [overflow-wrap:anywhere]">{pembayaran(r)}</td>
                    <td className="px-4 py-4">{selAksi(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="grid gap-3 bg-slate-50 p-3 @xl:grid-cols-2 @3xl:hidden sm:p-4">
              {baris.map((r) => (
                <article key={r.registration_id} className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-4 [overflow-wrap:anywhere]">
                  {identitas(r)}
                  <div className="grid gap-3 border-y border-slate-100 py-3">
                    {pembayaran(r)}
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-700">Add-on & transportasi</p>
                      {selAddon(r)}
                    </div>
                  </div>
                  {selAksi(r)}
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
