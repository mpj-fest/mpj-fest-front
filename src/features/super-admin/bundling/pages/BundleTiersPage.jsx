import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgePercent, Loader2, Plus, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";

import api from "@/lib/axios";
import { useAuthStore } from "@/app/store/authStore";
import { bundlingApi } from "@/features/bundling/api/bundlingApi";

const KOSONG = {
  festival_id: "",
  event_ids: [],
  min_events: 3,
  discount_percent: 10,
  label: "",
  is_active: true,
};

/**
 * Aturan diskon bundling. Angka TIDAK ditanam di kode: panitia menentukan
 * berapa lomba minimum dan berapa persen potongannya di sini.
 */
export default function BundleTiersPage() {
  const queryClient = useQueryClient();
  const khususAdminEvent =
    useAuthStore((state) => state.user?.role) === "admin_event";
  const [form, setForm] = useState(KOSONG);

  const { data: festivalData } = useQuery({
    queryKey: ["festivals-public"],
    queryFn: async () => {
      const res = await api.get("/festivals/public");
      return res.data;
    },
  });
  const festivals = festivalData?.data || [];

  const { data, isLoading } = useQuery({
    queryKey: ["admin-bundle-tiers"],
    queryFn: () => bundlingApi.adminTiers(),
  });
  const tiers = data?.data || [];

  // Cabang lomba yang bisa dipilih sebagai isi paket. Dibatasi festival yang
  // sedang dipilih supaya tidak tercampur antar edisi.
  const { data: lombaData } = useQuery({
    queryKey: ["cabang-lomba-bundling", form.festival_id],
    queryFn: async () => {
      const res = await api.get("/panel/events", { params: { jenis: "lomba" } });
      return (res.data?.data || []).filter(
        (e) =>
          !form.festival_id || String(e.festival?.id) === String(form.festival_id),
      );
    },
    staleTime: 300_000,
  });

  const cabangList = lombaData || [];

  const segarkan = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-bundle-tiers"] });

  const simpan = useMutation({
    mutationFn: () =>
      bundlingApi.createTier({
        festival_id: form.festival_id || null,
        min_events: Number(form.min_events),
        discount_percent: Number(form.discount_percent),
        label: form.label || null,
        is_active: form.is_active,
        event_ids: form.event_ids.length ? form.event_ids : null,
      }),
    onSuccess: () => {
      toast.success("Aturan bundling ditambahkan");
      setForm(KOSONG);
      segarkan();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal menyimpan aturan"),
  });

  const ubah = useMutation({
    mutationFn: ({ id, payload }) => bundlingApi.updateTier(id, payload),
    onSuccess: () => {
      toast.success("Aturan diperbarui");
      segarkan();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal memperbarui aturan"),
  });

  const hapus = useMutation({
    mutationFn: (id) => bundlingApi.deleteTier(id),
    onSuccess: () => {
      toast.success("Aturan dihapus");
      segarkan();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal menghapus aturan"),
  });

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <BadgePercent className="h-3.5 w-3.5" /> Bundling
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Aturan diskon</h1>
        <p className="text-sm text-slate-600">
          Diskon dihitung aplikasi dari tabel ini. Kosongkan festival untuk
          aturan yang berlaku di semua festival.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-800">Aturan baru</h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Festival</span>
            <select
              value={form.festival_id}
              onChange={(e) => setForm((f) => ({ ...f, festival_id: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Semua festival</option>
              {festivals.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nama}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Min. lomba</span>
            <input
              type="number"
              min={1}
              max={20}
              value={form.min_events}
              onChange={(e) => setForm((f) => ({ ...f, min_events: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Diskon (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={form.discount_percent}
              onChange={(e) =>
                setForm((f) => ({ ...f, discount_percent: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Label</span>
            <input
              value={form.label}
              onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              placeholder="Paket 4 lomba"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          <div className="sm:col-span-2">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Cabang lomba dalam paket
              <span className="ml-1 text-xs font-normal text-slate-400">
                {khususAdminEvent
                  ? "(wajib dipilih)"
                  : "(kosong = bebas cabang, cukup jumlah minimal)"}
              </span>
            </span>

            <div className="flex flex-wrap gap-2">
              {cabangList.length === 0 && (
                <span className="text-xs text-slate-400">
                  Belum ada cabang lomba untuk festival ini.
                </span>
              )}

              {cabangList.map((lomba) => {
                const aktif = form.event_ids.includes(lomba.id);

                return (
                  <button
                    key={lomba.id}
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        event_ids: aktif
                          ? f.event_ids.filter((id) => id !== lomba.id)
                          : [...f.event_ids, lomba.id],
                      }))
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${
                      aktif
                        ? "bg-emerald-600 text-white ring-emerald-600"
                        : "bg-white text-slate-600 ring-slate-200 hover:ring-emerald-300"
                    }`}
                  >
                    {lomba.nama}
                  </button>
                );
              })}
            </div>
          {khususAdminEvent && !form.event_ids.length && (
            <p className="mt-2 text-sm text-amber-800">
              Pilih minimal satu event yang Anda kelola. Aturan untuk semua event
              hanya bisa dibuat Super Admin.
            </p>
          )}

            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              Paket dengan cabang tertentu berlaku bila semua lomba yang dipilih
              peserta termasuk dalam daftar ini. Isi Min. lomba sesuai aturan
              (mis. 3 untuk paket "3 dari 4 cabang"); satu cabang pun boleh
              didiskon dengan Min. lomba 1. Nilai tidak bisa melebihi jumlah
              cabang yang dicentang.
            </p>
          </div>

          <label className="flex items-end gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300"
            />
            <span className="font-medium text-slate-700">Aktif</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => simpan.mutate()}
          disabled={
            simpan.isPending || (khususAdminEvent && !form.event_ids.length)
          }
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {simpan.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Simpan aturan
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-800">Aturan tersimpan</h2>

        {isLoading ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat…
          </p>
        ) : tiers.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Belum ada aturan — pendaftaran bundling tetap jalan tanpa diskon.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Min. lomba</th>
                  <th className="px-3 py-2">Diskon</th>
                  <th className="px-3 py-2">Label</th>
                  <th className="px-3 py-2">Cabang</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tiers.map((tier) => (
                  <tr key={tier.id}>
                    <td className="px-3 py-2 font-medium text-slate-800">
                      {tier.min_events}
                    </td>
                    <td className="px-3 py-2 text-slate-700">
                      {Number(tier.discount_percent)}%
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {tier.label || "-"}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-500">
                      {Array.isArray(tier.event_ids) && tier.event_ids.length
                        ? tier.event_ids
                            .map(
                              (id) =>
                                cabangList.find((lomba) => lomba.id === id)
                                  ?.nama || `#${id}`,
                            )
                            .join(", ")
                        : "Semua cabang"}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={[
                          "rounded-full px-2 py-0.5 text-xs font-semibold",
                          tier.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500",
                        ].join(" ")}
                      >
                        {tier.is_active ? "aktif" : "nonaktif"}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            ubah.mutate({
                              id: tier.id,
                              payload: {
                                festival_id: tier.festival_id || null,
                                min_events: tier.min_events,
                                discount_percent: tier.discount_percent,
                                label: tier.label,
                                is_active: !tier.is_active,
                                event_ids: tier.event_ids || null,
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                        >
                          <Power className="h-3 w-3" />
                          {tier.is_active ? "Matikan" : "Aktifkan"}
                        </button>
                        <button
                          type="button"
                          onClick={() => hapus.mutate(tier.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2 py-1 text-xs text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3 w-3" /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
