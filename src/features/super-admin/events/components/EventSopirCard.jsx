import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bus, Plus, Trash2, UserPlus } from "lucide-react";
import { labelTitikTransport, namaTitikTransport } from "@/lib/transport";

import api from "@/lib/axios";

const KELAS =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm";

/**
 * Akun Sopir transportasi.
 *
 * Sopir hanya bisa memindai tiket transportasi pada jadwal (titik +
 * gelombang) yang ditugaskan di sini. Akun sopir tidak mendapat akses
 * Admin Event.
 */
export default function EventSopirCard({ eventId }) {
  const queryClient = useQueryClient();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [wa, setWa] = useState("");
  const [atur, setAtur] = useState(null);
  const [pilihan, setPilihan] = useState([]);

  const { data: sopirData, isLoading, isError } = useQuery({
    queryKey: ["event-drivers", eventId],
    queryFn: async () => (await api.get(`/panel/events/${eventId}/drivers`)).data,
  });

  const { data: slotData } = useQuery({
    queryKey: ["event-transport-slots", eventId],
    queryFn: async () =>
      (await api.get(`/panel/events/${eventId}/transport-slots`)).data,
  });

  const sopir = sopirData?.data || [];
  const slots = slotData?.data || [];

  const segarkan = () => {
    queryClient.invalidateQueries({ queryKey: ["event-drivers", eventId] });
    queryClient.invalidateQueries({ queryKey: ["event-transport-slots", eventId] });
  };

  const simpanSopir = useMutation({
    mutationFn: async () =>
      (
        await api.post(`/panel/events/${eventId}/drivers`, {
          nama,
          email,
          password: sandi || undefined,
          whatsapp: wa || undefined,
        })
      ).data,
    onSuccess: (res) => {
      toast.success(res?.message || "Akun sopir dibuat.");
      setNama("");
      setEmail("");
      setSandi("");
      setWa("");
      if (res?.data?.id) bukaAtur(sopir.find((orang) => orang.id === res.data.id) || res.data);
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal membuat akun sopir."),
  });

  const simpanTugas = useMutation({
    mutationFn: async () =>
      (
        await api.put(`/panel/events/${eventId}/drivers/${atur.id}/slots`, {
          slot_ids: pilihan,
        })
      ).data,
    onSuccess: (res) => {
      toast.success(res?.message || "Jadwal sopir disimpan.");
      setAtur(null);
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal menyimpan jadwal."),
  });

  const lepas = useMutation({
    mutationFn: async (id) =>
      (await api.delete(`/panel/events/${eventId}/drivers/${id}`)).data,
    onSuccess: (res) => {
      toast.success(res?.message || "Tugas sopir dilepas.");
      segarkan();
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal melepas tugas."),
  });

  const slotPerArah = useMemo(() => {
    const grup = { jemput: [], pulang: [] };

    slots.forEach((slot) => {
      (grup[slot.arah] ||= []).push(slot);
    });

    return grup;
  }, [slots]);

  const bukaAtur = (orang) => {
    setAtur(orang);
    setPilihan((orang.slots || []).map((s) => s.id));
  };

  return (
    <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-6">
      <div className="flex items-start gap-3">
        <span className="rounded-2xl bg-white p-2 text-sky-700 ring-1 ring-sky-100">
          <Bus size={18} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Akun Sopir</h2>
          <p className="mt-1 text-sm text-slate-600">
            Sopir login di halaman <strong>/sopir</strong> untuk memindai tiket
            penjemputan/pemulangan. Hanya jadwal yang ditugaskan yang muncul; tanpa
            akses Admin Event.
          </p>
        </div>
      </div>

      {isLoading ? (
        <p className="mt-4 text-sm text-slate-500">Memuat sopir…</p>
      ) : isError ? (
        <p role="alert" className="mt-4 text-sm text-rose-700">Daftar akun sopir gagal dimuat.</p>
      ) : sopir.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm text-slate-500">
          Belum ada akun sopir untuk kegiatan ini.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {sopir.map((orang) => (
            <li key={orang.id} className="rounded-2xl bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{orang.nama}</p>
                  <p className="truncate text-xs text-slate-500">{orang.email}</p>
                  <p className="mt-1 text-[11px] text-slate-600">
                    {(orang.slots || []).length === 0
                      ? "Belum ada jadwal"
                      : (orang.slots || [])
                          .map(
                            (s) =>
                              `${s.arah === "pulang" ? "Pulang" : "Jemput"} ${s.jam} ${labelTitikTransport(s.arah)}: ${namaTitikTransport(s)}`
                          )
                          .join(" · ")}
                  </p>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => bukaAtur(orang)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Atur jadwal
                  </button>
                  <button
                    type="button"
                    onClick={() => lepas.mutate(orang.id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 size={13} /> Lepas
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {atur && (
        <div className="mt-4 rounded-2xl border border-sky-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-800">
            Jadwal untuk {atur.nama}
          </p>

          {["jemput", "pulang"].map((arah) => (
            <div key={arah} className="mt-3">
              <p className="text-xs font-semibold uppercase text-slate-500">
                {arah === "pulang" ? "Pulang" : "Jemput"}
              </p>

              {slotPerArah[arah].length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada jadwal {arah}. Tambahkan di Aturan Harga → add-on.
                </p>
              ) : (
                <div className="mt-1 space-y-1">
                  {slotPerArah[arah].map((slot) => (
                    <label
                      key={slot.id}
                      className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={pilihan.includes(slot.id)}
                        onChange={(e) =>
                          setPilihan((prev) =>
                            e.target.checked
                              ? [...prev, slot.id]
                              : prev.filter((id) => id !== slot.id)
                          )
                        }
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      {slot.tanggal_label || slot.tanggal} · {slot.jam} WIB ·{" "}
                      {labelTitikTransport(slot.arah)}: {namaTitikTransport(slot)}
                      {slot.gelombang ? ` · ${slot.gelombang}` : ""}
                      {slot.sopir_user_id && slot.sopir_user_id !== atur.id
                        ? " (sudah ada sopir lain)"
                        : ""}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => simpanTugas.mutate()}
              disabled={simpanTugas.isPending}
              className="inline-flex h-10 items-center rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
            >
              Simpan jadwal
            </button>
            <button
              type="button"
              onClick={() => setAtur(null)}
              className="inline-flex h-10 items-center rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 rounded-2xl bg-white p-4">
        <p className="text-sm font-semibold text-slate-800">Buat akun sopir</p>
        <p className="text-xs text-slate-500">
          Berikan email & sandi ini ke sopir. Sandi kosong = sistem membuat sandi
          acak (atur ulang dari sini bila lupa).
        </p>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input aria-label="Nama sopir"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama sopir"
            className={KELAS}
          />
          <input aria-label="Email login"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email login"
            className={KELAS}
          />
          <input aria-label="Sandi (opsional)"
            value={sandi}
            onChange={(e) => setSandi(e.target.value)}
            placeholder="Sandi (opsional)"
            className={KELAS}
          />
          <input aria-label="WhatsApp (opsional)"
            value={wa}
            onChange={(e) => setWa(e.target.value)}
            placeholder="WhatsApp (opsional)"
            className={KELAS}
          />
        </div>

        <button
          type="button"
          onClick={() => simpanSopir.mutate()}
          disabled={simpanSopir.isPending || !nama || !email}
          className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          <Plus size={14} /> Buat akun sopir
        </button>
      </div>
    </div>
  );
}
