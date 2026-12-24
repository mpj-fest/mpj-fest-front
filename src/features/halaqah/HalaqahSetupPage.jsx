import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import LoadingState from "@/components/shared/LoadingState";
import { halaqahApi, halaqahError } from "./api";
import { defaultCommissions, defaultDraft } from "./defaults";
import HalaqahPreview from "./HalaqahPreview";

const modes = { umum: "Satu grup umum", gender: "Per jenis kelamin", commission: "Per komisi", commission_gender: "Per komisi dan jenis kelamin" };
const kinds = { single: "Pilihan tunggal", multiple: "Kotak centang", short: "Jawaban pendek", paragraph: "Paragraf" };
const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none";
const makeId = (prefix) => `${prefix}_${crypto.randomUUID()}`;
const paid = (value) => value === "" ? null : Number(value);
const linkKeys = (mode, commissions) => mode === "umum" ? ["umum"] : mode === "gender" ? ["putra", "putri"] : mode === "commission" ? commissions.map((c) => c.key) : commissions.flatMap((c) => [`${c.key}_putra`, `${c.key}_putri`]);

export default function HalaqahSetupPage() {
  const { eventId } = useParams();
  const client = useQueryClient();
  const [settings, setSettings] = useState(null);
  const [draft, setDraft] = useState(null);
  const [preview, setPreview] = useState(false);
  const { data, isPending, error, refetch } = useQuery({ queryKey: ["halaqah-config", eventId], queryFn: () => halaqahApi.config(eventId), retry: false });
  useEffect(() => {
    if (!data) return;
    // Preserve unsaved edits while a save invalidates the query.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings((old) => old ?? { enabled: data.enabled, title: data.commissions?.length ? data.title : defaultDraft.title, deadline: data.deadline || "", wa_mode: data.wa_mode || "commission_gender", wa_links: data.wa_links || {}, commissions: data.commissions?.length ? data.commissions : defaultCommissions });
    setDraft((old) => old ?? (data.draft || defaultDraft));
  }, [data]);
  const saveConfig = useMutation({ mutationFn: () => halaqahApi.saveConfig(eventId, { ...settings, deadline: settings.deadline || null, commissions: settings.commissions.map((c) => ({ ...c, quota: c.quota === null ? null : Number(c.quota) })) }), onSuccess: () => { toast.success("Pengaturan tersimpan."); client.invalidateQueries({ queryKey: ["halaqah-config", eventId] }); }, onError: (e) => toast.error(halaqahError(e)) });
  const saveDraft = useMutation({ mutationFn: () => halaqahApi.saveDraft(eventId, draft), onSuccess: () => { toast.success("Draf tersimpan; peserta tetap melihat versi terbit."); client.invalidateQueries({ queryKey: ["halaqah-config", eventId] }); }, onError: (e) => toast.error(halaqahError(e)) });
  const publish = useMutation({ mutationFn: () => halaqahApi.publish(eventId), onSuccess: () => { toast.success("Versi baru diterbitkan."); client.invalidateQueries({ queryKey: ["halaqah-config", eventId] }); }, onError: (e) => toast.error(halaqahError(e)) });
  const update = (key, value) => setSettings((s) => ({ ...s, [key]: value }));
  const updateQuestion = (id, changes) => setDraft((s) => ({ ...s, questions: s.questions.map((q) => q.id === id ? { ...q, ...changes } : q) }));
  const updateOption = (q, id, changes) => updateQuestion(q.id, { options: q.options.map((o) => o.id === id ? { ...o, ...changes } : o) });
  const move = (index, direction) => setDraft((s) => { const questions = [...s.questions]; [questions[index], questions[index + direction]] = [questions[index + direction], questions[index]]; return { ...s, questions }; });
  if (isPending) return <LoadingState bentuk="form" label="Memuat pengaturan Halaqah…" />;
  if (error) return <div role="alert" className="p-6 text-red-700">{halaqahError(error)} <button onClick={() => refetch()} className="underline">Coba lagi</button></div>;
  if (!settings || !draft) return <LoadingState bentuk="form" label="Menyiapkan draf…" />;
  return <main className="mx-auto max-w-5xl space-y-6 pb-16">
    <header className="rounded-3xl bg-gradient-to-br from-emerald-900 to-green-700 p-7 text-white">
      <Link to={`/super-admin/events/${eventId}/edit`} className="text-sm text-emerald-100 underline">← Kembali ke event</Link>
      <h1 className="mt-3 text-3xl font-bold">Pengaturan Pemetaan Halaqah</h1>
      <p className="mt-2 text-emerald-50">Event #{eventId} · Versi terbit: {data.published_version ?? "Belum terbit"}. Simpan draf, periksa pratinjau, lalu terbitkan secara terpisah.</p>
    </header>
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-bold">Pengaturan umum & komisi</h2>
      <label className="mt-4 flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={!!settings.enabled} onChange={(e) => update("enabled", e.target.checked)} /> Aktifkan pemetaan untuk event ini</label>
      <p className="mt-1 text-sm text-amber-800">Tiket peserta lama tetap berlaku sampai fitur diaktifkan dan sebuah versi form telah terbit. Aktifkan setelah form siap.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Nama form<input className={`${field} mt-1`} value={settings.title || ""} onChange={(e) => update("title", e.target.value)} /></label><label className="text-sm font-semibold">Batas waktu (opsional; ISO dengan zona waktu)<input className={`${field} mt-1`} placeholder="2026-12-23T23:59:00+07:00" value={settings.deadline || ""} onChange={(e) => update("deadline", e.target.value)} /></label></div>
      <h3 className="mt-7 font-bold">Komisi</h3>
      <div className="mt-3 space-y-3">{settings.commissions.map((commission, index) => <div key={commission.key} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-4"><span className="text-xs font-mono text-slate-600">{commission.key}</span><input aria-label="Nama komisi" className={field} value={commission.name} onChange={(e) => update("commissions", settings.commissions.map((c, i) => i === index ? { ...c, name: e.target.value } : c))} /><input aria-label="Lokasi komisi" className={field} placeholder="Lokasi" value={commission.location || ""} onChange={(e) => update("commissions", settings.commissions.map((c, i) => i === index ? { ...c, location: e.target.value } : c))} /><div className="flex items-center gap-2"><input aria-label="Kuota komisi" className={field} type="number" min="1" placeholder="Tanpa batas" value={commission.quota ?? ""} onChange={(e) => update("commissions", settings.commissions.map((c, i) => i === index ? { ...c, quota: paid(e.target.value) } : c))} /><label className="text-xs"><input type="checkbox" checked={!!commission.active} onChange={(e) => update("commissions", settings.commissions.map((c, i) => i === index ? { ...c, active: e.target.checked } : c))} /> Aktif</label></div></div>)}</div>
      <h3 className="mt-7 font-bold">Grup WhatsApp</h3><select aria-label="Mode grup" className={`${field} mt-2`} value={settings.wa_mode} onChange={(e) => update("wa_mode", e.target.value)}>{Object.entries(modes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">{linkKeys(settings.wa_mode, settings.commissions).map((key) => <label key={key} className="text-sm font-medium capitalize">{key.replaceAll("_", " ")}<input type="url" className={`${field} mt-1`} placeholder="https://chat.whatsapp.com/…" value={settings.wa_links[key] || ""} onChange={(e) => update("wa_links", { ...settings.wa_links, [key]: e.target.value })} /></label>)}</div>
      <button disabled={saveConfig.isPending} onClick={() => saveConfig.mutate()} className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white disabled:opacity-50">Simpan pengaturan</button>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-xl font-bold">Form dinamis · Draf</h2><p className="mt-1 text-sm text-slate-600">ID pertanyaan dan pilihan tidak berubah saat judul diubah. Jawaban hanya untuk rekap tidak memengaruhi penempatan.</p>
      <label className="mt-4 block text-sm font-semibold">Judul versi draf<input className={`${field} mt-1`} value={draft.title || ""} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
      <div className="mt-5 space-y-4">{draft.questions.map((q, index) => <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">{q.id}<button disabled={!index} onClick={() => move(index, -1)} className="underline disabled:opacity-40">Naik</button><button disabled={index === draft.questions.length - 1} onClick={() => move(index, 1)} className="underline disabled:opacity-40">Turun</button><button onClick={() => { if (window.confirm("Hapus pertanyaan dari draf? Versi terbit tetap utuh.")) setDraft((s) => ({ ...s, questions: s.questions.filter((item) => item.id !== q.id) })); }} className="text-red-700 underline">Hapus dari draf</button></div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Pertanyaan<input className={`${field} mt-1`} value={q.label} onChange={(e) => updateQuestion(q.id, { label: e.target.value })} /></label><label className="text-sm">Jenis isian<select className={`${field} mt-1`} value={q.type} onChange={(e) => updateQuestion(q.id, { type: e.target.value })}>{Object.entries(kinds).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label></div>
        <div className="mt-3 flex flex-wrap gap-4 text-sm"><label><input type="checkbox" checked={!!q.required} onChange={(e) => updateQuestion(q.id, { required: e.target.checked })} /> Wajib</label><label><input type="checkbox" checked={!!q.report_only} onChange={(e) => updateQuestion(q.id, { report_only: e.target.checked, options: e.target.checked ? (q.options || []).map((o) => ({ ...o, scores: {} })) : q.options })} /> Hanya untuk rekap</label>{q.type === "multiple" && <><label>Minimal <input type="number" min="1" className="w-16 border" value={q.minimum ?? 1} onChange={(e) => updateQuestion(q.id, { minimum: Number(e.target.value) })} /></label><label>Maksimal <input type="number" min="1" className="w-16 border" value={q.maximum ?? 2} onChange={(e) => updateQuestion(q.id, { maximum: Number(e.target.value) })} /></label></>}</div>
        {["single", "multiple"].includes(q.type) && <div className="mt-4 space-y-2"><h4 className="text-sm font-semibold">Pilihan dan bobot</h4>{(q.options || []).map((option) => <div key={option.id} className="rounded-lg border border-slate-200 bg-white p-3"><span className="text-xs font-mono text-slate-500">{option.id}</span><input aria-label="Teks pilihan" className={`${field} mt-1`} value={option.label} onChange={(e) => updateOption(q, option.id, { label: e.target.value })} /><div className="mt-2 flex flex-wrap gap-3 text-xs"><label><input type="checkbox" checked={!!option.exclusive} onChange={(e) => updateOption(q, option.id, { exclusive: e.target.checked })} /> Eksklusif</label>{!q.report_only && settings.commissions.map((c) => <label key={c.key}>{c.name} <input type="number" min="0" className="w-14 rounded border p-1" value={option.scores?.[c.key] ?? 0} onChange={(e) => updateOption(q, option.id, { scores: { ...option.scores, [c.key]: Number(e.target.value) } })} /></label>)}<button className="text-red-700 underline" onClick={() => updateQuestion(q.id, { options: q.options.filter((o) => o.id !== option.id) })}>Hapus pilihan</button></div></div>)}<button className="text-sm font-semibold text-emerald-700 underline" onClick={() => updateQuestion(q.id, { options: [...(q.options || []), { id: makeId("o"), label: "", scores: {} }] })}>+ Tambah pilihan</button></div>}
      </div>)}</div>
      <button className="mt-4 rounded-xl border border-emerald-600 px-4 py-2 font-semibold text-emerald-800" onClick={() => setDraft({ ...draft, questions: [...draft.questions, { id: makeId("q"), type: "single", label: "", required: true, report_only: false, options: [] }] })}>+ Tambah pertanyaan</button>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">{["tie_commission", "overflow_commission"].map((key) => <label key={key} className="text-sm font-medium">{key === "tie_commission" ? "Komisi jika skor seri" : "Komisi jika kuota penuh"}<select className={`${field} mt-1`} value={draft.rules?.[key] || ""} onChange={(e) => setDraft({ ...draft, rules: { ...draft.rules, [key]: e.target.value } })}>{settings.commissions.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</select></label>)}</div>
      <div className="mt-6 flex flex-wrap gap-3"><button disabled={saveDraft.isPending} className="rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white disabled:opacity-50" onClick={() => saveDraft.mutate()}>Simpan draf</button><button className="rounded-xl border border-slate-300 px-4 py-3 font-semibold" onClick={() => setPreview(!preview)}>{preview ? "Tutup pratinjau" : "Pratinjau tanpa menyimpan"}</button><button disabled={publish.isPending} className="rounded-xl bg-slate-900 px-4 py-3 font-bold text-white disabled:opacity-50" onClick={() => { if (window.confirm("Terbitkan draf tersimpan? Jawaban peserta lama tidak akan dihitung ulang.")) publish.mutate(); }}>Terbitkan draf tersimpan</button></div>
      {preview && <HalaqahPreview draft={draft} />}
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Riwayat versi</h2>{!data.versions?.length ? <p className="text-sm text-slate-600">Belum ada versi terbit.</p> : <ul className="mt-3 space-y-2">{data.versions.map((v, index) => <li key={v.id || v.version || index} className="rounded-lg bg-slate-50 p-3 text-sm">Versi {v.version ?? v.id} · {v.published_at || v.created_at || "Waktu tidak tersedia"}</li>)}</ul>}</section>
  </main>;
}
