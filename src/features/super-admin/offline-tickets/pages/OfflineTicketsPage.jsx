import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, RefreshCw, Search, Trash2, Ticket, Loader2 } from "lucide-react";

import api from "@/lib/axios";

const KELAS =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

/** Catatan nama pembeli tiket offline (tanpa akun) — hanya mendata nama. */
export default function OfflineTicketsPage() {
  const queryClient = useQueryClient();
  const [eventId, setEventId] = useState("");
  const [q, setQ] = useState("");
  const [cari, setCari] = useState("");
  const [form, setForm] = useState({
    event_id: "",
    nama: "",
    layanan: "",
    jumlah: 1,
    tanggal: "",
    catatan: "",
  });

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["offline-tickets", eventId, cari],
    queryFn: async () =>
      (
        await api.get("/offline-tickets", {
          params: {
            ...(eventId ? { event_id: eventId } : {}),
            ...(cari ? { q: cari } : {}),
          },
        })
      ).data,
  });

  const events = data?.data?.events || [];
  const rows = data?.data?.rows || [];
  const total = data?.data?.total || 0;

  const segarkan = () =>
    queryClient.invalidateQueries({ queryKey: ["offline-tickets"] });

  const simpan = useMutation({
    mutationFn: async () => (await api.post("/offline-tickets", form)).data,
    onSuccess: (res) => {
      toast.success(res?.message || "Nama pembeli dicatat.");
      setForm((f) => ({
        ...f,
        nama: "",
        layanan: "",
        jumlah: 1,
        tanggal: "",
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

  const hapus = useMutation({
    mutationFn: async (id) => (await api.delete(`/offline-tickets/${id}`)).data,
    onSuccess: () => {
      toast.success("Catatan dihapus.");
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal menghapus."),
  });

  const kirim = (e) => {
    e.preventDefault();
    if (!form.nama.trim()) return toast.error("Nama pembeli wajib diisi.");
    simpan.mutate();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Ticket size={22} className="text-[#2a7d4b]" />
          Pembeli Tiket Offline
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Catatan nama pembeli tiket di lokasi (tanpa akun MPJ Fest), hanya mendata nama agar tercatat.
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
              <option value="">Pilih event</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.nama}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Nama pembeli
            <input
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="Contoh: Budi Santoso / Rombongan A"
              className={`mt-1 ${KELAS}`}
            />
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Layanan (opsional)
            <input
              value={form.layanan}
              onChange={(e) => setForm({ ...form, layanan: e.target.value })}
              placeholder="Contoh: Hanya Penjemputan"
              className={`mt-1 ${KELAS}`}
            />
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Jumlah
            <input
              type="number"
              min={1}
              value={form.jumlah}
              onChange={(e) =>
                setForm({ ...form, jumlah: Number(e.target.value) || 1 })
              }
              className={`mt-1 ${KELAS}`}
            />
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Tanggal (opsional)
            <input
              type="date"
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              className={`mt-1 ${KELAS}`}
            />
          </label>

          <label className="block text-xs font-semibold text-slate-600">
            Catatan (opsional)
            <input
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              placeholder="Contoh: bayar tunai di lokasi"
              className={`mt-1 ${KELAS}`}
            />
          </label>
        </div>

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
          Catat Nama
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900">
            Daftar nama ({rows.length} catatan · {total} tiket)
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Pilih event"
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs"
            >
              <option value="">Semua event</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.nama}
                </option>
              ))}
            </select>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCari(q.trim());
              }}
              className="flex items-center gap-1.5"
            >
              <input aria-label="Cari nama"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari nama…"
                className="h-10 rounded-xl border border-slate-200 px-3 text-xs"
              />
              <button aria-label="Cari tiket"
                type="submit"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <Search size={14} />
              </button>
            </form>
            <button
              type="button"
              onClick={segarkan}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw size={13} className={isFetching ? "animate-spin" : ""} />
              Muat ulang
            </button>
          </div>
        </div>

        {isLoading ? (
          <p className="mt-3 text-sm text-slate-500">Memuat…</p>
        ) : rows.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Belum ada nama pembeli tiket offline.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3">Nama</th>
                  <th className="py-2 pr-3">Event</th>
                  <th className="py-2 pr-3">Layanan</th>
                  <th className="py-2 pr-3">Jumlah</th>
                  <th className="py-2 pr-3">Tanggal</th>
                  <th className="py-2 pr-3">Catatan</th>
                  <th className="py-2 pr-3">Dicatat</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-bold text-slate-900">
                      {r.nama}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {r.event || "-"}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {r.layanan || "-"}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">{r.jumlah}</td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {r.tanggal || "-"}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {r.catatan || "-"}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-500">
                      {r.pencatat || "-"}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => hapus.mutate(r.id)}
                        disabled={hapus.isPending}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                        title="Hapus"
                      >
                        <Trash2 size={13} />
                      </button>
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
