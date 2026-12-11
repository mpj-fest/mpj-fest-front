import { useState } from "react";
import HalaqahQuestion from "./HalaqahQuestion";
import { answerError } from "./validation";

export default function HalaqahPreview({ draft }) {
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [valid, setValid] = useState(false);
  function check() {
    const next = {};
    for (const question of draft.questions) {
      const error = answerError(question, answers[question.id]);
      if (error) next[question.id] = error;
    }
    setErrors(next);
    setValid(Object.keys(next).length === 0);
  }
  return <div className="mt-6 space-y-4 rounded-xl border-2 border-dashed border-emerald-300 p-5">
    <h3 className="font-bold">{draft.title} · Pratinjau</h3>
    <p className="text-sm text-slate-600">Simulasi tidak menyimpan jawaban, mengurangi kuota, atau menerbitkan tiket.</p>
    {draft.questions.map((q) => <HalaqahQuestion key={q.id} question={q} value={answers[q.id]} error={errors[q.id]} onChange={(value) => { setValid(false); setAnswers((old) => ({ ...old, [q.id]: value })); }} />)}
    <button type="button" className="rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white" onClick={check}>Uji validasi</button>
    {valid && <p role="status" className="text-sm font-semibold text-emerald-800">Semua jawaban valid. Tidak ada data yang dikirim.</p>}
  </div>;
}
