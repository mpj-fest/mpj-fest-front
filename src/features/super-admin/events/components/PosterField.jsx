import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { uploadEventPoster, deleteEventPoster } from "../api/eventApi";

/**
 * Unggah poster event dari panel panitia.
 *
 * Poster tampil di kartu event landing page dan di daftar event peserta.
 * Unggahan memakai endpoint khusus (multipart) supaya simpan data event tetap
 * JSON biasa dan tidak gagal karena ukuran berkas.
 */
export default function PosterField({ eventId, posterUrl }) {
  const inputRef = useRef(null);
  const queryClient = useQueryClient();

  const [preview, setPreview] = useState(posterUrl || "");
  const [loading, setLoading] = useState(false);

  const pilihBerkas = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      toast.error("Ukuran poster maksimal 4 MB.");
      return;
    }

    setLoading(true);

    try {
      const res = await uploadEventPoster({ id: eventId, file });
      setPreview(res?.data?.poster_url || "");
      toast.success(res?.message || "Poster event tersimpan.");
      queryClient.invalidateQueries({ queryKey: ["event", String(eventId)] });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal mengunggah poster.");
    } finally {
      setLoading(false);
    }
  };

  const hapus = async () => {
    setLoading(true);

    try {
      const res = await deleteEventPoster(eventId);
      setPreview("");
      toast.success(res?.message || "Poster dihapus.");
      queryClient.invalidateQueries({ queryKey: ["event", String(eventId)] });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menghapus poster.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between">
        <div className="min-w-0 w-full sm:w-auto">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Poster Event
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Tampil di kartu event landing page dan daftar event peserta. Rasio
            disarankan 16:9, JPG/PNG/WEBP maksimal 4 MB.
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <ImagePlus size={15} />
            )}
            {preview ? "Ganti" : "Unggah"}
          </button>

          {preview && (
            <button
              type="button"
              onClick={hapus}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:text-red-600 disabled:opacity-60"
            >
              <Trash2 size={15} />
              Hapus
            </button>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={pilihBerkas}
      />

      {preview ? (
        <img
          src={preview}
          alt="Pratinjau poster event"
          className="mt-5 aspect-[16/9] w-full max-w-md rounded-2xl border border-slate-200 object-cover"
        />
      ) : (
        <div className="mt-5 flex aspect-[16/9] w-full max-w-md items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
          Belum ada poster
        </div>
      )}
    </div>
  );
}
