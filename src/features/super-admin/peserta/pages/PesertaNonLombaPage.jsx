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
import { getEvents } from "../../events/api/eventApi";
import StatusBadge from "@/features/payments/components/StatusBadge";

const labelKategori = {
  panitia: "Panitia",
  anggota: "Anggota",
  umum: "Umum",
};

const arahLabel = (arah) => (arah === "pulang" ? "Pulang" : "Jemput");

const lunas = (r) => ["settlement", "success"].includes(r.status_pembayaran);
const hangus = (r) => ["expired", "expire"].includes(r.status_pembayaran);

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
  const [filterAddon, setFilterAddon] = useState("semua");
  const [filterStatus, setFilterStatus] = useState("semua");
  const queryClient = useQueryClient();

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

      if (filterStatus !== "semua") {
        const lunas = ["settlement", "success"].includes(r.status_pembayaran);

        if (filterStatus === "lunas" && !lunas) return false;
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
  }, [data, cari, filterKategori, filterAddon, filterStatus]);

  const jumlahPanitia = baris.filter((r) => r.tarif_kategori === "panitia").length;
  const perluTinjauan = baris.filter((r) => r.perlu_tinjauan).length;
  const jumlahTransport = baris.filter((r) => (r.transport || []).length > 0).length;

  /** Ringkasan add-on + tiket transport satu baris. */
  const selAddon = (r) => (
    <div className="space-y-1">
      {(r.addons || []).length === 0 ? (
        <p className="text-xs text-slate-400">Tanpa add-on</p>
      ) : (
        <p className="text-xs text-slate-700">
          {(r.addons || []).map((a) => a.nama).join(" · ")}
        </p>
      )}

      {(r.transport || []).map((t, index) => (
        <p
          key={`${t.kode}-${index}`}
          className="flex flex-wrap items-center gap-1 text-[11px] text-slate-600"
        >
          <Bus size={12} className="text-emerald-600" />
          <span className="font-semibold">{arahLabel(t.arah)}</span>
          <span>
            {t.jam || "-"} WIB
            {t.titik_jemput ? ` · ${t.titik_jemput}` : ""}
            {t.gelombang ? ` · ${t.gelombang}` : ""}
          </span>
          {t.sudah_naik && (
            <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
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
        to={`/participant/tickets/${r.registration_id}`}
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

  /** Ekspor rekap (baris per tiket transport) ke CSV — bisa dibuka di Excel. */
  const eksporCsv = () => {
    const kepala = [
      "Nama peserta",
      "NIAM",
      "Lembaga",
      "Kategori tarif",
      "Status pembayaran",
      "Tagihan",
      "Add-on",
      "Arah",
      "Tanggal",
      "Jam (WIB)",
      "Titik jemput",
      "Gelombang",
      "Kode tiket",
      "Sudah naik",
      "Waktu scan",
      "Dipindai oleh",
      "Nomor tagihan",
    ];

    const isi = [];

    baris.forEach((r) => {
      const dasar = [
        r.peserta,
        r.niam,
        r.lembaga,
        labelKategori[r.tarif_kategori] || "Umum",
        r.status_pembayaran,
        r.tagihan,
        (r.addons || []).map((a) => a.nama).join(" / "),
      ];

      if ((r.transport || []).length === 0) {
        isi.push([...dasar, ...Array(9).fill(""), r.order_id]);
        return;
      }

      (r.transport || []).forEach((t) => {
        isi.push([
          ...dasar,
          arahLabel(t.arah),
          t.tanggal || "",
          t.jam || "",
          t.titik_jemput || "",
          t.gelombang || "",
          t.kode || "",
          t.sudah_naik ? "Sudah Naik" : "Belum",
          t.naik_at ? new Date(t.naik_at).toLocaleString("id-ID") : "",
          t.naik_oleh || "",
          r.order_id,
        ]);
      });
    });

    const csv = [kepala, ...isi]
      .map((row) =>
        row.map((sel) => `"${String(sel ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");

    tautan.href = url;
    tautan.download = `peserta-transport-${terpilih || "semua"}.csv`;
    tautan.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Peserta</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pendaftaran kegiatan non-lomba, add-on transportasi, dan aksi
            verifikasi pembayaran.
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

      <div className="flex flex-wrap gap-2">
        <Link
          to="/admin-event/scan"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <ScanLine size={15} /> Scan tiket / transport
        </Link>

        <Link
          to="/admin-event/attendance"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Daftar hadir & crosscheck
        </Link>

        {terpilih && (
          <Link
            to={`${basis}/events/${terpilih}/edit`}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Bus size={15} /> Manifest & cetak jemput
          </Link>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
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

        <label className="text-xs font-semibold text-slate-600">
          Kategori
          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="semua">Semua kategori</option>
            <option value="umum">Umum</option>
            <option value="anggota">Anggota</option>
            <option value="panitia">Panitia</option>
          </select>
        </label>

        <label className="text-xs font-semibold text-slate-600">
          Add-on
          <select
            value={filterAddon}
            onChange={(e) => setFilterAddon(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="semua">Semua add-on</option>
            <option value="transport">Ambil transportasi</option>
            <option value="tanpa">Tanpa add-on</option>
            {opsiAddon.map((nama) => (
              <option key={nama} value={nama}>
                {nama}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-semibold text-slate-600">
          Status
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="semua">Semua status</option>
            <option value="pending">Menunggu pembayaran</option>
            <option value="menunggu_verifikasi">Menunggu verifikasi</option>
            <option value="lunas">Lunas</option>
            <option value="hangus">Hangus</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">
          {baris.length} pendaftar
        </span>
        <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200">
          {jumlahPanitia} tarif panitia
        </span>
        <span className="rounded-full bg-sky-50 px-3 py-1 font-semibold text-sky-700 ring-1 ring-sky-200">
          {jumlahTransport} ambil transportasi
        </span>
        {perluTinjauan > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-800 ring-1 ring-amber-200">
            <AlertTriangle size={12} /> {perluTinjauan} panitia bayar tarif umum — tinjau bendahara
          </span>
        )}

        <button
          type="button"
          onClick={eksporCsv}
          disabled={baris.length === 0}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
        >
          <Download size={13} /> Export CSV (Excel)
        </button>
      </div>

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

      {isLoading ? (
        <p className="text-sm text-slate-500">Memuat data peserta…</p>
      ) : baris.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Belum ada pendaftar untuk kegiatan ini.
        </p>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block">
            <table className="w-full min-w-[920px] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Peserta</th>
                  <th className="px-4 py-3">Lembaga</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Add-on / Transport</th>
                  <th className="px-4 py-3">Tagihan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {baris.map((r) => (
                  <tr
                    key={r.registration_id}
                    className="border-t border-slate-100 align-top"
                  >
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
                    <td className="px-4 py-3">{selAddon(r)}</td>
                    <td className="px-4 py-3 text-slate-700">
                      Rp {Number(r.tagihan || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status_pembayaran} />
                    </td>
                    <td className="px-4 py-3">{selAksi(r)}</td>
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

                <div className="mt-3">{selAddon(r)}</div>
                <div className="mt-3 border-t border-slate-100 pt-3">{selAksi(r)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
