import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import LoadingState from "@/components/shared/LoadingState";
import { evaluationApi, halaqahError } from "./api";
import { answerError } from "./validation";
import HalaqahQuestion from "./HalaqahQuestion";

export default function EvaluationFormPage() {
  const { registrationId } = useParams();
  const client = useQueryClient();
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["halaqah-evaluation-form", registrationId],
    queryFn: () => evaluationApi.participant(registrationId),
    retry: false,
  });

  const submit = useMutation({
    mutationFn: (payload) => evaluationApi.submit(registrationId, payload),
    onSuccess: () => {
      toast.success("Terima kasih, jawaban evaluasi tersimpan.");
      client.invalidateQueries({ queryKey: ["halaqah-evaluation-form", registrationId] });
    },
    onError: (err) => toast.error(halaqahError(err)),
  });

  if (isPending) return <LoadingState bentuk="form" label="Memuat kuesioner evaluasi…" />;
  if (error) return <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6"><h1 className="mb-2 text-xl font-bold text-slate-900">Evaluasi belum bisa dibuka</h1><p role="alert" className="text-red-700">{halaqahError(error)}</p><button className="mt-4 text-emerald-700 underline" onClick={() => refetch()}>Coba lagi</button></div>;

  const questions = data?.form?.questions || [];
  const ready = data?.open && data?.form_version && questions.length;

  function send(event) {
    event.preventDefault();
    const next = {};
    for (const question of questions) {
      const failure = answerError(question, answers[question.id]);
      if (failure) next[question.id] = failure;
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    submit.mutate({ version: data.form_version, answers });
  }

  return <div className="mx-auto max-w-3xl space-y-6 pb-12">
    <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-green-700 p-6 text-white sm:p-8">
      <p className="text-sm font-semibold text-emerald-100">MPJ FEST · EVALUASI HALAQAH</p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{data?.form?.title || "Evaluasi Halaqah"}</h1>
      <p className="mt-3 text-emerald-50">Bantu kami memperbaiki Halaqah berikutnya. Jawaban Anda hanya dibaca panitia dan tidak dapat diubah setelah dikirim.</p>
    </div>

    {data?.completed ? <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
      <p className="font-bold">Terima kasih, jawaban evaluasi Anda sudah tersimpan.</p>
      <Link className="mt-4 inline-block font-semibold underline" to={`/participant/tickets/${registrationId}`}>Kembali ke tiket</Link>
    </div>
      : !data?.required ? <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">Kuesioner evaluasi belum dibuka untuk kegiatan ini.</div>
      : !data?.eligible ? <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">Evaluasi tersedia setelah pembayaran terverifikasi.</div>
      : data?.closed ? <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">Batas pengisian evaluasi sudah lewat.</div>
      : !ready ? <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">Form evaluasi belum diterbitkan. Hubungi panitia.</div>
      : <form onSubmit={send} className="space-y-5" noValidate>
        {questions.map((question) => <HalaqahQuestion key={question.id} question={question} value={answers[question.id]} error={errors[question.id]} onChange={(value) => setAnswers((old) => ({ ...old, [question.id]: value }))} />)}
        {data.deadline && <p className="text-sm text-slate-600">Batas pengisian: {new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(data.deadline))} WIB</p>}
        <button disabled={submit.isPending} className="w-full rounded-xl bg-emerald-700 px-5 py-4 font-bold text-white hover:bg-emerald-800 disabled:opacity-60">{submit.isPending ? "Mengirim…" : "Kirim Evaluasi"}</button>
      </form>}
  </div>;
}
