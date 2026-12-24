import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import LoadingState from "@/components/shared/LoadingState";
import { halaqahApi, halaqahError } from "./api";
import { answerError } from "./validation";
import HalaqahQuestion from "./HalaqahQuestion";
import CompletedHalaqahGroupLinks from "@/features/ticket/CompletedHalaqahGroupLinks";

export default function HalaqahFormPage() {
  const { registrationId } = useParams();
  const client = useQueryClient();
  const [answers, setAnswers] = useState({});
  const [gender, setGender] = useState("");
  const [errors, setErrors] = useState({});
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["halaqah-form", registrationId], queryFn: () => halaqahApi.participant(registrationId), retry: false,
  });
  const submit = useMutation({
    mutationFn: (payload) => halaqahApi.submit(registrationId, payload),
    onSuccess: () => {
      toast.success("Jawaban tersimpan. Tiket Anda sekarang tersedia.");
      client.invalidateQueries({ queryKey: ["halaqah-form", registrationId] });
      client.invalidateQueries({ queryKey: ["ticket", registrationId] });
      client.invalidateQueries({ queryKey: ["my-registrations"] });
    },
    onError: (err) => toast.error(halaqahError(err)),
  });
  if (isPending) return <LoadingState bentuk="form" label="Memuat formulir Halaqah…" />;
  if (error) return <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6"><h1 className="mb-2 text-xl font-bold text-slate-900">Formulir Halaqah belum bisa dibuka</h1><p role="alert" className="text-red-700">{halaqahError(error)}</p><button className="mt-4 text-emerald-700 underline" onClick={() => refetch()}>Coba lagi</button></div>;
  const questions = data?.form?.questions || [];
  const ready = data?.required && data?.eligible && !data?.completed && data?.form_version && questions.length;
  function send(event) {
    event.preventDefault();
    const next = {};
    for (const question of questions) {
      const failure = answerError(question, answers[question.id]);
      if (failure) next[question.id] = failure;
    }
    const selectedGender = data.gender || gender;
    if (!["putra", "putri"].includes(selectedGender)) next.gender = "Pilih jenis kelamin.";
    setErrors(next);
    if (Object.keys(next).length) return;
    submit.mutate({ version: data.form_version, gender: selectedGender, answers });
  }
  return <div className="mx-auto max-w-3xl space-y-6 pb-12">
    <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-green-700 p-6 text-white sm:p-8">
      <p className="text-sm font-semibold text-emerald-100">MPJ FEST · HALAQAH</p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{data?.form?.title || "Pemetaan Halaqah"}</h1>
      <p className="mt-3 text-emerald-50">Setiap pesantren memiliki cerita, tantangan, dan potensi yang berbeda. Bagikan kondisi pesantren Anda agar pembahasan berangkat dari persoalan nyata. Waktu pengisian sekitar 3 menit.</p>
    </div>
    {data?.completed ? <><div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900"><p className="font-bold">Jawaban Anda sudah tersimpan.</p><p>Komisi: {data.commission?.name || data.commission || "Ditentukan panitia"}. Pengiriman hanya satu kali.</p><Link className="mt-4 inline-block font-semibold underline" to={`/participant/tickets/${registrationId}`}>Lihat tiket</Link></div><CompletedHalaqahGroupLinks registrationId={registrationId} form={data} /></>
      : !ready ? <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">{!data?.required ? "Form pemetaan belum diaktifkan untuk pendaftaran ini." : !data?.eligible ? "Form tersedia setelah pembayaran terverifikasi." : "Form belum diterbitkan. Hubungi panitia."}</div>
      : <form onSubmit={send} data-halaqah-unsaved={Object.keys(answers).length || gender ? "true" : undefined} className="space-y-5" noValidate>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold text-slate-900">Identitas peserta</h2><p className="mt-1 text-sm text-slate-600">Periksa data dari pendaftaran; tidak perlu diketik ulang.</p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            {[["Nama", data.identity?.name], ["Asal pesantren", data.identity?.institution], ["NIAM", data.identity?.niam], ["WhatsApp", data.identity?.whatsapp]].map(([label, value]) => <div key={label}><dt className="font-semibold text-slate-600">{label}</dt><dd className="text-slate-900">{value || "Belum tersedia di data pendaftaran"}</dd></div>)}
          </dl>
          {data.gender ? <p className="mt-3 capitalize text-slate-800">Jenis kelamin: {data.gender}</p> : <fieldset className="mt-4"><legend className="font-semibold text-slate-900">Jenis kelamin *</legend><div className="mt-2 flex gap-5">{["putra", "putri"].map((item) => <label key={item} className="flex items-center gap-2 capitalize"><input type="radio" name="gender" checked={gender === item} onChange={() => setGender(item)} />{item}</label>)}</div>{errors.gender && <p role="alert" className="text-sm text-red-700">{errors.gender}</p>}</fieldset>}</div>
        {questions.map((question) => <HalaqahQuestion key={question.id} question={question} value={answers[question.id]} error={errors[question.id]} onChange={(value) => setAnswers((old) => ({ ...old, [question.id]: value }))} />)}
        {data.deadline && <p className="text-sm text-slate-600">Batas pengisian: {new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(data.deadline))} WIB</p>}
        <button disabled={submit.isPending} className="w-full rounded-xl bg-emerald-700 px-5 py-4 font-bold text-white hover:bg-emerald-800 disabled:opacity-60">{submit.isPending ? "Mengirim…" : "Kirim Jawaban & Terbitkan Tiket"}</button>
      </form>}
  </div>;
}
