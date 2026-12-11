// Proposed defaults only; nothing is persisted or activated until Superadmin saves.
export const defaultCommissions = [
  { key: "organisasi", name: "Organisasi", quota: null, location: "Aula Utama GSM", active: true },
  { key: "tematik", name: "Tematik", quota: 125, location: "", active: true },
  { key: "konten", name: "Konten", quota: 125, location: "", active: true },
];

const issue = (id, label, commission, exclusive = false) => ({
  id, label, scores: { [commission]: 1 }, exclusive,
});

export const defaultDraft = {
  title: "Pemetaan Halaqah MPJ Fest 2026",
  questions: [
    { id: "pengalaman_mpj", type: "single", label: "Apakah ini pertama kalinya Anda mengikuti kegiatan MPJ?", required: true, report_only: true,
      options: [{ id: "pertama", label: "Pertama kali" }, { id: "pernah", label: "Sudah pernah" }] },
    { id: "tantangan_pesantren", type: "multiple", label: "Apa tantangan yang paling terasa di pesantren Anda saat ini?", required: true, report_only: false, minimum: 1, maximum: 2,
      options: [
        issue("A1", "Program kerja dan koordinasi antara MPJ Pusat dan Regional belum berjalan maksimal.", "organisasi"),
        issue("A2", "Kami kesulitan mencari kader dan penerus kepengurusan maupun tim media pesantren.", "organisasi"),
        issue("A3", "Organisasi kami belum memiliki sumber pendanaan mandiri dan berkelanjutan.", "organisasi"),
        issue("B1", "Tim media masih membutuhkan arahan terkait adab berkhidmah di pesantren.", "tematik"),
        issue("B2", "Santri menghadapi masalah di media sosial, seperti perundungan atau penyebaran informasi pribadi.", "tematik"),
        issue("B3", "Belum ada prosedur yang jelas untuk menangani krisis dan melaporkan isu sensitif.", "tematik"),
        issue("C1", "Kami belum memahami cara menggunakan AI secara tepat dan beretika dalam produksi konten.", "konten"),
        issue("C2", "Konten kami masih sebatas dokumentasi dan belum berkembang menjadi cerita yang berdampak.", "konten"),
        issue("C3", "Kami kesulitan mengembangkan karya kreatif menjadi sumber pendapatan media pesantren.", "konten"),
        issue("D1", "Belum memiliki keresahan khusus.", "organisasi", true),
      ] },
    { id: "cerita_nyata", type: "paragraph", label: "Jika berkenan, ceritakan persoalan nyata yang ingin Anda bahas dalam Halaqah.", required: false, report_only: true },
  ],
  rules: { tie_commission: "organisasi", overflow_commission: "organisasi" },
};
