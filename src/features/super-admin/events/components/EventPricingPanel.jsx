import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Plus, Save, Trash2, Users } from "lucide-react";
import { toast } from "sonner";

import { eventPricingApi } from "../api/eventPricingApi";

const rupiah = (angka) => `Rp ${Number(angka || 0).toLocaleString("id-ID")}`;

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
  butuh_tiket: Boolean(row.butuh_tiket),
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

  const { data, isLoading } = useQuery({
    queryKey: ["event-pricing", String(eventId)],
    queryFn: () => eventPricingApi.list(eventId),
    enabled: Boolean(eventId),
  });

  useEffect(() => {
    const gelombang = data?.data?.gelombang || [];
    const daftarAddon = data?.data?.addons || [];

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
    <div className="rounded-3xl border border-slate-200 bg-white p-6">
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

      {isLoading ? (
        <p className="mt-6 text-sm text-slate-500">Memuat pengaturan harga…</p>
      ) : (
        <>
          <div className="mt-6">
            <div className="flex items-center justify-between">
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
                Event ini bertanda lomba — harga lomba tetap memakai HTM/bundling.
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
                        <span className="mt-1 block text-[11px] text-slate-400">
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
                          <span className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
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

                        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                          <input
                            type="checkbox"
                            checked={row.khusus_anggota}
                            onChange={(e) => ubahTier(index, "khusus_anggota", e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                          />
                          Khusus anggota
                          <span className="text-[11px] font-normal text-slate-400">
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
            <div className="flex items-center justify-between">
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
                        <span className="mt-1 block text-[11px] text-slate-400">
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
