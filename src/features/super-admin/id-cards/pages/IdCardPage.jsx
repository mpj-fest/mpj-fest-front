import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Loader2, Printer, Search } from "lucide-react";
import { toast } from "sonner";

import api from "@/lib/axios";

/**
 * ID Card panitia & peserta.
 *
 * Data diambil dari sistem: penugasan `event_admins` untuk panitia dan daftar
 * registrasi lunas untuk peserta. Tidak ada input ulang data pribadi; Super
 * Admin hanya melengkapi divisi/jabatan panitia.
 *
 * Cetak memakai jendela cetak browser (pratinjau + simpan sebagai PDF), sama
 * seperti sertifikat, sehingga tidak perlu pustaka PDF tambahan.
 */

const KARTU_PER_HALAMAN = 8;

const esc = (teks) =>
  String(teks ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const kartuPanitia = (row) => `
  <div class="kartu">
    <div class="kartu-atas">
      <p class="label">MPJ FEST</p>
      <p class="jenis">ID CARD PANITIA</p>
    </div>
    <div class="kartu-isi">
      <p class="nama">${esc(row.nama)}</p>
      <p class="detail">${esc(row.divisi || "Panitia")}</p>
      <p class="detail">${esc(row.jabatan || "-")}</p>
      <p class="kecil">${esc(row.event)}</p>
    </div>
    <div class="kartu-bawah">${esc(row.festival || "MPJ Fest")}</div>
  </div>
`;

const kartuPeserta = (row) => `
  <div class="kartu">
    <div class="kartu-atas">
      <p class="label">MPJ FEST</p>
      <p class="jenis">ID CARD PESERTA</p>
    </div>
    <div class="kartu-isi">
      <p class="nama">${esc(row.nama)}</p>
      <p class="detail">${esc(row.lembaga || "Peserta Umum")}</p>
      <p class="kecil">${esc(row.event)}</p>
    </div>
    <div class="kartu-bawah">${esc(row.niam ? `NIAM ${row.niam}` : "Peserta MPJ Fest")}</div>
  </div>
`;

const cetakKartu = (htmlKartu, desain) => {
  const warnaAtas = desain?.primary_color || "#1f6b42";
  const warnaTeks = desain?.text_color || "#0f172a";
  const latar = desain?.background_url
    ? `background-image: url('${desain.background_url}'); background-size: cover; background-position: center;`
    : "";
  const jendela = window.open("", "_blank", "width=900,height=1000");

  if (!jendela) {
    toast.error("Popup diblokir. Izinkan popup untuk mencetak ID Card.");
    return;
  }

  jendela.document.write(`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>ID Card MPJ Fest</title>
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
  body { margin: 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 8mm; }
  .kartu {
    border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden;
    height: 88mm; display: flex; flex-direction: column; page-break-inside: avoid;
  }
  .kartu-atas { background: ${warnaAtas}; color: #fff; padding: 6mm 5mm; }
  .label { margin: 0; font-size: 9pt; letter-spacing: 3px; opacity: .85; }
  .jenis { margin: 2mm 0 0; font-size: 12pt; font-weight: 800; letter-spacing: 1px; }
  .kartu-isi { flex: 1; padding: 6mm 5mm; ${latar} }
  .nama { margin: 0 0 3mm; font-size: 15pt; font-weight: 800; color: ${warnaTeks}; }
  .detail { margin: 0 0 1.5mm; font-size: 10pt; color: #334155; }
  .kecil { margin: 3mm 0 0; font-size: 9pt; color: #64748b; }
  .kartu-bawah {
    border-top: 1px dashed #cbd5e1; padding: 3mm 5mm;
    font-size: 8.5pt; color: #475569; text-align: right;
  }
</style>
</head>
<body>${htmlKartu}</body>
</html>`);

  jendela.document.close();
  jendela.focus();
  jendela.onload = () => jendela.print();
  // Fallback bila onload tidak terpicu (dokumen sudah siap).
  setTimeout(() => jendela.print(), 400);
};

export default function IdCardPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("peserta");
  const [festivalId, setFestivalId] = useState("");
  const [eventId, setEventId] = useState("");
  const [cari, setCari] = useState("");
  const [dipilih, setDipilih] = useState([]);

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
    queryKey: ["id-card-peserta", eventId, cari],
    queryFn: async () => {
      const res = await api.get("/admin/id-cards/peserta", {
        params: { event_id: eventId, ...(cari ? { q: cari } : {}) },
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
    return daftar.find((d) => d.jenis === tab) || null;
  }, [desainData, tab]);

  const rows = useMemo(() => {
    if (tab === "panitia") return panitiaData?.data || [];
    return pesertaData?.data || [];
  }, [tab, panitiaData, pesertaData]);

  const simpanPanitia = useMutation({
    mutationFn: ({ id, divisi, jabatan }) =>
      api.put(`/admin/id-cards/panitia/${id}`, { divisi, jabatan }),
    onSuccess: () => {
      toast.success("Data panitia disimpan");
      queryClient.invalidateQueries({ queryKey: ["id-card-panitia"] });
    },
    onError: () => toast.error("Gagal menyimpan data panitia"),
  });

  const pilihSemua = (checked) =>
    setDipilih(checked ? rows.map((row) => row.id) : []);

  const cetak = () => {
    const terpilih = rows.filter((row) => dipilih.includes(row.id));

    if (terpilih.length === 0) {
      toast.error("Pilih minimal satu kartu untuk dicetak.");
      return;
    }

    const html =
      tab === "panitia"
        ? terpilih.map(kartuPanitia).join("")
        : terpilih.map(kartuPeserta).join("");

    cetakKartu(html, desainAktif);
  };

  const isLoading = tab === "panitia" ? loadingPanitia : loadingPeserta;

  return (
    <div className="space-y-6">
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
              Cetak kartu panitia dan peserta. Data diambil otomatis dari
              penugasan dan daftar registrasi — tidak perlu input ulang.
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

        <div className="mt-5 grid gap-4 md:grid-cols-4">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Festival</span>
            <select
              value={festivalId}
              onChange={(e) => {
                setFestivalId(e.target.value);
                setEventId("");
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

          <label className="text-sm md:col-span-2">
            <span className="mb-1 block font-medium text-slate-700">Cari nama</span>
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={cari}
                onChange={(e) => setCari(e.target.value)}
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
            Maksimal {KARTU_PER_HALAMAN} kartu per halaman A4.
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
              : "Belum ada peserta lunas pada event ini."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={dipilih.length === rows.length && rows.length > 0}
                      onChange={(e) => pilihSemua(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                  </th>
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
                      <th className="px-4 py-3">Event</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={dipilih.includes(row.id)}
                        onChange={(e) =>
                          setDipilih((prev) =>
                            e.target.checked
                              ? [...prev, row.id]
                              : prev.filter((id) => id !== row.id)
                          )
                        }
                        className="h-4 w-4 rounded border-slate-300"
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {row.nama}
                      {tab === "peserta" && row.niam && (
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {row.niam}
                        </span>
                      )}
                    </td>

                    {tab === "panitia" ? (
                      <>
                        <td className="px-4 py-3">
                          <input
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
                          <input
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
                        <td className="px-4 py-3 text-slate-500">{row.event}</td>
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
