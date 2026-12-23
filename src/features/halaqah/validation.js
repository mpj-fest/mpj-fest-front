export function answerError(question, value) {
  if (question.type === "rating") {
    const max = question.maximum ?? 5;
    if (question.required && (value === undefined || value === null || value === "")) return "Beri penilaian.";
    if (value !== undefined && value !== null && value !== "") {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 1 || n > max) return `Nilai harus 1–${max}.`;
    }
    return null;
  }
  if (question.type === "multiple") {
    const count = Array.isArray(value) ? value.length : 0;
    // Pertanyaan opsional boleh dikosongkan; batas minimum hanya berlaku
    // setelah peserta memilih sesuatu.
    if (count === 0 ? question.required : count < (question.minimum ?? 1)) return "Pilih lebih banyak jawaban.";
    if (question.maximum && count > question.maximum) return `Maksimal ${question.maximum} pilihan.`;
    if (value?.some((id) => !question.options?.some((option) => option.id === id))) return "Pilihan tidak tersedia.";
    if (count > 1 && value.some((id) => question.options?.find((option) => option.id === id)?.exclusive)) return "Pilihan ini tidak dapat digabung dengan pilihan lain.";
  } else if (question.type === "single") {
    if (question.required && !value) return "Pilih satu jawaban.";
    if (value && !question.options?.some((option) => option.id === value)) return "Pilihan tidak tersedia.";
  } else if (question.required && !String(value ?? "").trim()) return "Jawaban wajib diisi.";
  return null;
}
