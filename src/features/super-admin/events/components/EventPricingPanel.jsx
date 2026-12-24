import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bus,
  CalendarClock,
  MapPin,
  Plus,
  Printer,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { labelTitikTransport } from "@/lib/transport";

import { eventPricingApi } from "../api/eventPricingApi";

const rupiah = (angka) => `Rp ${Number(angka || 0).toLocaleString("id-ID")}`;

const KELAS_INPUT =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm";

/** ISO dari API -> nilai <input type="datetime-local"> (YYYY-MM-DDTHH:mm). */
const keInputLokal = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

/** Nilai <input type="datetime-local"> -> format yang diterima API. */
const dariInputLokal = (nilai) =>
  nilai ? `${nilai.replace("T", " ")}:00` : null;

const tierKosong = () => ({
  id: null,
  nama: "",
  harga: "",
  kuota: "",
  mulai: "",
  selesai: "",
  urutan: "",
  aktif: true,
  khusus_anggota: true,
  terpakai: 0,
});

const addonKosong = () => ({
  id: null,
  nama: "",
  harga: "",
  grup: "lainnya",
  urutan: "",
  aktif: true,
  butuh_tiket: false,
  arah_transport: "",
  tutup_pada: "",
});

const payloadTier = (row) => ({
  nama: row.nama,
  harga: Number(row.harga || 0),
  kuota: row.kuota === "" ? null : Number(row.kuota),
  mulai: dariInputLokal(row.mulai),
  selesai: dariInputLokal(row.selesai),
  urutan: row.urutan === "" ? null : Number(row.urutan),
  aktif: Boolean(row.aktif),
  // Gelombang khusus anggota: peserta umum membayar tarif normal.
  khusus_anggota: Boolean(row.khusus_anggota),
});

const payloadAddon = (row) => ({
  nama: row.nama,
  harga: Number(row.harga || 0),
  grup: row.grup || "lainnya",
  urutan: row.urutan === "" ? null : Number(row.urutan),
  aktif: Boolean(row.aktif),
  // Add-on bertanda tiket mendapat barcode transportasi sendiri.
  // Arah (jemput/pulang/pp) menentukan jumlah QR: PP mendapat dua QR.
  butuh_tiket: Boolean(row.butuh_tiket) || Boolean(row.arah_transport),
  arah_transport: row.arah_transport || null,
  // Tanggal penutupan penjualan add-on (opsional; kosong = tanpa batas).
  tutup_pada: row.tutup_pada || null,
});

/**
 * Pengaturan gelombang harga (Early Bird / Gelombang / OTS) dan add-on.
 *
 * Nominal sengaja tidak ditanam di kode: panitia mengisi sendiri di sini dan
 * perubahannya langsung dipakai pendaftaran berikutnya.
 */
export default function EventPricingPanel({ eventId, jenisEvent = "lomba" }) {
  const queryClient = useQueryClient();
  const [tiers, setTiers] = useState([]);
  const [addons, setAddons] = useState([]);
  const [transportBuka, setTransportBuka] = useState(true);

  const { data, isLoading } = useQuery({
    queryKey: ["event-pricing", String(eventId)],
    queryFn: () => eventPricingApi.list(eventId),
    enabled: Boolean(eventId),
  });

  const ubahTransport = useMutation({
    mutationFn: (buka) => eventPricingApi.setTransportBuka({ eventId, buka }),
    onSuccess: (res) => {
      toast.success(res?.message || "Status layanan transport diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["event-pricing", String(eventId)] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal mengubah status layanan."),
  });

  useEffect(() => {
    const gelombang = data?.data?.gelombang || [];
    const daftarAddon = data?.data?.addons || [];

    setTransportBuka(data?.data?.transport_buka !== false);

    setTiers(
      gelombang.map((t) => ({
        id: t.id,
        nama: t.nama || "",
        harga: t.harga ?? "",
        kuota: t.kuota ?? "",
        mulai: keInputLokal(t.mulai),
        selesai: keInputLokal(t.selesai),
        urutan: t.urutan ?? "",
        aktif: Boolean(t.aktif),
        berlaku: Boolean(t.berlaku),
        khusus_anggota: t.khusus_anggota !== false,
        terpakai: t.terpakai ?? 0,
      }))
    );

    setAddons(
      daftarAddon.map((a) => ({
        id: a.id,
        nama: a.nama || "",
        harga: a.harga ?? "",
        grup: a.grup || "lainnya",
        urutan: a.urutan ?? "",
        aktif: Boolean(a.aktif),
        butuh_tiket: Boolean(a.butuh_tiket),
        arah_transport: a.arah_transport || "",
        tutup_pada: a.tutup_pada ? String(a.tutup_pada).slice(0, 10) : "",
      }))
    );
  }, [data]);

  const segarkan = () =>
    queryClient.invalidateQueries({ queryKey: ["event-pricing", String(eventId)] });

  const simpanTier = useMutation({
    mutationFn: (row) =>
      eventPricingApi.simpanTier({
        eventId,
        tierId: row.id,
        payload: payloadTier(row),
      }),
    onSuccess: () => {
      toast.success("Gelombang harga tersimpan");
      segarkan();
    },
    onError: (err) => toast.error(pesanError(err, "Gelombang gagal disimpan")),
  });

  const hapusTier = useMutation({
    mutationFn: (tierId) => eventPricingApi.hapusTier({ eventId, tierId }),
    onSuccess: (res) => {
      toast.success(res?.message || "Gelombang dihapus");
      segarkan();
    },
    onError: (err) => toast.error(pesanError(err, "Gelombang gagal dihapus")),
  });

  const simpanAddon = useMutation({
    mutationFn: (row) =>
      eventPricingApi.simpanAddon({
        eventId,
        addonId: row.id,
        payload: payloadAddon(row),
      }),
    onSuccess: () => {
      toast.success("Add-on tersimpan");
      segarkan();
    },
    onError: (err) => toast.error(pesanError(err, "Add-on gagal disimpan")),
  });

  const hapusAddon = useMutation({
    mutationFn: (addonId) => eventPricingApi.hapusAddon({ eventId, addonId }),
    onSuccess: () => {
      toast.success("Add-on dihapus");
      segarkan();
    },
    onError: (err) => toast.error(pesanError(err, "Add-on gagal dihapus")),
  });

  const ubahTier = (index, field, value) =>
    setTiers((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );

  const ubahAddon = (index, field, value) =>
    setAddons((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="rounded-2xl bg-emerald-50 p-2 text-emerald-600">
          <CalendarClock size={20} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Gelombang Harga &amp; Add-on
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Atur harga bertahap (Early Bird, Gelombang 1, Gelombang 2, OTS) dan
            tambahan berbayar. Nominal di sini langsung dipakai saat peserta
            mendaftar.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
            <Bus size={15} /> Layanan Transportasi
          </p>
          <p className="text-xs text-slate-500">
            Tutup layanan untuk menyembunyikan add-on transport dari peserta
            tanpa menghapus jadwal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => ubahTransport.mutate(!transportBuka)}
          disabled={ubahTransport.isPending}
          className={`inline-flex h-10 shrink-0 items-center rounded-xl px-4 text-xs font-semibold ${
            transportBuka
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "bg-slate-200 text-slate-700 hover:bg-slate-300"
          } disabled:opacity-60`}
        >
          {transportBuka ? "Dibuka, tutup sekarang" : "Ditutup, buka sekarang"}
        </button>
      </div>

      <TitikTransport eventId={eventId} />

      {isLoading ? (
        <p className="mt-6 text-sm text-slate-500">Memuat pengaturan harga…</p>
      ) : (
        <>
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-800">
                Gelombang harga
              </h3>

              <button
                type="button"
                onClick={() => setTiers((prev) => [...prev, tierKosong()])}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <Plus size={14} /> Tambah gelombang
              </button>
            </div>

            {jenisEvent === "lomba" && (
              <p className="mt-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                Event ini bertanda lomba, harga lomba tetap memakai HTM/bundling.
                Gelombang hanya dipakai event acara seperti Multaqo atau Malam
                Puncak.
              </p>
            )}

            {tiers.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                Belum ada gelombang. Tanpa gelombang, harga memakai HTM biasa.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {tiers.map((row, index) => (
                  <div
                    key={row.id ?? `baru-${index}`}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="grid gap-3 md:grid-cols-3">
                      <label className="text-xs font-medium text-slate-600">
                        Nama
                        <input
                          value={row.nama}
                          onChange={(e) => ubahTier(index, "nama", e.target.value)}
                          placeholder="Early Bird"
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                      </label>

                      <label className="text-xs font-medium text-slate-600">
                        Harga
                        <input
                          type="number"
                          min="0"
                          value={row.harga}
                          onChange={(e) => ubahTier(index, "harga", e.target.value)}
                          placeholder="100000"
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                        <span className="mt-1 block text-[11px] text-slate-500">
                          {rupiah(row.harga)}
                        </span>
                      </label>

                      <label className="text-xs font-medium text-slate-600">
                        Kuota pendaftar
                        <input
                          type="number"
                          min="1"
                          value={row.kuota}
                          onChange={(e) => ubahTier(index, "kuota", e.target.value)}
                          placeholder="Kosong = tanpa batas"
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                        {row.id && (
                          <span className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                            <Users size={12} /> terpakai {row.terpakai}
                          </span>
                        )}
                      </label>

                      <label className="text-xs font-medium text-slate-600">
                        Mulai
                        <input
                          type="datetime-local"
                          value={row.mulai}
                          onChange={(e) => ubahTier(index, "mulai", e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                      </label>

                      <label className="text-xs font-medium text-slate-600">
                        Selesai
                        <input
                          type="datetime-local"
                          value={row.selesai}
                          onChange={(e) => ubahTier(index, "selesai", e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                      </label>

                      <label className="text-xs font-medium text-slate-600">
                        Urutan
                        <input
                          type="number"
                          min="0"
                          value={row.urutan}
                          onChange={(e) => ubahTier(index, "urutan", e.target.value)}
                          placeholder="1"
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                      </label>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                          <input
                            type="checkbox"
                            checked={row.aktif}
                            onChange={(e) => ubahTier(index, "aktif", e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                          />
                          Aktif
                        </label>

                        {row.berlaku && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            Sedang berlaku
                          </span>
                        )}

                        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                          <input
                            type="checkbox"
                            checked={row.khusus_anggota}
                            onChange={(e) => ubahTier(index, "khusus_anggota", e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                          />
                          Khusus anggota
                          <span className="text-[11px] font-normal text-slate-500">
                            (peserta umum tetap tarif normal)
                          </span>
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => simpanTier.mutate(row)}
                          disabled={simpanTier.isPending}
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <Save size={14} /> Simpan
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            row.id
                              ? hapusTier.mutate(row.id)
                              : setTiers((prev) => prev.filter((_, i) => i !== index))
                          }
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          <Trash2 size={14} /> Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-800">
                Tambahan berbayar (add-on)
              </h3>

              <button
                type="button"
                onClick={() => setAddons((prev) => [...prev, addonKosong()])}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <Plus size={14} /> Tambah add-on
              </button>
            </div>

            {addons.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                Belum ada add-on. Contoh: transport berangkat/pulang, sopir
                pribadi, peserta malam puncak saja.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {addons.map((row, index) => (
                  <div
                    key={row.id ?? `baru-addon-${index}`}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="grid gap-3 md:grid-cols-4">
                      <label className="text-xs font-medium text-slate-600">
                        Nama
                        <input
                          value={row.nama}
                          onChange={(e) => ubahAddon(index, "nama", e.target.value)}
                          placeholder="Transport pulang"
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                      </label>

                      <label className="text-xs font-medium text-slate-600">
                        Harga
                        <input
                          type="number"
                          min="0"
                          value={row.harga}
                          onChange={(e) => ubahAddon(index, "harga", e.target.value)}
                          placeholder="30000"
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                        <span className="mt-1 block text-[11px] text-slate-500">
                          {rupiah(row.harga)}
                        </span>
                      </label>

                      <label className="text-xs font-medium text-slate-600">
                        Grup
                        <input
                          value={row.grup}
                          onChange={(e) => ubahAddon(index, "grup", e.target.value)}
                          placeholder="transportasi"
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                      </label>

                      <label className="text-xs font-medium text-slate-600">
                        Urutan
                        <input
                          type="number"
                          min="0"
                          value={row.urutan}
                          onChange={(e) => ubahAddon(index, "urutan", e.target.value)}
                          placeholder="1"
                          className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                        />
                      </label>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                          <input
                            type="checkbox"
                            checked={row.aktif}
                            onChange={(e) => ubahAddon(index, "aktif", e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                          />
                          Aktif
                        </label>

                        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                          <input
                            type="checkbox"
                            checked={Boolean(row.butuh_tiket)}
                            onChange={(e) => ubahAddon(index, "butuh_tiket", e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                          />
                          Terbitkan tiket transportasi
                        </label>

                        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                          Arah
                          <select
                            value={row.arah_transport || ""}
                            onChange={(e) =>
                              ubahAddon(index, "arah_transport", e.target.value)
                            }
                            className="h-9 rounded-lg border border-slate-200 px-2 text-xs"
                          >
                            <option value="">Add-on biasa</option>
                            <option value="jemput">Jemput (1 QR)</option>
                            <option value="pulang">Pulang (1 QR)</option>
                            <option value="pp">Pulang Pergi / PP (2 QR)</option>
                          </select>
                        </label>

                        {(row.butuh_tiket || row.arah_transport) && (
                          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                            Tanggal penutupan
                            <input
                              type="date"
                              value={row.tutup_pada || ""}
                              onChange={(e) =>
                                ubahAddon(index, "tutup_pada", e.target.value)
                              }
                              className="h-9 rounded-lg border border-slate-200 px-2 text-xs"
                              title="Kosongkan bila add-on tetap dijual tanpa batas tanggal"
                            />
                          </label>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => simpanAddon.mutate(row)}
                          disabled={simpanAddon.isPending}
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <Save size={14} /> Simpan
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            row.id
                              ? hapusAddon.mutate(row.id)
                              : setAddons((prev) => prev.filter((_, i) => i !== index))
                          }
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          <Trash2 size={14} /> Hapus
                        </button>
                      </div>
                    </div>

                    {row.id && row.arah_transport && (
                      <SlotEditor eventId={eventId} addon={row} />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}


const slotKosong = (arah) => ({
  id: null,
  arah,
  tanggal: "",
  jam: "06:00",
  transport_point_id: "",
  titik_jemput: "",
  gelombang: "",
  // Kursi per gelombang (kebijakan panitia: 21 kursi tiap angkutan).
  kuota: "21",
  aktif: true,
  catatan: "",
});

const payloadSlot = (row) => ({
  arah: row.arah,
  tanggal: row.tanggal,
  jam: row.jam,
  transport_point_id: row.transport_point_id || null,
  titik_jemput: row.titik_jemput,
  gelombang: row.gelombang || null,
  kuota: row.kuota === "" ? null : Number(row.kuota),
  aktif: Boolean(row.aktif),
  catatan: row.catatan || null,
});

/**
 * Jadwal transportasi per add-on.
 *
 * Satu slot = tanggal + jam WIB + titik jemput + gelombang + kuota kursi.
 * Peserta hanya bisa memilih slot yang masih punya kursi; kapasitas untuk
 * peserta lunas disisihkan lebih dulu di server.
 */

/**
 * Master Titik Penjemputan.
 *
 * Titik dipakai jadwal (gelombang) transport: sopir & peserta melihat alamat
 * serta tautan Google Maps. Kolom tarif per titik disimpan untuk tarif
 * berbeda antar titik.
 */
function TitikTransport({ eventId }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    nama: "",
    alamat: "",
    maps_url: "",
    harga: "",
  });

  const { data } = useQuery({
    queryKey: ["event-transport-points", String(eventId)],
    queryFn: () => eventPricingApi.points(eventId),
    enabled: Boolean(eventId),
  });

  const titik = data?.data || [];

  const segarkan = () =>
    queryClient.invalidateQueries({
      queryKey: ["event-transport-points", String(eventId)],
    });

  const simpan = useMutation({
    mutationFn: () =>
      eventPricingApi.simpanPoint({
        eventId,
        payload: {
          nama: form.nama,
          alamat: form.alamat || null,
          maps_url: form.maps_url || null,
          harga: form.harga === "" ? null : Number(form.harga),
          aktif: true,
        },
      }),
    onSuccess: () => {
      toast.success("Titik penjemputan ditambahkan.");
      setForm({ nama: "", alamat: "", maps_url: "", harga: "" });
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal menyimpan titik."),
  });

  const hapus = useMutation({
    mutationFn: (pointId) => eventPricingApi.hapusPoint({ eventId, pointId }),
    onSuccess: () => {
      toast.success("Titik dihapus.");
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal menghapus titik."),
  });

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
        <MapPin size={15} /> Master Titik Penjemputan
      </p>
      <p className="text-xs text-slate-500">
        Titik yang dibuat di sini bisa dipilih saat mengatur jadwal (gelombang).
        Sertakan alamat dan tautan Google Maps agar peserta/sopir mudah menemukan
        lokasi.
      </p>

      {titik.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {titik.map((t) => (
            <li
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800">
                  {t.nama}
                  <span className="ml-1 font-normal text-slate-500">
                    · {t.jumlah_jadwal} jadwal
                  </span>
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {t.alamat || "Alamat belum diisi"}
                  {t.harga != null ? ` · tarif titik ${rupiah(t.harga)}` : ""}
                </p>
              </div>

              <div className="flex gap-1.5">
                {t.maps_url && (
                  <a
                    href={t.maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700"
                  >
                    Maps
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => hapus.mutate(t.id)}
                  disabled={hapus.isPending}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2 text-[11px] font-semibold text-rose-600"
                >
                  <Trash2 size={12} /> Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <input aria-label="Nama titik (mis. Stasiun Kota)"
          value={form.nama}
          onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
          placeholder="Nama titik (mis. Stasiun Kota)"
          className={KELAS_INPUT}
        />
        <input aria-label="Alamat / patokan"
          value={form.alamat}
          onChange={(e) => setForm((f) => ({ ...f, alamat: e.target.value }))}
          placeholder="Alamat / patokan"
          className={KELAS_INPUT}
        />
        <input aria-label="Tautan Google Maps (opsional)"
          value={form.maps_url}
          onChange={(e) => setForm((f) => ({ ...f, maps_url: e.target.value }))}
          placeholder="Tautan Google Maps (opsional)"
          className={KELAS_INPUT}
        />
        <input aria-label="Tarif khusus titik (opsional)"
          type="number"
          value={form.harga}
          onChange={(e) => setForm((f) => ({ ...f, harga: e.target.value }))}
          placeholder="Tarif khusus titik (opsional)"
          className={KELAS_INPUT}
        />
      </div>

      <button
        type="button"
        onClick={() => simpan.mutate()}
        disabled={simpan.isPending || !form.nama}
        className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        <Plus size={14} /> Tambah titik
      </button>
    </div>
  );
}

function SlotEditor({ eventId, addon }) {
  const queryClient = useQueryClient();
  const [baris, setBaris] = useState([]);
  const [arahBaru, setArahBaru] = useState(
    addon.arah_transport === "pp" ? "jemput" : addon.arah_transport || "jemput"
  );

  const { data, isLoading } = useQuery({
    queryKey: ["event-slots", String(eventId), String(addon.id)],
    queryFn: () => eventPricingApi.slots({ eventId, addonId: addon.id }),
    enabled: Boolean(eventId && addon.id),
  });

  const { data: titikData } = useQuery({
    queryKey: ["event-transport-points", String(eventId)],
    queryFn: () => eventPricingApi.points(eventId),
    enabled: Boolean(eventId),
  });

  const titikList = titikData?.data || [];

  useEffect(() => {
    const daftar = data?.data || [];
    setBaris(
      daftar.map((s) => ({
        id: s.id,
        arah: s.arah,
        tanggal: s.tanggal || "",
        jam: s.jam || "",
        transport_point_id: s.transport_point_id || "",
        titik_jemput: s.titik_jemput || "",
        gelombang: s.gelombang || "",
        kuota: s.kuota ?? "",
        aktif: Boolean(s.aktif),
        catatan: s.catatan || "",
        terisi: s.terisi ?? 0,
        pending: s.pending ?? 0,
        sisa: s.sisa,
      }))
    );
  }, [data]);

  const segarkan = () =>
    queryClient.invalidateQueries({
      queryKey: ["event-slots", String(eventId), String(addon.id)],
    });

  const simpan = useMutation({
    mutationFn: (row) =>
      eventPricingApi.simpanSlot({
        eventId,
        addonId: addon.id,
        slotId: row.id,
        payload: payloadSlot(row),
      }),
    onSuccess: () => {
      toast.success("Jadwal tersimpan");
      segarkan();
    },
    onError: (err) => toast.error(pesanError(err, "Jadwal gagal disimpan")),
  });

  const hapus = useMutation({
    mutationFn: (slotId) =>
      eventPricingApi.hapusSlot({ eventId, addonId: addon.id, slotId }),
    onSuccess: (res) => {
      toast.success(res?.message || "Jadwal dihapus");
      segarkan();
    },
    onError: (err) => toast.error(pesanError(err, "Jadwal gagal dihapus")),
  });

  const ubah = (index, kolom, nilai) =>
    setBaris((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [kolom]: nilai } : row))
    );

  const arahTersedia = addon.arah_transport === "pp" ? ["jemput", "pulang"] : [addon.arah_transport];

  return (
    <div className="mt-4 rounded-2xl bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-700">
            Jadwal transportasi
          </p>
          <p className="text-[11px] text-slate-500">
            Jam disimpan sebagai jam dinding WIB. Kursi dikunci saat peserta
            memilih jadwal.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {addon.arah_transport === "pp" && (
            <select aria-label="Arah perjalanan"
              value={arahBaru}
              onChange={(e) => setArahBaru(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"
            >
              <option value="jemput">Jemput</option>
              <option value="pulang">Pulang</option>
            </select>
          )}

          <button
            type="button"
            onClick={() => setBaris((prev) => [...prev, slotKosong(arahBaru)])}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <Plus size={14} /> Tambah jadwal
          </button>
        </div>
      </div>

      {isLoading ? (
        <p className="mt-3 text-xs text-slate-500">Memuat jadwal…</p>
      ) : baris.length === 0 ? (
        <p className="mt-3 text-xs text-slate-500">
          Belum ada jadwal. Tanpa jadwal, add-on ini tidak bisa dibeli peserta.
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {baris.map((row, index) => (
            <div
              key={row.id ?? `slot-baru-${index}`}
              className="rounded-xl border border-slate-200 bg-white p-3"
            >
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-[11px] font-medium text-slate-600">
                  Arah
                  <select
                    value={row.arah}
                    onChange={(e) => ubah(index, "arah", e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
                  >
                    {arahTersedia.map((arah) => (
                      <option key={arah} value={arah}>
                        {arah === "pulang" ? "Pulang" : "Jemput"}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-[11px] font-medium text-slate-600">
                  Tanggal
                  <input
                    type="date"
                    value={row.tanggal || ""}
                    onChange={(e) => ubah(index, "tanggal", e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
                  />
                </label>

                <label className="text-[11px] font-medium text-slate-600">
                  Jam (WIB)
                  <input
                    type="time"
                    value={row.jam || ""}
                    onChange={(e) => ubah(index, "jam", e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
                  />
                </label>

                <label className="text-[11px] font-medium text-slate-600">
                  Gelombang
                  <input
                    value={row.gelombang || ""}
                    onChange={(e) => ubah(index, "gelombang", e.target.value)}
                    placeholder="Gelombang 1"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
                  />
                </label>

                <label className="text-[11px] font-medium text-slate-600 sm:col-span-2">
                  {labelTitikTransport(row.arah)} (master)
                  <select
                    value={row.transport_point_id || ""}
                    onChange={(e) => {
                      ubah(index, "transport_point_id", e.target.value);
                      const pilih = titikList.find(
                        (t) => String(t.id) === String(e.target.value)
                      );
                      if (pilih) ubah(index, "titik_jemput", pilih.nama);
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
                  >
                    <option value="">Pilih titik</option>
                    {titikList.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nama}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Tambahkan titik di panel Master Titik Penjemputan di atas.
                  </p>
                </label>

                <label className="text-[11px] font-medium text-slate-600 sm:col-span-2">
                  {labelTitikTransport(row.arah)} (teks cadangan)
                  <input
                    value={row.titik_jemput || ""}
                    onChange={(e) => ubah(index, "titik_jemput", e.target.value)}
                    placeholder="Terminal Blitar / Pondok"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
                  />
                </label>

                <label className="text-[11px] font-medium text-slate-600">
                  Kuota kursi
                  <input
                    type="number"
                    min="0"
                    value={row.kuota ?? ""}
                    onChange={(e) => ubah(index, "kuota", e.target.value)}
                    placeholder="kosong = tanpa batas"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
                  />
                </label>

                <label className="text-[11px] font-medium text-slate-600">
                  Catatan
                  <input
                    value={row.catatan || ""}
                    onChange={(e) => ubah(index, "catatan", e.target.value)}
                    placeholder="Bus 1"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
                  />
                </label>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(row.aktif)}
                      onChange={(e) => ubah(index, "aktif", e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                    />
                    Aktif
                  </label>

                  {row.id && (
                    <span>
                      lunas {row.terisi ?? 0}
                      {row.pending ? ` · pending ${row.pending}` : ""}
                      {row.sisa === null || row.sisa === undefined
                        ? " · tanpa batas"
                        : ` · sisa ${row.sisa}`}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => simpan.mutate(row)}
                    disabled={simpan.isPending}
                    className="inline-flex h-9 items-center gap-2 rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Save size={14} /> Simpan
                  </button>

                  {row.id && (
                    <Link
                      to={`/super-admin/events/${eventId}/transport/${addon.id}/${row.id}`}
                      className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Printer size={14} /> Manifest
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      row.id
                        ? hapus.mutate(row.id)
                        : setBaris((prev) => prev.filter((_, i) => i !== index))
                    }
                    className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function pesanError(err, bawaan) {
  const message = err?.response?.data?.message || err?.message || bawaan;
  const errors = err?.response?.data?.errors;
  const detail = errors ? Object.values(errors).flat().join(" ") : "";
  // Panel pengelola juga menerima alasan teknis singkat dari server supaya
  // kegagalan penyimpanan bisa dilaporkan tanpa membuka log.
  const alasan = err?.response?.data?.detail || "";
  const gabungan = [detail, alasan].filter(Boolean).join(" ");
  return gabungan ? `${message} (${gabungan})` : message;
}
