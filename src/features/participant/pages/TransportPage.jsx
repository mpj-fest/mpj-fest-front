import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bus, Clock, MapPin, Ticket } from "lucide-react";
import { toast } from "sonner";
import { labelTitikTransport, namaTitikTransport } from "@/lib/transport";

import { transportApi } from "../api/transportApi";

const labelArah = (arah) => (arah === "pulang" ? "Pulang" : "Jemput");

/**
 * Pilih Jadwal Transportasi (Portal Peserta).
 *
 * Untuk peserta yang sudah lunas tapi belum menempati slot: pilih tanggal,
 * titik jemput, gelombang, dan jam WIB tanpa masuk checkout lagi. Slot yang
 * dipilih langsung mengunci kursi, dan tiket QR per arah terbit otomatis.
 */
export default function TransportPage() {
  const queryClient = useQueryClient();
  const [pilihan, setPilihan] = useState({});

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["my-transport"],
    queryFn: transportApi.ringkasan,
  });

  const registrations = data?.data || [];

  useEffect(() => {
    const awal = {};

    registrations.forEach((reg) => {
      reg.addons.forEach((addon) => {
        const terisi = {};

        (addon.tiket || []).forEach((tiket) => {
          if (tiket.slot_id) terisi[tiket.arah] = tiket.slot_id;
        });

        awal[addon.registration_addon_id] = terisi;
      });
    });

    setPilihan(awal);
  }, [data]);

  const pilih = useMutation({
    mutationFn: ({ id, slot }) => transportApi.pilih(id, slot),
    onSuccess: (res) => {
      toast.success(res?.message || "Jadwal transportasi tersimpan");
      queryClient.invalidateQueries({ queryKey: ["my-transport"] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
    onError: (err) =>
      toast.error(
        err?.response?.data?.message || "Jadwal gagal disimpan. Coba lagi."
      ),
  });

  const ubahPilihan = (addonId, arah, slotId) =>
    setPilihan((prev) => ({
      ...prev,
      [addonId]: { ...(prev[addonId] || {}), [arah]: slotId },
    }));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-200">
          <Bus size={20} className="text-emerald-600" />
        </div>

        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Pilih Jadwal Transportasi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pilih tanggal, titik jemput, gelombang, dan jam WIB. Tidak perlu
            daftar atau bayar ulang, tiket QR per arah terbit otomatis.
          </p>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Memuat jadwal transportasi…</p>
      ) : !isSuccess ? (
        <p className="text-sm text-slate-700">Jadwal transportasi belum bisa dimuat.</p>
      ) : registrations.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-sm text-slate-600">
          Belum ada add-on transportasi di pendaftaran Anda.
        </div>
      ) : (
        registrations.map((reg) => (
          <div
            key={reg.registration_id}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold text-slate-900">
                  {reg.event?.nama || "Event"}
                </h2>
                <p className="text-xs text-slate-500">
                  {reg.peserta_nama || "Peserta"}
                  {reg.event?.lokasi ? ` · ${reg.event.lokasi}` : ""}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ${
                  reg.lunas
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                    : "bg-amber-50 text-amber-700 ring-amber-200"
                }`}
              >
                {reg.lunas ? "Lunas" : "Belum lunas"}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {reg.addons.map((addon) => {
                const dipilih = pilihan[addon.registration_addon_id] || {};
                const arahList = Object.keys(addon.jadwal || {});

                return (
                  <div
                    key={addon.registration_addon_id}
                    className="rounded-xl bg-slate-50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">
                        {addon.nama}
                      </p>
                      {addon.lengkap ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          Jadwal sudah tercatat
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                          Belum pilih jadwal
                        </span>
                      )}
                    </div>

                    {(addon.tiket || []).length > 0 && (
                      <div className="mt-2 space-y-1">
                        {addon.tiket.map((tiket) => (
                          <p
                            key={`${tiket.arah}-${tiket.kode}`}
                            className="flex flex-wrap items-center gap-2 text-xs text-slate-600"
                          >
                            <Ticket size={14} className="text-slate-500" />
                            <span className="font-semibold text-slate-800">
                              {labelArah(tiket.arah)}
                            </span>
                            {reg.lunas ? (
                              <span className="font-mono">{tiket.kode}</span>
                            ) : (
                              <span>Kode tiket terbit setelah pembayaran lunas</span>
                            )}
                            {tiket.sudah_naik ? (
                              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                Sudah Naik
                              </span>
                            ) : null}
                          </p>
                        ))}
                      </div>
                    )}

                    {!reg.lunas ? (
                      <p className="mt-3 text-xs text-amber-700">
                        Selesaikan pembayaran dulu. Setelah lunas, jadwal bisa
                        dipilih di halaman ini tanpa checkout ulang.
                      </p>
                    ) : arahList.length === 0 ? (
                      <p className="mt-3 text-xs text-slate-500">
                        Panitia belum memasang jadwal untuk add-on ini.
                      </p>
                    ) : (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {arahList.map((arah) => {
                          const opsi = addon.jadwal[arah] || [];
                          const sudah = (addon.tiket || []).some(
                            (t) => t.arah === arah && t.slot_id
                          );

                          return (
                            <label
                              key={arah}
                              className="text-[11px] font-medium text-slate-600"
                            >
                              {labelArah(arah)}
                              <select
                                value={dipilih[arah] || ""}
                                disabled={sudah}
                                onChange={(e) =>
                                  ubahPilihan(
                                    addon.registration_addon_id,
                                    arah,
                                    Number(e.target.value)
                                  )
                                }
                                className="mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm disabled:bg-slate-100"
                              >
                                <option value="">Pilih jadwal</option>

                                {opsi.map((slot) => (
                                  <option
                                    key={slot.id}
                                    value={slot.id}
                                    disabled={slot.sisa === 0}
                                  >
                                    {slot.tanggal_label} · {slot.jam} WIB ·{" "}
                                    {labelTitikTransport(arah)}: {namaTitikTransport(slot)}
                                    {slot.gelombang ? ` · ${slot.gelombang}` : ""}
                                    {slot.sisa === null
                                      ? ""
                                      : ` · sisa ${slot.sisa}`}
                                  </option>
                                ))}
                              </select>

                              {sudah && (
                                <span className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                                  <Clock size={12} /> Sudah tercatat. Hubungi
                                  sekretariat bila perlu diubah.
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {reg.lunas && arahList.length > 0 && !addon.lengkap && (
                      <button
                        type="button"
                        onClick={() =>
                          pilih.mutate({
                            id: addon.registration_addon_id,
                            slot: dipilih,
                          })
                        }
                        disabled={pilih.isPending}
                        className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <MapPin size={16} /> Simpan jadwal
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
