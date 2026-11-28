import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UserPlus, Users, Trash2, Loader2 } from "lucide-react";

import api from "@/lib/axios";

/**
 * Susunan panitia satu event.
 *
 * Sebelumnya penugasan panitia hanya bisa dilakukan dari halaman daftar
 * Admin Event, sehingga saat mengedit event tidak ada jalan untuk menambah
 * panitia. Kartu ini membaca dan mengubah penugasan langsung dari event.
 */
export default function EventPanitiaCard({ eventId, festivalId }) {
  const queryClient = useQueryClient();
  const [pilih, setPilih] = useState("");
  const [bukaFormBaru, setBukaFormBaru] = useState(false);
  const [akunBaru, setAkunBaru] = useState({
    nama: "",
    email: "",
    password: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["event-panitia", eventId],
    queryFn: async () => {
      const { data } = await api.get(`/panel/events/${eventId}/admins`);
      return data?.data ?? { panitia: [], kandidat: [] };
    },
    enabled: Boolean(eventId),
  });

  const segarkan = () => {
    queryClient.invalidateQueries({ queryKey: ["event-panitia", eventId] });
  };

  const tambah = useMutation({
    mutationFn: async (userId) => {
      const { data } = await api.post(`/panel/events/${eventId}/admins`, {
        user_id: userId,
      });
      return data;
    },
    onSuccess: (res) => {
      toast.success(res?.message || "Panitia ditambahkan.");
      setPilih("");
      segarkan();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Gagal menambah panitia.");
    },
  });

  const lepas = useMutation({
    mutationFn: async (userId) => {
      const { data } = await api.delete(
        `/panel/events/${eventId}/admins/${userId}`,
      );
      return data;
    },
    onSuccess: (res) => {
      toast.success(res?.message || "Panitia dilepas.");
      segarkan();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Gagal melepas panitia.");
    },
  });

  const buatAkun = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/admin-users", {
        nama: akunBaru.nama,
        email: akunBaru.email,
        password: akunBaru.password,
        password_confirmation: akunBaru.password,
        festival_id: festivalId,
      });

      const userId = data?.data?.id;
      if (userId) {
        await api.post(`/panel/events/${eventId}/admins`, { user_id: userId });
      }
      return data;
    },
    onSuccess: () => {
      toast.success("Akun panitia dibuat dan ditugaskan ke event ini.");
      setAkunBaru({ nama: "", email: "", password: "" });
      setBukaFormBaru(false);
      segarkan();
    },
    onError: (err) => {
      const errors = err?.response?.data?.errors;
      const detail = errors ? Object.values(errors).flat().join(" ") : "";
      toast.error(
        detail ||
          err?.response?.data?.message ||
          "Gagal membuat akun panitia.",
      );
    },
  });

  const panitia = data?.panitia ?? [];
  const kandidat = data?.kandidat ?? [];

  const kirimAkunBaru = (e) => {
    e.preventDefault();
    if (!festivalId) {
      toast.error("Festival event belum terisi — simpan data event dulu.");
      return;
    }
    buatAkun.mutate();
  };

  return (
    <div className="rounded-3xl border border-emerald-100 bg-emerald-50/40 p-6">
      <div className="flex items-start gap-3">
        <span className="rounded-2xl bg-white p-2 text-emerald-700 ring-1 ring-emerald-100">
          <Users size={18} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Panitia Event</h2>
          <p className="mt-1 text-sm text-slate-600">
            Panitia dapat memindai presensi, memverifikasi pembayaran, dan
            menilai karya pada event ini.
          </p>
        </div>
      </div>

      {isLoading ? (
        <p className="mt-4 text-sm text-slate-500">Memuat daftar panitia…</p>
      ) : panitia.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm text-slate-500">
          Belum ada panitia yang ditugaskan ke event ini.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {panitia.map((orang) => (
            <li
              key={orang.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {orang.nama}
                </p>
                <p className="text-xs text-slate-500">{orang.email}</p>
              </div>
              <button
                onClick={() => lepas.mutate(orang.id)}
                disabled={lepas.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={13} />
                Lepas
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <select
          value={pilih}
          onChange={(e) => setPilih(e.target.value)}
          className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">Pilih akun panitia…</option>
          {kandidat.map((orang) => (
            <option key={orang.id} value={orang.id}>
              {orang.nama} — {orang.email}
            </option>
          ))}
        </select>

        <button
          onClick={() => pilih && tambah.mutate(Number(pilih))}
          disabled={!pilih || tambah.isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {tambah.isPending ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <UserPlus size={15} />
          )}
          Tambah Panitia
        </button>
      </div>

      {kandidat.length === 0 && (
        <p className="mt-2 text-xs text-slate-500">
          Belum ada akun panitia lain di festival ini. Buat akun baru di bawah.
        </p>
      )}

      <button
        onClick={() => setBukaFormBaru((v) => !v)}
        className="mt-4 text-sm font-semibold text-emerald-700 underline-offset-2 hover:underline"
      >
        {bukaFormBaru ? "Tutup form akun baru" : "Buat akun panitia baru"}
      </button>

      {bukaFormBaru && (
        <form onSubmit={kirimAkunBaru} className="mt-3 space-y-2">
          <input
            type="text"
            required
            placeholder="Nama panitia"
            value={akunBaru.nama}
            onChange={(e) =>
              setAkunBaru((p) => ({ ...p, nama: e.target.value }))
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email (dipakai untuk login)"
            value={akunBaru.email}
            onChange={(e) =>
              setAkunBaru((p) => ({ ...p, email: e.target.value }))
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Sandi awal (minimal 6 karakter)"
            value={akunBaru.password}
            onChange={(e) =>
              setAkunBaru((p) => ({ ...p, password: e.target.value }))
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          />
          <button
            type="submit"
            disabled={buatAkun.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {buatAkun.isPending && (
              <Loader2 size={15} className="animate-spin" />
            )}
            Buat & Tugaskan
          </button>
        </form>
      )}
    </div>
  );
}
