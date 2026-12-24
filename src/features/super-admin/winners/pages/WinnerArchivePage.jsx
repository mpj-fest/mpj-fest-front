import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Crown, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import api from "@/lib/axios";

const KOSONG = {
  festival_id: "",
  edisi: "",
  cabang: "",
  peringkat: 1,
  nama_pemenang: "",
  asal_lembaga: "",
  keterangan: "",
  is_published: true,
  urutan: 0,
};

/**
 * Arsip juara MPJ Fest (Museum Digital).
 *
 * Data diisi manual karena edisi lalu tidak lagi punya registrasi aktif.
 * Baris yang belum diterbitkan tidak tampil di landing page.
 */
export default function WinnerArchivePage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(KOSONG);
  const [editingId, setEditingId] = useState(null);

  const { data: festivalData } = useQuery({
    queryKey: ["festivals-public"],
    queryFn: async () => (await api.get("/festivals/public")).data,
  });
  const festivals = festivalData?.data || [];

  const { data, isLoading } = useQuery({
    queryKey: ["admin-winners"],
    queryFn: async () => (await api.get("/admin/winners")).data,
  });
  const rows = data?.data || [];

  const segarkan = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-winners"] });

  useEffect(() => {
    if (!editingId) return;
    const row = rows.find((item) => item.id === editingId);
    if (!row) return;

    setForm({
      festival_id: row.festival_id ? String(row.festival_id) : "",
      edisi: row.edisi || "",
      cabang: row.cabang || "",
      peringkat: row.peringkat ?? 1,
      nama_pemenang: row.nama_pemenang || "",
      asal_lembaga: row.asal_lembaga || "",
      keterangan: row.keterangan || "",
      is_published: Boolean(row.is_published),
      urutan: row.urutan ?? 0,
    });
  }, [editingId, rows]);

  const payload = () => ({
    festival_id: form.festival_id ? Number(form.festival_id) : null,
    edisi: form.edisi.trim(),
    cabang: form.cabang.trim(),
    peringkat: Number(form.peringkat),
    nama_pemenang: form.nama_pemenang.trim(),
    asal_lembaga: form.asal_lembaga.trim() || null,
    keterangan: form.keterangan.trim() || null,
    is_published: Boolean(form.is_published),
    urutan: Number(form.urutan) || 0,
  });

  const simpan = useMutation({
    mutationFn: () =>
      editingId
        ? api.put(`/admin/winners/${editingId}`, payload())
        : api.post("/admin/winners", payload()),
    onSuccess: () => {
      toast.success(editingId ? "Arsip diperbarui" : "Arsip ditambahkan");
      setForm(KOSONG);
      setEditingId(null);
      segarkan();
    },
    onError: (err) =>
      toast.error(
        err.response?.data?.message ||
          Object.values(err.response?.data?.errors || {})?.[0]?.[0] ||
          "Gagal menyimpan arsip"
      ),
  });

  const hapus = useMutation({
    mutationFn: (id) => api.delete(`/admin/winners/${id}`),
    onSuccess: () => {
      toast.success("Arsip dihapus");
      segarkan();
    },
    onError: () => toast.error("Gagal menghapus arsip"),
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Crown size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Arsip Juara
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Pemenang edisi sebelumnya. Hanya baris berstatus terbit yang
              tampil di landing page pada bagian Museum Digital.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Edisi</span>
            <input
              value={form.edisi}
              onChange={(e) => setForm({ ...form, edisi: e.target.value })}
              placeholder="MPJ Fest 2025"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Cabang</span>
            <input
              value={form.cabang}
              onChange={(e) => setForm({ ...form, cabang: e.target.value })}
              placeholder="Film Pendek"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Peringkat
            </span>
            <select
              value={form.peringkat}
              onChange={(e) => setForm({ ...form, peringkat: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  Juara {n}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Nama pemenang
            </span>
            <input
              value={form.nama_pemenang}
              onChange={(e) =>
                setForm({ ...form, nama_pemenang: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Asal pesantren (opsional)
            </span>
            <input
              value={form.asal_lembaga}
              onChange={(e) =>
                setForm({ ...form, asal_lembaga: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Festival terkait (opsional)
            </span>
            <select
              value={form.festival_id}
              onChange={(e) => setForm({ ...form, festival_id: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">Tidak ditautkan</option>
              {festivals.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nama}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm md:col-span-2">
            <span className="mb-1 block font-medium text-slate-700">
              Keterangan (opsional)
            </span>
            <input
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              placeholder="Judul karya, catatan juri, dll."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="flex items-end gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) =>
                setForm({ ...form, is_published: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300"
            />
            <span className="font-medium text-slate-700">
              Terbitkan di landing page
            </span>
          </label>
        </div>

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={() => simpan.mutate()}
            disabled={simpan.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {simpan.isPending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Plus size={16} />
            )}
            {editingId ? "Simpan perubahan" : "Tambah arsip"}
          </button>

          {editingId && (
            <button
              type="button"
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
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {isLoading ? (
          <div className="flex items-center justify-center p-10 text-slate-500">
            <Loader2 className="animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Edisi</th>
                  <th className="px-4 py-3">Cabang</th>
                  <th className="px-4 py-3">Peringkat</th>
                  <th className="px-4 py-3">Pemenang</th>
                  <th className="px-4 py-3">Asal</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      Belum ada arsip juara.
                    </td>
                  </tr>
                )}

                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {row.edisi}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{row.cabang}</td>
                    <td className="px-4 py-3 text-slate-600">
                      Juara {row.peringkat}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {row.nama_pemenang}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {row.asal_lembaga || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          row.is_published
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {row.is_published ? "terbit" : "draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(row.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                        >
                          <Pencil size={12} /> Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => hapus.mutate(row.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2 py-1 text-xs text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 size={12} /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
