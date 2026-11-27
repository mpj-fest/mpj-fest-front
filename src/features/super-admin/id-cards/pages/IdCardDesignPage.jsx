import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CreditCard, ImageIcon, Loader2, Save, Sparkles } from "lucide-react";

import api from "@/lib/axios";

const JENIS = [
  { id: "peserta", label: "Kartu Peserta" },
  { id: "panitia", label: "Kartu Panitia" },
];

export default function IdCardDesignPage() {
  const queryClient = useQueryClient();
  const { eventId: eventIdRute } = useParams();

  const [eventId, setEventId] = useState(eventIdRute || "");
  const [jenis, setJenis] = useState("peserta");
  const [form, setForm] = useState({
    primary_color: "#065f46",
    secondary_color: "#ffffff",
    text_color: "#0f172a",
    custom_text: "",
  });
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
      setPreview("");
      setPickedFile(null);
      return;
    }

    setForm({
      primary_color: design.primary_color || "#065f46",
      secondary_color: design.secondary_color || "#ffffff",
      text_color: design.text_color || "#0f172a",
      custom_text: design.custom_text || "",
    });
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
      body.append("custom_text", form.custom_text);

      if (pickedFile) body.append("background", pickedFile);

      const { data } = await api.post("/admin/id-cards/designs", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      return data;
    },
    onSuccess: () => {
      toast.success("Desain kartu tersimpan.");
      queryClient.invalidateQueries({ queryKey: ["id-card-designs", eventId] });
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
          Unggah desain kartu dan atur warna. Desain dipakai saat mencetak kartu
          peserta maupun panitia.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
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

          <div>
            <div className="mb-2 flex items-center gap-2">
              <ImageIcon size={18} className="text-emerald-600" />
              <h3 className="font-semibold text-slate-900">Gambar Desain</h3>
            </div>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => pilihFile(e.target.files?.[0])}
              className="block w-full rounded-xl border border-slate-200 p-3"
            />

            <p className="mt-2 text-xs text-slate-500">
              JPG, PNG, atau WEBP. Maksimal 4 MB. Rasio yang disarankan 85 × 54 mm.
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
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, [item.key]: e.target.value }))
                  }
                  className="h-11 w-full rounded-lg border border-slate-200"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Teks Tambahan
            </label>

            <textarea
              rows={3}
              value={form.custom_text}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, custom_text: e.target.value }))
              }
              placeholder="Contoh: Media Pondok Jatim Fest 2026"
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
            />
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

          <div
            className="relative aspect-[85/54] w-full overflow-hidden rounded-2xl border shadow-sm"
            style={{
              backgroundColor: form.secondary_color,
              borderColor: form.primary_color,
              backgroundImage: preview ? `url(${preview})` : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
              color: form.text_color,
            }}
          >
            <div className="absolute inset-0 flex flex-col justify-between p-4">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.2em]"
                style={{ color: form.primary_color }}
              >
                {jenis === "panitia" ? "PANITIA" : "PESERTA"}
              </p>

              <div>
                <p className="text-sm font-bold">Nama Peserta</p>
                <p className="text-[10px] opacity-80">Asal Lembaga</p>
                <p className="mt-2 text-[9px] opacity-70">
                  {form.custom_text || "MPJ Fest 2026"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
