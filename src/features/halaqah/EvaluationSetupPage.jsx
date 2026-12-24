import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import LoadingState from "@/components/shared/LoadingState";
import { evaluationApi, halaqahError } from "./api";
import { defaultEvaluationDraft } from "./evaluationDefaults";
import { downloadRekapEvaluasiXlsx } from "@/utils/halaqahEvaluationExcel";

const kinds = { rating: "Skala nilai", single: "Pilihan tunggal", multiple: "Kotak centang", short: "Jawaban pendek", paragraph: "Paragraf" };
const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none";
const makeId = (prefix) => `${prefix}_${crypto.randomUUID()}`;

export default function EvaluationSetupPage() {
  const { eventId } = useParams();
  const client = useQueryClient();
  const [settings, setSettings] = useState(null);
  const [draft, setDraft] = useState(null);
  const [showRekap, setShowRekap] = useState(false);
  const [mengunduh, setMengunduh] = useState(false);

  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["halaqah-evaluation-config", eventId],
    queryFn: () => evaluationApi.config(eventId),
    retry: false,
  });

  const { data: rekap, isFetching: rekapLoading } = useQuery({
    queryKey: ["halaqah-evaluation-rekap", eventId],
    queryFn: () => evaluationApi.rekap(eventId),
    enabled: showRekap,
    retry: false,
  });

  useEffect(() => {
    if (!data) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings((old) => old ?? { enabled: data.enabled, title: data.title || defaultEvaluationDraft.title, deadline: data.deadline || "" });
    setDraft((old) => old ?? (data.draft || defaultEvaluationDraft));
  }, [data]);

  const saveConfig = useMutation({
    mutationFn: () => evaluationApi.saveConfig(eventId, { ...settings, deadline: settings.deadline || null }),
    onSuccess: () => { toast.success("Pengaturan evaluasi tersimpan."); client.invalidateQueries({ queryKey: ["halaqah-evaluation-config", eventId] }); },
    onError: (e) => toast.error(halaqahError(e)),
  });
  const saveDraft = useMutation({
    mutationFn: () => evaluationApi.saveDraft(eventId, draft),
    onSuccess: () => { toast.success("Draf evaluasi tersimpan."); client.invalidateQueries({ queryKey: ["halaqah-evaluation-config", eventId] }); },
    onError: (e) => toast.error(halaqahError(e)),
  });
  const publish = useMutation({
    mutationFn: () => evaluationApi.publish(eventId),
    onSuccess: () => { toast.success("Versi evaluasi diterbitkan."); client.invalidateQueries({ queryKey: ["halaqah-evaluation-config", eventId] }); },
    onError: (e) => toast.error(halaqahError(e)),
  });

  const update = (key, value) => setSettings((s) => ({ ...s, [key]: value }));
  const updateQuestion = (id, changes) => setDraft((s) => ({ ...s, questions: s.questions.map((q) => (q.id === id ? { ...q, ...changes } : q)) }));
  const updateOption = (q, id, changes) => updateQuestion(q.id, { options: q.options.map((o) => (o.id === id ? { ...o, ...changes } : o)) });

  if (isPending) return <LoadingState bentuk="form" label="Memuat pengaturan evaluasi…" />;
  if (error) return <div role="alert" className="p-6 text-red-700">{halaqahError(error)} <button onClick={() => refetch()} className="underline">Coba lagi</button></div>;
  if (!settings || !draft) return <LoadingState bentuk="form" label="Menyiapkan draf…" />;

  return <main className="mx-auto max-w-5xl space-y-6 pb-16">
    <header className="rounded-3xl bg-gradient-to-br from-emerald-900 to-green-700 p-7 text-white">
      <Link to={`/super-admin/events/${eventId}/edit`} className="text-sm text-emerald-100 underline">← Kembali ke event</Link>
      <h1 className="mt-3 text-3xl font-bold">Kuesioner Evaluasi Halaqah</h1>
      <p className="mt-2 text-emerald-50">Event #{eventId} · Versi terbit: {data.published_version ?? "Belum terbit"} · Jawaban masuk: {data.responses ?? 0}. Evaluasi diisi setelah acara dan tidak mengunci tiket.</p>
    </header>

    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-bold">Pengaturan umum</h2>
      <label className="mt-4 flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={!!settings.enabled} onChange={(e) => update("enabled", e.target.checked)} /> Aktifkan kuesioner evaluasi</label>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Nama form<input className={`${field} mt-1`} value={settings.title || ""} onChange={(e) => update("title", e.target.value)} /></label>
        <label className="text-sm font-semibold">Batas waktu (opsional; ISO dengan zona waktu)<input className={`${field} mt-1`} placeholder="2026-12-30T23:59:00+07:00" value={settings.deadline || ""} onChange={(e) => update("deadline", e.target.value)} /></label>
      </div>
      <button disabled={saveConfig.isPending} onClick={() => saveConfig.mutate()} className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white disabled:opacity-50">Simpan pengaturan</button>
    </section>

    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-bold">Pertanyaan · Draf</h2>
      <p className="mt-1 text-sm text-slate-600">Pertanyaan skala nilai memakai 1–5 (bisa diubah 2–10). Jawaban peserta tidak bisa diubah setelah dikirim.</p>
      <label className="mt-4 block text-sm font-semibold">Judul versi draf<input className={`${field} mt-1`} value={draft.title || ""} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>

      <div className="mt-5 space-y-4">
        {draft.questions.map((q, index) => <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {q.id}
            <button disabled={!index} onClick={() => setDraft((s) => { const questions = [...s.questions]; [questions[index], questions[index - 1]] = [questions[index - 1], questions[index]]; return { ...s, questions }; })} className="underline disabled:opacity-40">Naik</button>
            <button disabled={index === draft.questions.length - 1} onClick={() => setDraft((s) => { const questions = [...s.questions]; [questions[index], questions[index + 1]] = [questions[index + 1], questions[index]]; return { ...s, questions }; })} className="underline disabled:opacity-40">Turun</button>
            <button onClick={() => { if (window.confirm("Hapus pertanyaan dari draf?")) setDraft((s) => ({ ...s, questions: s.questions.filter((item) => item.id !== q.id) })); }} className="text-red-700 underline">Hapus</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">Pertanyaan<input className={`${field} mt-1`} value={q.label} onChange={(e) => updateQuestion(q.id, { label: e.target.value })} /></label>
            <label className="text-sm">Jenis isian<select className={`${field} mt-1`} value={q.type} onChange={(e) => updateQuestion(q.id, { type: e.target.value })}>{Object.entries(kinds).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <label><input type="checkbox" checked={!!q.required} onChange={(e) => updateQuestion(q.id, { required: e.target.checked })} /> Wajib</label>
            {q.type === "rating" && <label>Skala 1–<input type="number" min="2" max="10" className="w-16 rounded border p-1" value={q.maximum ?? 5} onChange={(e) => updateQuestion(q.id, { maximum: Number(e.target.value) })} /></label>}
            {q.type === "multiple" && <><label>Minimal <input type="number" min="1" className="w-16 rounded border p-1" value={q.minimum ?? 1} onChange={(e) => updateQuestion(q.id, { minimum: Number(e.target.value) })} /></label><label>Maksimal <input type="number" min="1" className="w-16 rounded border p-1" value={q.maximum ?? 3} onChange={(e) => updateQuestion(q.id, { maximum: Number(e.target.value) })} /></label></>}
          </div>
          {["single", "multiple"].includes(q.type) && <div className="mt-4 space-y-2">
            <h4 className="text-sm font-semibold">Pilihan</h4>
            {(q.options || []).map((option) => <div key={option.id} className="rounded-lg border border-slate-200 bg-white p-3">
              <span className="text-xs font-mono text-slate-500">{option.id}</span>
              <input aria-label="Teks pilihan" className={`${field} mt-1`} value={option.label} onChange={(e) => updateOption(q, option.id, { label: e.target.value })} />
              <div className="mt-2 flex flex-wrap gap-3 text-xs">
                <label><input type="checkbox" checked={!!option.exclusive} onChange={(e) => updateOption(q, option.id, { exclusive: e.target.checked })} /> Eksklusif</label>
                <button className="text-red-700 underline" onClick={() => updateQuestion(q.id, { options: q.options.filter((o) => o.id !== option.id) })}>Hapus pilihan</button>
              </div>
            </div>)}
            <button className="text-sm font-semibold text-emerald-700 underline" onClick={() => updateQuestion(q.id, { options: [...(q.options || []), { id: makeId("o"), label: "" }] })}>+ Tambah pilihan</button>
          </div>}
        </div>)}
      </div>

      <button className="mt-4 rounded-xl border border-emerald-600 px-4 py-2 font-semibold text-emerald-800" onClick={() => setDraft({ ...draft, questions: [...draft.questions, { id: makeId("q"), type: "rating", label: "", required: true, maximum: 5 }] })}>+ Tambah pertanyaan</button>

      <div className="mt-6 flex flex-wrap gap-3">
        <button disabled={saveDraft.isPending} className="rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white disabled:opacity-50" onClick={() => saveDraft.mutate()}>Simpan draf</button>
        <button disabled={publish.isPending} className="rounded-xl bg-slate-900 px-4 py-3 font-bold text-white disabled:opacity-50" onClick={() => { if (window.confirm("Terbitkan draf tersimpan?")) publish.mutate(); }}>Terbitkan draf</button>
      </div>
    </section>

    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Rekap jawaban</h2>
          <p className="mt-1 text-sm text-slate-600">Total jawaban masuk: {data.responses ?? 0}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setShowRekap(!showRekap)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">{showRekap ? "Tutup rekap" : "Tampilkan rekap"}</button>
          {showRekap && rekap?.ringkasan?.length > 0 && (
            <button
              onClick={async () => {
                setMengunduh(true);
                try {
                  await downloadRekapEvaluasiXlsx({ rekap, eventName: `Event ${eventId}` });
                  toast.success("Rekap evaluasi diunduh sebagai Excel.");
                } catch (e) {
                  toast.error("Gagal menyiapkan Excel: " + (e?.message || "coba lagi"));
                } finally {
                  setMengunduh(false);
                }
              }}
              disabled={mengunduh}
              className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
            >
              {mengunduh ? "Menyiapkan Excel…" : "Unduh Excel (.xlsx)"}
            </button>
          )}
        </div>
      </div>

      {showRekap && (rekapLoading ? <p className="mt-4 text-sm text-slate-500">Memuat rekap…</p> : !rekap?.ringkasan?.length ? <p className="mt-4 text-sm text-slate-500">Belum ada jawaban.</p> : <div className="mt-4 space-y-4">
        <p className="text-sm font-semibold text-slate-800">{rekap.total_responses} jawaban · versi form {rekap.form_version ?? "-"}</p>
        {rekap.ringkasan.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <p className="font-semibold text-slate-900">{item.label}</p>
          <p className="mt-1 text-xs text-slate-500">{item.jumlah} jawaban · {item.type}</p>
          {item.type === "rating" && <div className="mt-2 flex flex-wrap gap-3 text-sm">
            <span className="rounded-lg bg-emerald-50 px-3 py-1 font-bold text-emerald-800">Rata-rata {item.rata_rata ?? "-"}</span>
            {Object.entries(item.distribusi || {}).map(([nilai, jumlah]) => <span key={nilai} className="text-slate-700">{nilai}: {jumlah}</span>)}
          </div>}
          {["single", "multiple"].includes(item.type) && <ul className="mt-2 space-y-1 text-sm">
            {(item.pilihan || []).map((p) => <li key={p.id} className="flex justify-between gap-4"><span>{p.label}</span><span className="font-semibold">{p.jumlah}</span></li>)}
          </ul>}
          {["short", "paragraph"].includes(item.type) && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {(item.jawaban || []).map((text, i) => <li key={i}>{text}</li>)}
          </ul>}
        </div>)}
      </div>)}
    </section>
  </main>;
}
