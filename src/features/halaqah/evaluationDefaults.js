// Draf bawaan kuesioner evaluasi Halaqah. Tidak aktif sampai panitia menyimpan & menerbitkan.
export const defaultEvaluationDraft = {
  title: "Evaluasi Halaqah MPJ Fest 2026",
  questions: [
    {
      id: "materi",
      type: "rating",
      label: "Bagaimana kualitas materi Halaqah yang Anda ikuti?",
      required: true,
      maximum: 5,
    },
    {
      id: "pemateri",
      type: "rating",
      label: "Bagaimana kualitas pemateri/fasilitator?",
      required: true,
      maximum: 5,
    },
    {
      id: "pelaksanaan",
      type: "rating",
      label: "Bagaimana pelaksanaan acara (waktu, tempat, konsumsi)?",
      required: true,
      maximum: 5,
    },
    {
      id: "manfaat",
      type: "single",
      label: "Seberapa bermanfaat Halaqah ini untuk pesantren Anda?",
      required: true,
      options: [
        { id: "sangat", label: "Sangat bermanfaat" },
        { id: "cukup", label: "Cukup bermanfaat" },
        { id: "kurang", label: "Kurang bermanfaat" },
      ],
    },
    {
      id: "saran",
      type: "paragraph",
      label: "Saran perbaikan untuk Halaqah berikutnya",
      required: false,
    },
  ],
};
