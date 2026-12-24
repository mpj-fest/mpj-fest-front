import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

import api from "@/lib/axios";
import { evaluationApi, halaqahError } from "./api";
import { downloadRekapEvaluasiXlsx } from "@/utils/halaqahEvaluationExcel";

/**
 * Rekap hasil Kuesioner Evaluasi Halaqah untuk PANITIA event.
 *
 * Hanya membaca: pengaturan/pertanyaan form tetap dikelola Super Admin.
 * Akses backend: Super Admin + panitia yang ditugaskan di event itu
 * (termasuk panitia ber-role peserta, mis. Divisi Halaqah).
 */
export default function RekapEvaluasiPage() {
  const [eventId, setEventId] = useState("");
  const [mengunduh, setMengunduh] = useState(false);

  const { data: events = [], isLoading: memuatEvent } = useQuery({
    queryKey: ["panitia-events"],
    queryFn: async () => (await api.get("/my/panitia-events")).data?.data ?? [],
    retry: false,
  });

  const { data: rekap, isFetching, error } = useQuery({
    queryKey: ["halaqah-evaluation-rekap", eventId],
    queryFn: () => evaluationApi.rekap(eventId),
    enabled: Boolean(eventId),
    retry: false,
  });

  const eventTerpilih = events.find((ev) => String(ev.id) === String(eventId));

  const unduhExcel = async () => {
    if (!rekap) return;
    setMengunduh(true);
    try {
      await downloadRekapEvaluasiXlsx({
        rekap,
        eventName: eventTerpilih?.nama,
      });
      toast.success("Rekap evaluasi diunduh sebagai Excel.");
    } catch (e) {
      toast.error("Gagal menyiapkan Excel: " + (e?.message || "coba lagi"));
    } finally {
      setMengunduh(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl space-y-5 pb-16">
      <header className="rounded-3xl bg-gradient-to-br from-emerald-900 to-green-700 p-7 text-white">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
          <BarChart3 size={13} /> Rekap Kuesioner
        </span>
        <h1 className="mt-3 text-3xl font-bold">Hasil Evaluasi Halaqah</h1>
        <p className="mt-2 text-sm text-emerald-50">
          Pilih event yang Anda kelola sebagai panitia untuk melihat ringkasan
          jawaban peserta.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        {memuatEvent ? (
          <p className="text-sm text-slate-500">Memuat daftar event…</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-slate-500">
            Anda belum ditugaskan sebagai panitia pada event non-lomba mana pun.
          </p>
        ) : (
          <label className="block text-sm font-semibold text-slate-700">
            Pilih Event
            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">— pilih event —</option>
              {events.map((ev) => (
                <option key={ev.id} value={String(ev.id)}>
                  {ev.nama}
                </option>
              ))}
            </select>
          </label>
        )}
      </section>

      {eventId && isFetching && (
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 size={15} className="animate-spin" /> Memuat rekap…
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          {halaqahError(error)}
        </div>
      )}

      {rekap && !isFetching && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-800">
                {rekap.total_responses} jawaban · versi form{" "}
                {rekap.form_version ?? "-"}
              </p>
              <button
                type="button"
                onClick={unduhExcel}
                disabled={mengunduh}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
              >
                <Download size={15} />
                {mengunduh ? "Menyiapkan Excel…" : "Unduh Excel (.xlsx)"}
              </button>
            </div>
          </div>

          {!rekap.ringkasan?.length ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Belum ada jawaban.
            </div>
          ) : (
            rekap.ringkasan.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <p className="font-semibold text-slate-900">{item.label}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {item.jumlah} jawaban · {item.type}
                </p>

                {item.type === "rating" && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                    <span className="rounded-lg bg-emerald-50 px-3 py-1 font-bold text-emerald-800">
                      Rata-rata {item.rata_rata ?? "-"}
                    </span>
                    {Object.entries(item.distribusi || {}).map(
                      ([nilai, jumlah]) => (
                        <span key={nilai} className="text-slate-700">
                          {nilai}: {jumlah}
                        </span>
                      )
                    )}
                  </div>
                )}

                {["single", "multiple"].includes(item.type) && (
                  <ul className="mt-3 space-y-1 text-sm">
                    {(item.pilihan || []).map((p) => (
                      <li
                        key={p.id}
                        className="flex justify-between gap-4 border-b border-slate-50 py-1 last:border-0"
                      >
                        <span className="text-slate-700">{p.label}</span>
                        <span className="font-semibold text-slate-900">
                          {p.jumlah}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {["short", "paragraph"].includes(item.type) && (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
                    {(item.jawaban || []).map((text, i) => (
                      <li key={i}>{text}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))
          )}
        </section>
      )}
    </main>
  );
}
