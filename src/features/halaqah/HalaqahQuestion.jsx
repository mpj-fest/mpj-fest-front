export default function HalaqahQuestion({ question, value, onChange, error }) {
  const base = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100";
  return (
    <fieldset className="rounded-2xl border border-slate-200 bg-white p-5">
      <legend className="px-1 text-base font-semibold text-slate-900">{question.label} {question.required && <span className="text-red-600">*</span>}</legend>
      {question.type === "multiple" && <p className="mb-3 text-sm text-slate-600">Pilih {question.minimum ?? (question.required ? 1 : 0)}–{question.maximum ?? "beberapa"} jawaban.</p>}
      {question.type === "single" || question.type === "multiple" ? (
        <div className="space-y-2">
          {(question.options || []).map((option) => {
            const checked = question.type === "single" ? value === option.id : (value || []).includes(option.id);
            return <label key={option.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-emerald-50">
              <input type={question.type === "single" ? "radio" : "checkbox"} name={question.id} checked={checked} onChange={() => {
                if (question.type === "single") return onChange(option.id);
                const next = checked ? (value || []).filter((id) => id !== option.id) : [...(value || []), option.id];
                onChange(option.exclusive ? [option.id] : next.filter((id) => !question.options.find((item) => item.id === id)?.exclusive));
              }} className="mt-1 accent-emerald-700" />
              <span className="text-sm text-slate-800">{option.label}</span>
            </label>;
          })}
        </div>
      ) : question.type === "rating" ? (
        <div className="flex flex-wrap items-center gap-2">
          {Array.from({ length: question.maximum ?? 5 }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`Nilai ${n}`}
              aria-pressed={Number(value) === n}
              onClick={() => onChange(n)}
              className={`h-11 w-11 rounded-xl border text-sm font-bold transition ${Number(value) === n ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"}`}
            >
              {n}
            </button>
          ))}
          <span className="ml-1 text-xs text-slate-500">1 = sangat kurang · {question.maximum ?? 5} = sangat baik</span>
        </div>
      ) : question.type === "paragraph" ? (
        <textarea aria-label={question.label} rows={4} maxLength={5000} className={base} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="Jangan cantumkan identitas pihak yang terlibat dalam persoalan sensitif." />
      ) : <input aria-label={question.label} type="text" maxLength={500} className={base} value={value || ""} onChange={(e) => onChange(e.target.value)} />}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </fieldset>
  );
}
