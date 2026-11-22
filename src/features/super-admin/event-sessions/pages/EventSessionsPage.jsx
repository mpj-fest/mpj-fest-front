import { useEffect, useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CalendarClock,
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Users,
  Power,
} from "lucide-react";

import { eventSessionApi } from "@/features/attendance/api/eventSessionApi";
import LoadingState from "@/components/shared/LoadingState";

const FORM_KOSONG = {
  nama: "",
  keterangan: "",
  mulai: "",
  selesai: "",
  is_active: true,
};

const keLokal = (nilai) => {
  if (!nilai) return "";
  const teks = String(nilai).replace(" ", "T");
  return teks.slice(0, 16);
};

const keTampilan = (nilai) => {
  if (!nilai) return "Tanpa batas waktu";
  return String(nilai).replace("T", " ").slice(0, 16);
};

export default function EventSessionsPage() {
  const queryClient = useQueryClient();

  const [eventId, setEventId] = useState("");
  const [form, setForm] = useState(FORM_KOSONG);
  const [editId, setEditId] = useState(null);

  const { data: daftarEvent = [], isLoading: loadingEvent } = useQuery({
    queryKey: ["event-sessions", "events"],
    queryFn: eventSessionApi.daftarEventAcara,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!eventId && daftarEvent.length > 0) {
      setEventId(String(daftarEvent[0].id));
    }
  }, [daftarEvent, eventId]);

  const {
    data: sesiData,
    isLoading: loadingSesi,
  } = useQuery({
    queryKey: ["event-sessions", "list", String(eventId)],
    queryFn: () => eventSessionApi.daftar(eventId),
    enabled: Boolean(eventId),
  });

  const sesi = sesiData?.data || [];
  const eventTerpilih = useMemo(
    () => daftarEvent.find((e) => String(e.id) === String(eventId)),
    [daftarEvent, eventId],
  );

  const segarkan = () =>
    queryClient.invalidateQueries({
      queryKey: ["event-sessions", "list", String(eventId)],
    });

  const simpan = useMutation({
    mutationFn: (payload) =>
      editId
        ? eventSessionApi.ubah(editId, payload)
        : eventSessionApi.buat({ event_id: Number(eventId), ...payload }),
    onSuccess: () => {
      toast.success(editId ? "Sesi diperbarui." : "Sesi ditambahkan.");
      setForm(FORM_KOSONG);
      setEditId(null);
      segarkan();
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Gagal menyimpan sesi.",
      );
    },
  });

  const hapus = useMutation({
    mutationFn: (id) => eventSessionApi.hapus(id),
    onSuccess: () => {
      toast.success("Sesi dihapus.");
      segarkan();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Gagal menghapus sesi.");
    },
  });

  const ubahSesi = useMutation({
    mutationFn: ({ id, payload }) => eventSessionApi.ubah(id, payload),
    onSuccess: () => segarkan(),
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Gagal mengubah sesi.");
    },
  });

  const urutkan = useMutation({
    mutationFn: ({ ids }) => eventSessionApi.urutkan(Number(eventId), ids),
    onSuccess: () => segarkan(),
    onError: () => toast.error("Gagal mengubah urutan sesi."),
  });

  const kirim = (e) => {
    e.preventDefault();

    if (!eventId) {
      toast.error("Pilih acara dulu.");
      return;
    }

    simpan.mutate({
      nama: form.nama.trim(),
      keterangan: form.keterangan.trim() || null,
      mulai: form.mulai || null,
      selesai: form.selesai || null,
      is_active: form.is_active,
    });
  };

  const mulaiEdit = (item) => {
    setEditId(item.id);
    setForm({
      nama: item.nama || "",
      keterangan: item.keterangan || "",
      mulai: keLokal(item.mulai),
      selesai: keLokal(item.selesai),
      is_active: Boolean(item.is_active),
    });
  };

  const geser = (index, arah) => {
    const target = index + arah;

    if (target < 0 || target >= sesi.length) return;

    const ids = sesi.map((s) => s.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];

    urutkan.mutate({ ids });
  };

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
            <CalendarClock size={12} />
            Sesi Absensi
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            Sesi Acara / Multaqo
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Absensi acara bisa dipecah per sesi. Peserta boleh hadir di semua
            sesi, tetapi hanya tercatat satu kali di sesi yang sama. Acara tanpa
            sesi tetap memakai absensi sekali scan. Cabang lomba tidak memakai
            sesi.
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Pilih acara
        </label>

        <select
          value={eventId}
          onChange={(e) => {
            setEventId(e.target.value);
            setEditId(null);
            setForm(FORM_KOSONG);
          }}
          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 focus:border-sky-400 focus:outline-none"
          disabled={loadingEvent}
        >
          {daftarEvent.length === 0 && (
            <option value="">Belum ada acara non-lomba</option>
          )}

          {daftarEvent.map((event) => (
            <option key={event.id} value={event.id}>
              {event.nama}
            </option>
          ))}
        </select>

        {eventTerpilih && (
          <p className="mt-2 text-xs text-slate-400">
            {sesi.length} sesi terdaftar · absensi peserta tercatat per sesi
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="font-semibold text-slate-900">Daftar sesi</h2>
          </div>

          {loadingSesi ? (
            <LoadingState label="Memuat sesi…" />
          ) : sesi.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarClock size={36} className="mx-auto text-slate-300" />

              <h3 className="mt-3 font-semibold text-slate-900">
                Belum ada sesi
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Acara ini masih memakai absensi sekali scan. Tambahkan sesi di
                samping untuk memecah kehadiran.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {sesi.map((item, index) => (
                <li key={item.id} className="px-6 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400">
                          #{index + 1}
                        </span>

                        <h3 className="font-semibold text-slate-900">
                          {item.nama}
                        </h3>

                        {!item.is_active && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                            nonaktif
                          </span>
                        )}
                      </div>

                      {item.keterangan && (
                        <p className="mt-1 text-sm text-slate-500">
                          {item.keterangan}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-slate-500">
                        {keTampilan(item.mulai)} — {keTampilan(item.selesai)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <Users size={12} />
                        {item.attendances_count ?? 0} hadir
                      </span>

                      <button
                        type="button"
                        onClick={() => geser(index, -1)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                        title="Naikkan"
                      >
                        <ArrowUp size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => geser(index, 1)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                        title="Turunkan"
                      >
                        <ArrowDown size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          ubahSesi.mutate({
                            id: item.id,
                            payload: { is_active: !item.is_active },
                          })
                        }
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                        title={item.is_active ? "Nonaktifkan" : "Aktifkan"}
                      >
                        <Power size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => mulaiEdit(item)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                        title="Ubah"
                      >
                        <Pencil size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Hapus sesi "${item.nama}"?`)) {
                            hapus.mutate(item.id);
                          }
                        }}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-500 hover:bg-rose-50"
                        title="Hapus"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form
          onSubmit={(e) => {
            if (editId) {
              e.preventDefault();
              simpan.mutate({
                nama: form.nama.trim(),
                keterangan: form.keterangan.trim() || null,
                mulai: form.mulai || null,
                selesai: form.selesai || null,
                is_active: form.is_active,
              });
              return;
            }

            kirim(e);
          }}
          className="h-fit rounded-3xl border border-slate-200 bg-white p-6"
        >
          <h2 className="font-semibold text-slate-900">
            {editId ? "Ubah sesi" : "Tambah sesi"}
          </h2>

          <div className="mt-4 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500">
                Nama sesi
              </label>

              <input
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                placeholder="Sesi 1 — Pembukaan"
                required
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500">
                Keterangan (opsional)
              </label>

              <input
                value={form.keterangan}
                onChange={(e) =>
                  setForm({ ...form, keterangan: e.target.value })
                }
                placeholder="Ruang utama, aula, dsb."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500">
                Mulai
              </label>

              <input
                type="datetime-local"
                value={form.mulai}
                onChange={(e) => setForm({ ...form, mulai: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500">
                Selesai
              </label>

              <input
                type="datetime-local"
                value={form.selesai}
                onChange={(e) => setForm({ ...form, selesai: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300"
              />
              Sesi aktif (bisa dipilih saat scan)
            </label>

            <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
              Kosongkan waktu mulai/selesai bila sesi boleh discan kapan saja.
            </p>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={simpan.isPending || !eventId}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
              >
                <Plus size={16} />
                {editId ? "Simpan perubahan" : "Tambah sesi"}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditId(null);
                    setForm(FORM_KOSONG);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
