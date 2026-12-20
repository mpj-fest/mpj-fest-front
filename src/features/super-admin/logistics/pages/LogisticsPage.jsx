import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Truck,
  Plus,
  RefreshCw,
  Trash2,
  MapPin,
  Clock,
  Package,
  Loader2,
} from "lucide-react";

import api from "@/lib/axios";
import { useAuthStore } from "@/app/store/authStore";

const STATUS = {
  diajukan: "bg-amber-50 text-amber-700",
  dijadwalkan: "bg-sky-50 text-sky-700",
  diantar: "bg-indigo-50 text-indigo-700",
  selesai: "bg-emerald-50 text-emerald-700",
  dibatalkan: "bg-rose-50 text-rose-700",
};

const LABEL_STATUS = {
  diajukan: "Diajukan",
  dijadwalkan: "Dijadwalkan",
  diantar: "Diantar",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};

const KELAS =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

/** Formulir antar-jemput angkut barang panitia + daftar permintaan. */
export default function LogisticsPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [form, setForm] = useState({
    event_id: "",
    divisi: "",
    no_hp_pj: user?.whatsapp || "",
    tanggal: "",
    jam: "",
    lokasi_jemput: "",
    lokasi_tujuan: "",
    kebutuhan: "",
    jumlah_barang: 1,
    catatan: "",
  });

  const { data, isLoading, isFetching, isError, error } = useQuery({
    queryKey: ["logistics-requests"],
    queryFn: async () => (await api.get("/logistics-requests")).data,
  });

  const events = data?.data?.events || [];
  const rows = data?.data?.rows || [];
  const divisiOptions = data?.data?.divisi_options || [];
  // Cadangan bila event belum punya data divisi panitia.
  const FALLBACK_DIVISI = [
    "Div Acara",
    "Div Konsumsi",
    "Div Humas",
    "Div PDD & Kreatif",
    "Div Sponsorship",
    "Div Perlengkapan",
    "Div Transportasi",
    "Sekretaris",
  ];
  const pilihanDivisi = Array.from(
    new Set([...divisiOptions, ...FALLBACK_DIVISI])
  );

  const segarkan = () =>
    queryClient.invalidateQueries({ queryKey: ["logistics-requests"] });

  const simpan = useMutation({
    mutationFn: async () => (await api.post("/logistics-requests", form)).data,
    onSuccess: (res) => {
      toast.success(res?.message || "Permintaan angkut barang disimpan.");
      setForm((f) => ({
        ...f,
        tanggal: "",
        jam: "",
        lokasi_jemput: "",
        lokasi_tujuan: "",
        kebutuhan: "",
        jumlah_barang: 1,
        catatan: "",
      }));
      segarkan();
    },
    onError: (err) => {
      const errors = err?.response?.data?.errors;
      const detail = errors ? Object.values(errors).flat().join(" ") : "";
      toast.error(detail || err?.response?.data?.message || "Gagal menyimpan.");
    },
  });

  const ubahStatus = useMutation({
    mutationFn: async ({ id, status }) =>
      (await api.patch(`/logistics-requests/${id}/status`, { status })).data,
    onSuccess: () => {
      toast.success("Status diperbarui.");
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal memperbarui status."),
  });

  const hapus = useMutation({
    mutationFn: async (id) => (await api.delete(`/logistics-requests/${id}`)).data,
    onSuccess: () => {
      toast.success("Permintaan dihapus.");
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal menghapus."),
  });

  const kirim = (e) => {
    e.preventDefault();
    if (!form.event_id) return toast.error("Pilih event terlebih dahulu.");
    if (!form.divisi.trim()) return toast.error("Pilih divisi terlebih dahulu.");
    if (!form.no_hp_pj.trim())
      return toast.error("Nomor HP Penanggung Jawab Divisi wajib diisi.");
    if (!/^(\+?62|0)8[0-9]{7,12}$/.test(form.no_hp_pj.replace(/[\s-]/g, "")))
      return toast.error("Nomor HP Penanggung Jawab Divisi tidak valid (contoh: 08123456789).");
    if (!form.tanggal) return toast.error("Tanggal wajib diisi.");
    if (!form.lokasi_jemput.trim()) return toast.error("Link lokasi jemput wajib diisi.");
    if (!/^https?:\/\//i.test(form.lokasi_jemput.trim()))
      return toast.error("Lokasi jemput harus berupa tautan Google Maps (diawali https://).");
    if (!form.kebutuhan.trim()) return toast.error("Kebutuhan wajib diisi.");
    simpan.mutate();
  };

  // Akun peserta biasa yang belum ditugaskan sebagai panitia event tidak
  // boleh membuka halaman ini; tampilkan penjelasan, bukan form kosong.
  if (error?.response?.status === 403) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <p className="font-bold">Halaman ini khusus panitia event</p>
        <p className="mt-1">
          Akun Anda belum terdaftar sebagai panitia pada event mana pun. Minta
          Super Admin menugaskan akun Anda di menu Panitia Event.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Truck size={22} className="text-[#2a7d4b]" />
          Angkut Barang Panitia
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Formulir antar-jemput barang: jadwal, lokasi, jam, kebutuhan, dan jumlah barang.
        </p>
      </div>

      <form
        onSubmit={kirim}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-slate-600">
            Event
            <select
              value={form.event_id}
              onChange={(e) => setForm({ ...form, event_id: e.target.value })}
              className={`mt-1 ${KELAS}`}
            >
              <option value="">— Pilih event —</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.nama}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Divisi
            <select
              value={form.divisi}
              onChange={(e) => setForm({ ...form, divisi: e.target.value })}
              className={`mt-1 ${KELAS}`}
            >
              <option value="">— Pilih divisi —</option>
              {pilihanDivisi.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Nomor HP Penanggung Jawab Divisi
            <input
              type="tel"
              inputMode="tel"
              value={form.no_hp_pj}
              onChange={(e) => setForm({ ...form, no_hp_pj: e.target.value })}
              placeholder="08123456789"
              className={`mt-1 ${KELAS}`}
            />
            <span className="mt-1 block text-[11px] font-normal text-slate-400">
              Dipakai PJ Transport untuk menghubungi penanggung jawab saat barang dijemput.
            </span>
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Tanggal
            <input
              type="date"
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              className={`mt-1 ${KELAS}`}
            />
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Jam
            <input
              type="time"
              value={form.jam}
              onChange={(e) => setForm({ ...form, jam: e.target.value })}
              className={`mt-1 ${KELAS}`}
            />
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Jumlah barang
            <input
              type="number"
              min={1}
              value={form.jumlah_barang}
              onChange={(e) =>
                setForm({ ...form, jumlah_barang: Number(e.target.value) || 1 })
              }
              className={`mt-1 ${KELAS}`}
            />
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Link Google Maps lokasi jemput
            <input
              type="url"
              value={form.lokasi_jemput}
              onChange={(e) =>
                setForm({ ...form, lokasi_jemput: e.target.value })
              }
              placeholder="https://maps.app.goo.gl/..."
              className={`mt-1 ${KELAS}`}
            />
            <span className="mt-1 block text-[11px] font-normal text-slate-400">
              Tempel tautan lokasi dari Google Maps (bukan nama tempat).
            </span>
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Lokasi tujuan
            <input
              value={form.lokasi_tujuan}
              onChange={(e) =>
                setForm({ ...form, lokasi_tujuan: e.target.value })
              }
              placeholder="Contoh: Pondok Pesantren Al-Falah"
              className={`mt-1 ${KELAS}`}
            />
          </label>
        </div>

        <label className="block text-xs font-semibold text-slate-600">
          Kebutuhan
          <textarea
            value={form.kebutuhan}
            onChange={(e) => setForm({ ...form, kebutuhan: e.target.value })}
            rows={2}
            placeholder="Contoh: Angkut 12 kardus perlengkapan panggung"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <label className="block text-xs font-semibold text-slate-600">
          Catatan (opsional)
          <input
            value={form.catatan}
            onChange={(e) => setForm({ ...form, catatan: e.target.value })}
            placeholder="Contoh: butuh bak terbuka"
            className={`mt-1 ${KELAS}`}
          />
        </label>

        <button
          type="submit"
          disabled={simpan.isPending}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-black text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {simpan.isPending ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Plus size={15} />
          )}
          Simpan Permintaan
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900">
            Daftar permintaan
          </h2>
          <button
            type="button"
            onClick={segarkan}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={13} className={isFetching ? "animate-spin" : ""} />
            Muat ulang
          </button>
        </div>

        {isLoading ? (
          <p className="mt-3 text-sm text-slate-500">Memuat…</p>
        ) : isError ? (
          <p className="mt-3 text-sm text-rose-700">
            Halaman ini hanya untuk panitia event (super admin, admin event, atau
            panitia yang ditugaskan pada event).
          </p>
        ) : rows.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Belum ada permintaan angkut barang.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {rows.map((r) => (
              <li key={r.id} className="py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      {r.event || "-"} · {r.tanggal}
                      {r.jam ? ` · ${r.jam}` : ""}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-slate-600">
                      <MapPin size={12} />
                      {/^https?:\/\//i.test(r.lokasi_jemput || "") ? (
                        <a
                          href={r.lokasi_jemput}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-emerald-700 underline"
                        >
                          Buka lokasi (Google Maps)
                        </a>
                      ) : (
                        r.lokasi_jemput
                      )}
                      {r.lokasi_tujuan ? ` → ${r.lokasi_tujuan}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      <Package size={12} className="mr-1 inline" />
                      {r.kebutuhan}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                      <Clock size={11} /> {r.jumlah_barang} barang
                      {r.pemohon ? ` · ${r.pemohon}` : ""}
                    </p>
                    {(r.divisi || r.no_hp_pj) && (
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {r.divisi ? `Divisi: ${r.divisi}` : ""}
                        {r.divisi && r.no_hp_pj ? " · " : ""}
                        {r.no_hp_pj ? `HP PJ: ${r.no_hp_pj}` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        STATUS[r.status] || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {LABEL_STATUS[r.status] || r.status}
                    </span>
                    <select
                      value={r.status}
                      onChange={(e) =>
                        ubahStatus.mutate({ id: r.id, status: e.target.value })
                      }
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-bold"
                    >
                      {Object.entries(LABEL_STATUS).map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => hapus.mutate(r.id)}
                      disabled={hapus.isPending}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                      title="Hapus"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
