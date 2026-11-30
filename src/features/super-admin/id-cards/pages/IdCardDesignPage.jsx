import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlignCenter,
  Barcode,
  CreditCard,
  ImageIcon,
  LayoutTemplate,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";

import api from "@/lib/axios";
import { DESAIN_BAWAAN, desainLengkap, gayaKartu, kartuHtml } from "../lib/cardLayout";

const JENIS = [
  { id: "peserta", label: "Kartu Peserta" },
  { id: "panitia", label: "Kartu Panitia" },
];

const SAKELAR = [
  { key: "show_photo", label: "Foto peserta/panitia" },
  { key: "show_barcode", label: "Barcode kehadiran" },
  { key: "show_niam", label: "NIAM" },
  { key: "show_institution", label: "Asal pesantren" },
  { key: "show_event", label: "Nama lomba" },
  { key: "show_divisi", label: "Divisi (panitia)" },
  { key: "show_jabatan", label: "Jabatan (panitia)" },
];

const CONTOH = {
  nama: "Nama Peserta",
  lembaga: "Asal Pesantren",
  event: "Nama Lomba",
  niam: "2601001",
  divisi: "Acara",
  jabatan: "Koordinator",
  festival: "Media Pondok Jatim Fest",
  barcode_value: "MPJ-CONTOH-001",
  photo_url: null,
};

export default function IdCardDesignPage() {
  const queryClient = useQueryClient();
  const { eventId: eventIdRute } = useParams();

  const [eventId, setEventId] = useState(eventIdRute || "");
  const [jenis, setJenis] = useState("peserta");
  const [form, setForm] = useState({ ...DESAIN_BAWAAN });
  const [preview, setPreview] = useState("");
  const [pickedFile, setPickedFile] = useState(null);

  const { data: eventsData } = useQuery({
    queryKey: ["id-card-events"],
    queryFn: async () => {
      const { data } = await api.get("/panel/events", { params: { semua: 1 } });
      return data?.data ?? [];
    },
  });

  const events = eventsData ?? [];

  // Dibuka dari menu event: event langsung terpilih, tanpa pilih ulang.
  useEffect(() => {
    if (eventIdRute) setEventId(String(eventIdRute));
  }, [eventIdRute]);

  const { data: designs, isLoading } = useQuery({
    queryKey: ["id-card-designs", eventId],
    queryFn: async () => {
      const { data } = await api.get("/admin/id-cards/designs", {
        params: { event_id: eventId },
      });
      return data?.data ?? [];
    },
    enabled: !!eventId,
  });

  const design = useMemo(
    () => (designs ?? []).find((d) => d.jenis === jenis),
    [designs, jenis],
  );

  useEffect(() => {
    if (!design) {
      setForm({ ...DESAIN_BAWAAN });
      setPreview("");
      setPickedFile(null);
      return;
    }

    setForm(desainLengkap(design));
    setPreview(design.background_url || "");
    setPickedFile(null);
  }, [design, eventId, jenis]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const body = new FormData();
      body.append("event_id", eventId);
      body.append("jenis", jenis);
      body.append("primary_color", form.primary_color);
      body.append("secondary_color", form.secondary_color);
      body.append("text_color", form.text_color);
      body.append("custom_text", form.custom_text || "");
      body.append("orientation", form.orientation);
      body.append("card_width_mm", String(form.card_width_mm));
      body.append("card_height_mm", String(form.card_height_mm));
      body.append("columns", String(form.columns));
      body.append("title_text", form.title_text || "");
      body.append("barcode_label", form.barcode_label || "");
      body.append("photo_shape", form.photo_shape);

      SAKELAR.forEach(({ key }) => body.append(key, form[key] ? "1" : "0"));

      if (pickedFile) body.append("background", pickedFile);

      const { data } = await api.post("/admin/id-cards/designs", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      return data;
    },
    onSuccess: () => {
      toast.success("Desain kartu tersimpan.");
      queryClient.invalidateQueries({ queryKey: ["id-card-designs", eventId] });
      queryClient.invalidateQueries({ queryKey: ["id-card-design", eventId] });
      setPickedFile(null);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Gagal menyimpan desain kartu.");
    },
  });

  const pilihFile = (file) => {
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      toast.error("Ukuran desain maksimal 4 MB.");
      return;
    }

    setPickedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const ubah = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  // Pratinjau memakai fungsi yang sama dengan hasil cetak, jadi tampilan yang
  // dilihat panitia identik dengan kartu yang keluar dari printer.
  const htmlPratinjau = useMemo(
    () =>
      kartuHtml(
        { ...CONTOH, nama: jenis === "panitia" ? "Nama Panitia" : "Nama Peserta" },
        jenis,
        { ...form, background_url: preview || undefined },
      ),
    [form, jenis, preview],
  );

  const ringkasMm = `${form.card_width_mm} × ${form.card_height_mm} mm`;

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <Sparkles size={12} />
          ID Card Design
        </span>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          Desain ID Card
        </h1>

        <p className="mt-2 text-slate-500">
          Atur bentuk kartu, ukuran, jumlah kolom, foto, barcode, dan elemen yang
          tampil. Semua pengaturan langsung dipakai saat mencetak kartu peserta
          maupun panitia.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Pilih Event
            </label>

            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 px-4"
            >
              <option value="">— Pilih event —</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {JENIS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setJenis(tab.id)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  jenis === tab.id
                    ? "bg-emerald-600 text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <section className="space-y-4 rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              <LayoutTemplate size={18} className="text-emerald-600" />
              <h3 className="font-semibold text-slate-900">Bentuk & ukuran</h3>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <span className="mb-1 block text-xs font-semibold text-slate-600">
                  Orientasi kartu
                </span>

                <div className="flex gap-2">
                  {[
                    { id: "portrait", label: "Tegak (potret)" },
                    { id: "landscape", label: "Mendatar" },
                  ].map((opsi) => (
                    <button
                      key={opsi.id}
                      type="button"
                      onClick={() => ubah("orientation", opsi.id)}
                      className={`flex-1 rounded-xl px-3 py-2 text-sm font-medium transition ${
                        form.orientation === opsi.id
                          ? "bg-emerald-600 text-white"
                          : "bg-white text-slate-600 ring-1 ring-slate-200"
                      }`}
                    >
                      {opsi.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1 block text-xs font-semibold text-slate-600">
                  Foto
                </span>

                <div className="flex gap-2">
                  {[
                    { id: "circle", label: "Bulat" },
                    { id: "square", label: "Persegi" },
                  ].map((opsi) => (
                    <button
                      key={opsi.id}
                      type="button"
                      onClick={() => ubah("photo_shape", opsi.id)}
                      className={`flex-1 rounded-xl px-3 py-2 text-sm font-medium transition ${
                        form.photo_shape === opsi.id
                          ? "bg-emerald-600 text-white"
                          : "bg-white text-slate-600 ring-1 ring-slate-200"
                      }`}
                    >
                      {opsi.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="text-xs font-semibold text-slate-600">
                Lebar kartu (mm)
                <input
                  type="number"
                  min={30}
                  max={210}
                  step={0.1}
                  value={form.card_width_mm}
                  onChange={(e) => ubah("card_width_mm", Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Tinggi kartu (mm)
                <input
                  type="number"
                  min={30}
                  max={297}
                  step={0.1}
                  value={form.card_height_mm}
                  onChange={(e) => ubah("card_height_mm", Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Kartu per baris (1–4)
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={form.columns}
                  onChange={(e) => ubah("columns", Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"
                />
              </label>

              <div className="flex items-end">
                <p className="text-xs text-slate-500">
                  Pratinjau: {ringkasMm}. Ukuran kartu nama umum 54 × 85,6 mm
                  (potret) atau 85,6 × 54 mm (mendatar). Kertas cetak selalu A4.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              <AlignCenter size={18} className="text-emerald-600" />
              <h3 className="font-semibold text-slate-900">Teks kartu</h3>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-xs font-semibold text-slate-600">
                Judul atas (nama acara)
                <input
                  value={form.title_text || ""}
                  onChange={(e) => ubah("title_text", e.target.value)}
                  placeholder="MPJ FEST 2026"
                  maxLength={60}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Keterangan barcode
                <input
                  value={form.barcode_label || ""}
                  onChange={(e) => ubah("barcode_label", e.target.value)}
                  placeholder="Scan kehadiran tiap sesi"
                  maxLength={60}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"
                />
              </label>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Teks tambahan
              </label>

              <textarea
                rows={2}
                value={form.custom_text || ""}
                onChange={(e) => ubah("custom_text", e.target.value)}
                placeholder="Contoh: Media Pondok Jatim Fest 2026"
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
              />
            </div>
          </section>

          <section className="space-y-3 rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              <Barcode size={18} className="text-emerald-600" />
              <h3 className="font-semibold text-slate-900">Elemen yang tampil</h3>
            </div>

            <div className="grid gap-2 md:grid-cols-2">
              {SAKELAR.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(form[key])}
                    onChange={(e) => ubah(key, e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  {label}
                </label>
              ))}
            </div>

            <p className="text-xs text-slate-500">
              Barcode berisi kode tiket peserta. Petugas memindai kartu ini di
              tiap sesi pada hari acara; barcode panitia berisi NIP/email.
            </p>
          </section>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <ImageIcon size={18} className="text-emerald-600" />
              <h3 className="font-semibold text-slate-900">Gambar latar (opsional)</h3>
            </div>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => pilihFile(e.target.files?.[0])}
              className="block w-full rounded-xl border border-slate-200 p-3"
            />

            <p className="mt-2 text-xs text-slate-500">
              JPG, PNG, atau WEBP. Maksimal 4 MB. Latar menutupi seluruh badan
              kartu; teks & barcode tetap di atasnya.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              { key: "primary_color", label: "Warna Utama" },
              { key: "secondary_color", label: "Warna Latar" },
              { key: "text_color", label: "Warna Teks" },
            ].map((item) => (
              <div key={item.key}>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  {item.label}
                </label>

                <input
                  type="color"
                  value={form[item.key]}
                  onChange={(e) => ubah(item.key, e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-200"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={!eventId || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            {saveMutation.isPending ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            Simpan Desain
          </button>

          {isLoading && eventId && (
            <p className="text-sm text-slate-500">Memuat desain…</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <CreditCard size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Pratinjau</h3>
          </div>

          <style>{gayaKartu(form)}</style>

          <div
            className="overflow-auto rounded-2xl bg-slate-100 p-4"
            dangerouslySetInnerHTML={{ __html: htmlPratinjau }}
          />

          <p className="mt-3 text-xs text-slate-500">
            Tampilan ini sama dengan hasil cetak. Foto contoh berupa inisial;
            foto asli muncul otomatis bila peserta/panitia sudah mengunggah.
          </p>
        </div>
      </div>
    </div>
  );
}
