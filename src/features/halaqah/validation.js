export function answerError(question, value) {
  if (question.type === "multiple") {
    const count = Array.isArray(value) ? value.length : 0;
    if (count < (question.minimum ?? (question.required ? 1 : 0))) return "Pilih lebih banyak jawaban.";
    if (question.maximum && count > question.maximum) return `Maksimal ${question.maximum} pilihan.`;
    if (value?.some((id) => !question.options?.some((option) => option.id === id))) return "Pilihan tidak tersedia.";
    if (count > 1 && value.some((id) => question.options?.find((option) => option.id === id)?.exclusive)) return "Pilihan ini tidak dapat digabung dengan pilihan lain.";
  } else if (question.type === "single") {
    if (question.required && !value) return "Pilih satu jawaban.";
    if (value && !question.options?.some((option) => option.id === value)) return "Pilihan tidak tersedia.";
  } else if (question.required && !String(value ?? "").trim()) return "Jawaban wajib diisi.";
  return null;
}
