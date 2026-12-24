import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgePercent,
  CalendarRange,
  Loader2,
  Pencil,
  Plus,
  Power,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import api from "@/lib/axios";
import { useAuthStore } from "@/app/store/authStore";
import { tanggalWib } from "@/lib/tanggalWib";
import { activityDiscountApi } from "@/features/discount/api/activityDiscountApi";

const KOSONG = {
  festival_id: "",
  target_event_ids: [],
  syarat_event_ids: [],
  nama: "",
  discount_type: "percent",
  discount_value: 10,
  min_lomba: 1,
  valid_from: "",
  valid_to: "",
  is_active: true,
  sumber_dana: "",
  catatan: "",
};

const rupiah = (angka) => `Rp ${Number(angka || 0).toLocaleString("id-ID")}`;

/**
 * Aturan potongan registrasi acara/Multaqo.
 *
 * Semua angka diisi panitia di sini: nilai potongan, minimal jumlah lomba yang
 * sudah lunas, periode, dan saklar aktif. Tidak ada angka yang ditanam di kode,
 * jadi skema promo bisa berubah tanpa memperbarui aplikasi.
 *
 * Catatan penting yang ditampilkan di halaman ini:
 *  - Potongan TIDAK berlaku untuk pembayaran cabang lomba.
 *  - Cashback lomba tetap lewat pengajuan terpisah (menu Klaim Dana).
 */
export default function ActivityDiscountPage() {
  const queryClient = useQueryClient();
  const khususAdminEvent =
    useAuthStore((state) => state.user?.role) === "admin_event";
  const [form, setForm] = useState(KOSONG);
  const [editingId, setEditingId] = useState(null);

  const { data: festivalData } = useQuery({
    queryKey: ["festivals-public"],
    queryFn: async () => {
      const res = await api.get("/festivals/public");
      return res.data;
    },
  });
  const festivals = festivalData?.data || [];

  // Daftar acara (untuk memilih acara mana yang dipotong) dan cabang lomba
  // (untuk syarat kombinasi). Panitia yang memilih, bukan kode.
  const { data: eventData } = useQuery({
    queryKey: ["events-untuk-potongan"],
    queryFn: async () => {
      const res = await api.get("/panel/events");
      return res.data?.data || [];
    },
    staleTime: 300_000,
  });

  const semuaEvent = eventData || [];
  const acaraList = semuaEvent.filter((e) => e.jenis !== "lomba");
  const lombaList = semuaEvent.filter((e) => e.jenis === "lomba");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-activity-discounts"],
    queryFn: () => activityDiscountApi.adminList(),
  });
  const rules = data?.data || [];

  const segarkan = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-activity-discounts"] });

  useEffect(() => {
    if (!editingId) return;
    const rule = rules.find((item) => item.id === editingId);
    if (!rule) return;

    setForm({
      festival_id: rule.festival_id ? String(rule.festival_id) : "",
      target_event_ids: (rule.target_event_ids || []).map(Number),
      syarat_event_ids: (rule.syarat_event_ids || []).map(Number),
      nama: rule.nama || "",
      discount_type: rule.discount_type || "percent",
      discount_value: rule.discount_value ?? 0,
      min_lomba: rule.min_lomba ?? 1,
      valid_from: rule.valid_from ? tanggalWib(rule.valid_from) : "",
      valid_to: rule.valid_to ? tanggalWib(rule.valid_to) : "",
      is_active: Boolean(rule.is_active),
      sumber_dana: rule.sumber_dana || "",
      catatan: rule.catatan || "",
    });
  }, [editingId, rules]);

  const payload = () => ({
    festival_id: form.festival_id ? Number(form.festival_id) : null,
    target_event_ids: form.target_event_ids.length
      ? form.target_event_ids
      : null,
    syarat_event_ids: form.syarat_event_ids.length
      ? form.syarat_event_ids
      : null,
    nama: form.nama.trim(),
    discount_type: form.discount_type,
    discount_value: Number(form.discount_value),
    min_lomba: Number(form.min_lomba),
    valid_from: form.valid_from || null,
    valid_to: form.valid_to || null,
    is_active: Boolean(form.is_active),
    sumber_dana: form.sumber_dana || null,
    catatan: form.catatan || null,
  });

  const simpan = useMutation({
    mutationFn: () =>
      editingId
        ? activityDiscountApi.update(editingId, payload())
        : activityDiscountApi.create(payload()),
    onSuccess: () => {
      toast.success(editingId ? "Aturan diperbarui" : "Aturan ditambahkan");
      setForm(KOSONG);
      setEditingId(null);
      segarkan();
    },
    onError: (err) =>
      toast.error(
        err.response?.data?.message ||
          Object.values(err.response?.data?.errors || {})?.[0]?.[0] ||
          "Gagal menyimpan aturan"
      ),
  });

  const ubahStatus = useMutation({
    mutationFn: (rule) =>
      activityDiscountApi.update(rule.id, {
        festival_id: rule.festival_id,
        target_event_ids: rule.target_event_ids || null,
        syarat_event_ids: rule.syarat_event_ids || null,
        nama: rule.nama,
        discount_type: rule.discount_type,
        discount_value: Number(rule.discount_value),
        min_lomba: Number(rule.min_lomba),
        valid_from: rule.valid_from ? tanggalWib(rule.valid_from) : null,
        valid_to: rule.valid_to ? tanggalWib(rule.valid_to) : null,
        is_active: !rule.is_active,
        sumber_dana: rule.sumber_dana,
        catatan: rule.catatan,
      }),
    onSuccess: () => {
      toast.success("Status aturan diubah");
      segarkan();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal mengubah status"),
  });

  const hapus = useMutation({
    mutationFn: (id) => activityDiscountApi.remove(id),
    onSuccess: () => {
      toast.success("Aturan dihapus");
      segarkan();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal menghapus aturan"),
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      <header className="rounded-2xl border border-emerald-100 bg-white p-4 sm:p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700">
            <BadgePercent size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Potongan Acara / Multaqo
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
              Keringanan untuk tiket acara/Multaqo bagi peserta yang sudah
              terdaftar di cabang lomba dan pembayarannya sudah diverifikasi.
              Potongan dihitung otomatis saat checkout, tanpa kode promo dan
              tanpa pengajuan manual.
            </p>
          </div>
        </div>

        <ul className="mt-5 grid gap-2 text-xs leading-relaxed text-slate-600 sm:grid-cols-2">
          <li className="rounded-xl bg-slate-50 px-3 py-2">
            Tidak berlaku untuk pembayaran cabang lomba, potongan lomba memakai
            aturan Bundling.
          </li>
          <li className="rounded-xl bg-slate-50 px-3 py-2">
            Tidak digabung cashback lomba. Cashback tetap lewat pengajuan di menu
            Klaim Dana.
          </li>
          <li className="rounded-xl bg-slate-50 px-3 py-2">
            Peserta yang belum melunasi lomba tidak mendapat potongan.
          </li>
          <li className="rounded-xl bg-slate-50 px-3 py-2">
            Saklar default mati. Nyalakan setelah nominal & sumber dana
            disepakati.
          </li>
        </ul>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Plus size={16} /> {editingId ? "Ubah aturan" : "Aturan baru"}
        </h2>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block text-xs font-medium text-slate-600">
            Nama aturan
            <input
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="Potongan Multaqo peserta lomba"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600">
            Festival (kosongkan = semua festival)
            <select
              value={form.festival_id}
              onChange={(e) => setForm({ ...form, festival_id: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
            >
              <option value="">Semua festival</option>
              {festivals.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nama}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-600">
            Jenis potongan
            <select
              value={form.discount_type}
              onChange={(e) =>
                setForm({ ...form, discount_type: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
            >
              <option value="percent">Persentase dari HTM</option>
              <option value="nominal">Nominal rupiah</option>
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-600">
            {form.discount_type === "percent"
              ? "Besar potongan (%)"
              : "Besar potongan (Rp)"}
            <input
              type="number"
              min="0"
              step={form.discount_type === "percent" ? "0.5" : "500"}
              value={form.discount_value}
              onChange={(e) =>
                setForm({ ...form, discount_value: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600">
            Minimal cabang lomba sudah lunas
            <input
              type="number"
              min="1"
              max="20"
              value={form.min_lomba}
              onChange={(e) => setForm({ ...form, min_lomba: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600">
            Sumber dana potongan
            <input
              value={form.sumber_dana}
              onChange={(e) => setForm({ ...form, sumber_dana: e.target.value })}
              placeholder="Kas panitia / sponsor"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600">
            Berlaku mulai
            <input
              type="date"
              value={form.valid_from}
              onChange={(e) => setForm({ ...form, valid_from: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600">
            Berlaku sampai
            <input
              type="date"
              value={form.valid_to}
              onChange={(e) => setForm({ ...form, valid_to: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
            />
          </label>

          <div className="md:col-span-2">
            <p className="text-xs font-medium text-slate-600">
              Acara yang harganya dipotong
              <span className="ml-1 font-normal text-slate-500">
                {khususAdminEvent ? "(wajib dipilih)" : "(kosong = semua acara)"}
              </span>
            </p>

            <div className="mt-2 flex flex-wrap gap-2">
              {acaraList.length === 0 && (
                <span className="text-xs text-slate-500">
                  Belum ada acara pada festival ini.
                </span>
              )}

              {acaraList.map((acara) => {
                const aktif = form.target_event_ids.includes(acara.id);

                return (
                  <button
                    key={acara.id}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        target_event_ids: aktif
                          ? form.target_event_ids.filter((id) => id !== acara.id)
                          : [...form.target_event_ids, acara.id],
                      })
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${
                      aktif
                        ? "bg-emerald-600 text-white ring-emerald-600"
                        : "bg-white text-slate-600 ring-slate-200 hover:ring-emerald-300"
                    }`}
                  >
                    {acara.nama}
                  </button>
                );
              })}
            </div>
          {khususAdminEvent && !form.target_event_ids.length && (
            <p className="mt-2 text-sm text-amber-800">
              Pilih minimal satu event yang Anda kelola. Aturan untuk semua event
              hanya bisa dibuat Super Admin.
            </p>
          )}
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-medium text-slate-600">
              Syarat kombinasi cabang lomba sudah lunas
              <span className="ml-1 font-normal text-slate-500">
                (kosong = cukup jumlah minimal di atas)
              </span>
            </p>

            <div className="mt-2 flex flex-wrap gap-2">
              {lombaList.length === 0 && (
                <span className="text-xs text-slate-500">
                  Belum ada cabang lomba pada festival ini.
                </span>
              )}

              {lombaList.map((lomba) => {
                const aktif = form.syarat_event_ids.includes(lomba.id);

                return (
                  <button
                    key={lomba.id}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        syarat_event_ids: aktif
                          ? form.syarat_event_ids.filter((id) => id !== lomba.id)
                          : [...form.syarat_event_ids, lomba.id],
                      })
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${
                      aktif
                        ? "bg-sky-600 text-white ring-sky-600"
                        : "bg-white text-slate-600 ring-slate-200 hover:ring-sky-300"
                    }`}
                  >
                    {lomba.nama}
                  </button>
                );
              })}
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              Potongan tidak ditumpuk: sistem memakai satu aturan terbaik yang
              syaratnya terpenuhi.
            </p>
          </div>

          <label className="block text-xs font-medium text-slate-600 md:col-span-2">
            Catatan internal (opsional)
            <textarea
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              rows={2}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
            Aktifkan potongan
          </label>

          <button
            onClick={() => simpan.mutate()}
            disabled={
              simpan.isPending ||
              !form.nama.trim() ||
              (khususAdminEvent && !form.target_event_ids.length)
            }
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {simpan.isPending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Plus size={16} />
            )}
            {editingId ? "Simpan perubahan" : "Tambah aturan"}
          </button>

          {editingId && (
            <button
              onClick={() => {
                setEditingId(null);
                setForm(KOSONG);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
            >
              <X size={16} /> Batal
            </button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Ticket size={16} /> Daftar aturan
        </h2>

        {isLoading ? (
          <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
            <Loader2 size={16} className="animate-spin" /> Memuat aturan…
          </p>
        ) : rules.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
            Belum ada aturan. Potongan acara tidak akan muncul sampai panitia
            membuat dan mengaktifkannya.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {rules.map((rule) => (
              <article
                key={rule.id}
                className="rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      {rule.nama}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          rule.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {rule.is_active ? "Aktif" : "Mati"}
                      </span>
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      Potongan{" "}
                      <strong>
                        {rule.discount_type === "percent"
                          ? `${Number(rule.discount_value)}%`
                          : rupiah(rule.discount_value)}
                      </strong>{" "}
                      · minimal <strong>{rule.min_lomba}</strong> lomba lunas ·{" "}
                      {rule.festival?.nama || "Semua festival"}
                    </p>

                    <p className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarRange size={12} />
                        {rule.valid_from
                          ? tanggalWib(rule.valid_from)
                          : "tanpa batas awal"}{" "}
                        →{" "}
                        {rule.valid_to
                          ? tanggalWib(rule.valid_to)
                          : "tanpa batas akhir"}
                      </span>
                      {rule.sumber_dana && <span>Sumber: {rule.sumber_dana}</span>}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => ubahStatus.mutate(rule)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      <Power size={13} /> {rule.is_active ? "Matikan" : "Aktifkan"}
                    </button>

                    <button
                      onClick={() => setEditingId(rule.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      <Pencil size={13} /> Ubah
                    </button>

                    <button
                      onClick={() => hapus.mutate(rule.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 size={13} /> Hapus
                    </button>
                  </div>
                </div>

                {rule.catatan && (
                  <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                    {rule.catatan}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
