import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, CreditCard, Loader2, Printer, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import api from "@/lib/axios";
import {
  cetakKartu,
  desainLengkap,
  inisial,
  kartuHtml,
  muatA4,
} from "../lib/cardLayout";
import { TANPA_REGION, namaRegion, opsiRegion, saringRegion } from "../idCardRegions";

/**
 * ID Card panitia & peserta.
 *
 * Data diambil dari sistem: penugasan `event_admins` untuk panitia dan daftar
 * registrasi lunas untuk peserta. Tidak ada input ulang data pribadi; Super
 * Admin hanya melengkapi divisi/jabatan panitia dan bisa mengunggah foto bila
 * peserta belum sempat mengirim sendiri dari halaman profil.
 *
 * Cetak memakai jendela cetak browser (pratinjau + simpan sebagai PDF) dengan
 * tata letak dari panel Desain ID Card: tegak/mendatar, ukuran kartu, jumlah
 * kolom, foto, dan QR kehadiran.
 */

const esc = (teks) =>
  String(teks ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function Avatar({ row }) {
  if (row.photo_url) {
    return (
      <img
        src={row.photo_url}
        alt=""
        className="h-10 w-10 rounded-full object-cover ring-2 ring-white"
      />
    );
  }

  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
      {inisial(row.nama)}
    </span>
  );
}

export default function IdCardPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("peserta");
  const [festivalId, setFestivalId] = useState("");
  const [eventId, setEventId] = useState("");
  const [cari, setCari] = useState("");
  const [region, setRegion] = useState("");
  const [statusBayar, setStatusBayar] = useState("lunas");
  const [dipilih, setDipilih] = useState([]);
  const inputFoto = useRef(null);
  const [targetFoto, setTargetFoto] = useState(null);

  const { data: festivalData } = useQuery({
    queryKey: ["festivals-public"],
    queryFn: async () => (await api.get("/festivals/public")).data,
  });
  const festivals = festivalData?.data || [];

  const { data: eventData } = useQuery({
    queryKey: ["events-id-card", festivalId],
    queryFn: async () => {
      const res = await api.get("/events", {
        params: {
          per_page: 200,
          ...(festivalId ? { festival_id: festivalId } : {}),
        },
      });
      const rows = res.data?.data;
      return Array.isArray(rows) ? rows : rows?.data || [];
    },
    staleTime: 120_000,
  });
  const events = eventData || [];

  const { data: panitiaData, isLoading: loadingPanitia } = useQuery({
    queryKey: ["id-card-panitia", eventId, festivalId, cari],
    queryFn: async () => {
      const res = await api.get("/admin/id-cards/panitia", {
        params: {
          ...(eventId ? { event_id: eventId } : {}),
          ...(festivalId ? { festival_id: festivalId } : {}),
          ...(cari ? { q: cari } : {}),
        },
      });
      return res.data;
    },
    enabled: tab === "panitia",
  });

  const { data: pesertaData, isLoading: loadingPeserta } = useQuery({
    queryKey: ["id-card-peserta", eventId, cari, statusBayar],
    queryFn: async () => {
      const res = await api.get("/admin/id-cards/peserta", {
        params: {
          event_id: eventId,
          status: statusBayar,
          ...(cari ? { q: cari } : {}),
        },
      });
      return res.data;
    },
    enabled: tab === "peserta" && Boolean(eventId),
  });

  const { data: desainData } = useQuery({
    queryKey: ["id-card-design", eventId],
    queryFn: async () => {
      const res = await api.get("/admin/id-cards/designs", {
        params: eventId ? { event_id: eventId } : {},
      });
      return res.data;
    },
    enabled: Boolean(eventId),
  });

  const desainAktif = useMemo(() => {
    const daftar = desainData?.data || [];
    return desainLengkap(daftar.find((d) => d.jenis === tab) || null);
  }, [desainData, tab]);

  const regions = useMemo(() => opsiRegion(pesertaData?.data || []), [pesertaData]);
  const rows = useMemo(() => {
    if (tab === "panitia") return panitiaData?.data || [];
    return saringRegion(pesertaData?.data || [], region);
  }, [tab, panitiaData, pesertaData, region]);

  const simpanPanitia = useMutation({
    mutationFn: ({ id, divisi, jabatan }) =>
      api.put(`/admin/id-cards/panitia/${id}`, { divisi, jabatan }),
    onSuccess: () => {
      toast.success("Data panitia disimpan");
      queryClient.invalidateQueries({ queryKey: ["id-card-panitia"] });
    },
    onError: () => toast.error("Gagal menyimpan data panitia"),
  });

  const unggahFoto = useMutation({
    mutationFn: async ({ row, file }) => {
      const body = new FormData();
      body.append("photo", file);

      const res = await api.post(
        `/admin/id-cards/${tab}/${row.id}/photo`,
        body,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      return res.data;
    },
    onSuccess: () => {
      toast.success("Foto tersimpan. Kartu sudah memuat foto ini.");
      queryClient.invalidateQueries({ queryKey: [`id-card-${tab}`] });
      setTargetFoto(null);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Gagal mengunggah foto.");
      setTargetFoto(null);
    },
  });

  const hapusFoto = useMutation({
    mutationFn: ({ row }) => api.delete(`/admin/id-cards/${tab}/${row.id}/photo`),
    onSuccess: () => {
      toast.success("Foto dihapus.");
      queryClient.invalidateQueries({ queryKey: [`id-card-${tab}`] });
    },
    onError: () => toast.error("Gagal menghapus foto."),
  });

  const pilihSemua = (checked) =>
    setDipilih(checked ? rows.map((row) => row.id) : []);

  const pilihFoto = (row) => {
    setTargetFoto(row);
    inputFoto.current?.click();
  };

  const kirimFoto = (file) => {
    if (!file || !targetFoto) return;

    if (file.size > 4 * 1024 * 1024) {
      toast.error("Ukuran foto maksimal 4 MB.");
      return;
    }

    unggahFoto.mutate({ row: targetFoto, file });
  };

  const cetak = () => {
    const terpilih = rows.filter((row) => dipilih.includes(row.id));

    if (terpilih.length === 0) {
      toast.error("Pilih minimal satu kartu untuk dicetak.");
      return;
    }

    const html = terpilih.map((row) => kartuHtml(row, tab, desainAktif)).join("");

    if (!cetakKartu(html, desainAktif)) {
      toast.error("Popup diblokir. Izinkan popup untuk mencetak ID Card.");
    }
  };

  const isLoading = tab === "panitia" ? loadingPanitia : loadingPeserta;
  // Sama dengan lembar cetak: kolom dibatasi yang benar-benar muat di A4.
  const jumlahKolom = muatA4(desainAktif).kolom;

  return (
    <div className="space-y-6">
      <input aria-label="Berkas gambar kartu"
        ref={inputFoto}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          kirimFoto(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <div className="rounded-3xl border border-slate-200 bg-white p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
            <CreditCard size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              ID Card
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Kartu tegak berfoto dengan QR kehadiran. Tata letak mengikuti
              panel Desain ID Card, foto bisa diunggah peserta sendiri atau oleh
              panitia di sini.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: "peserta", label: "ID Card Peserta" },
            { id: "panitia", label: "ID Card Panitia" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setRegion("");
                setDipilih([]);
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === item.id
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={`mt-5 grid gap-4 ${tab === "peserta" ? "md:grid-cols-5" : "md:grid-cols-4"}`}>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Festival</span>
            <select
              value={festivalId}
              onChange={(e) => {
                setFestivalId(e.target.value);
                setEventId("");
                setRegion("");
                setDipilih([]);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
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
            <span className="mb-1 block font-medium text-slate-700">
              Event {tab === "peserta" && <span className="text-rose-500">*</span>}
            </span>
            <select
              value={eventId}
              onChange={(e) => {
                setEventId(e.target.value);
                setRegion("");
                setDipilih([]);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">Semua event</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.nama}
                </option>
              ))}
            </select>
          </label>

          {tab === "peserta" && (
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Regional</span>
              <select
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  setDipilih([]);
                }}
                disabled={!eventId}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50"
              >
                <option value="">Semua regional</option>
                {regions.map((name) => (
                  <option key={name} value={name}>
                    {name === TANPA_REGION ? "Belum diisi" : name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {tab === "peserta" && (
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Status pembayaran</span>
              <select
                value={statusBayar}
                onChange={(e) => {
                  setStatusBayar(e.target.value);
                  setDipilih([]);
                }}
                disabled={!eventId}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50"
              >
                <option value="lunas">Lunas</option>
                <option value="belum">Belum lunas</option>
                <option value="semua">Semua</option>
              </select>
            </label>
          )}
          <label className={`text-sm ${tab === "panitia" ? "md:col-span-2" : ""}`}>
            <span className="mb-1 block font-medium text-slate-700">Cari nama</span>
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setDipilih([]);
                }}
                placeholder="Nama peserta / panitia"
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm"
              />
            </div>
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={cetak}
            disabled={dipilih.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Printer size={16} />
            Pratinjau & cetak ({dipilih.length})
          </button>

          <button
            type="button"
            onClick={() => pilihSemua(dipilih.length !== rows.length)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            {dipilih.length === rows.length && rows.length > 0
              ? "Batal pilih semua"
              : "Pilih semua"}
          </button>

          <span className="text-xs text-slate-400">
            {desainAktif.orientation === "portrait" ? "Tegak" : "Mendatar"} ·{" "}
            {desainAktif.card_width_mm} × {desainAktif.card_height_mm} mm ·{" "}
            {jumlahKolom} kartu per baris · foto{" "}
            {desainAktif.show_photo ? "tampil" : "disembunyikan"} · QR{" "}
            {desainAktif.show_barcode ? "tampil" : "disembunyikan"}.
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        {tab === "peserta" && !eventId ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Pilih event dulu untuk melihat peserta yang kartunya siap dicetak.
          </p>
        ) : isLoading ? (
          <div className="flex items-center justify-center p-10 text-slate-400">
            <Loader2 className="animate-spin" />
          </div>
        ) : rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            {tab === "panitia"
              ? "Belum ada panitia yang ditugaskan pada filter ini."
              : statusBayar === "belum"
                ? "Tidak ada peserta belum lunas pada event ini."
                : statusBayar === "semua"
                  ? "Belum ada peserta pada event ini."
                  : "Belum ada peserta lunas pada event ini."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">
                    <input aria-label="Pilih semua peserta"
                      type="checkbox"
                      checked={dipilih.length === rows.length && rows.length > 0}
                      onChange={(e) => pilihSemua(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                  </th>
                  <th className="px-4 py-3">Foto</th>
                  <th className="px-4 py-3">Nama</th>
                  {tab === "panitia" ? (
                    <>
                      <th className="px-4 py-3">Divisi</th>
                      <th className="px-4 py-3">Jabatan / Tugas</th>
                      <th className="px-4 py-3">Event</th>
                    </>
                  ) : (
                    <>
                      <th className="px-4 py-3">Asal pesantren</th>
                      <th className="px-4 py-3">Regional</th>
                      <th className="px-4 py-3">Event</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Barcode</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <input aria-label={`Pilih ${row.nama || row.name || "peserta"}`}
                        type="checkbox"
                        checked={dipilih.includes(row.id)}
                        onChange={(e) =>
                          setDipilih((prev) =>
                            e.target.checked
                              ? [...prev, row.id]
                              : prev.filter((id) => id !== row.id),
                          )
                        }
                        className="h-4 w-4 rounded border-slate-300"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="group relative w-10">
                        <Avatar row={row} />
                        <button
                          type="button"
                          onClick={() => pilihFoto(row)}
                          title={row.photo_url ? "Ganti foto" : "Unggah foto"}
                          className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow ring-2 ring-white"
                        >
                          <Camera size={11} />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {row.nama}
                      {tab === "peserta" && row.niam && (
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {row.niam}
                        </span>
                      )}
                      {row.photo_url && (
                        <button
                          type="button"
                          onClick={() => hapusFoto.mutate({ row })}
                          className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-rose-500 hover:text-rose-600"
                        >
                          <Trash2 size={12} /> hapus foto
                        </button>
                      )}
                    </td>

                    {tab === "panitia" ? (
                      <>
                        <td className="px-4 py-3">
                          <input aria-label="Acara"
                            defaultValue={row.divisi || ""}
                            onBlur={(e) =>
                              simpanPanitia.mutate({
                                id: row.id,
                                divisi: e.target.value,
                                jabatan: row.jabatan || "",
                              })
                            }
                            placeholder="Acara"
                            className="w-32 rounded-lg border border-slate-200 px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input aria-label="Koordinator"
                            defaultValue={row.jabatan || ""}
                            onBlur={(e) =>
                              simpanPanitia.mutate({
                                id: row.id,
                                divisi: row.divisi || "",
                                jabatan: e.target.value,
                              })
                            }
                            placeholder="Koordinator"
                            className="w-40 rounded-lg border border-slate-200 px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="px-4 py-3 text-slate-500">{row.event}</td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 text-slate-500">
                          {row.lembaga || "-"}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {namaRegion(row.region) || "Belum diisi"}
                        </td>
                        <td className="px-4 py-3 text-slate-500">{row.event}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              ["settlement", "success"].includes(row.status)
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {["settlement", "success"].includes(row.status)
                              ? "Lunas"
                              : "Belum lunas"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <code className="rounded bg-slate-100 px-2 py-1 text-[11px] text-slate-600">
                            {esc(row.barcode_value)}
                          </code>
                        </td>
                      </>
                    )}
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
