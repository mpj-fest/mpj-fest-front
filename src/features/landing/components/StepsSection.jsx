import { Link } from "react-router-dom";

const steps = [
  { title: "Pilih lomba atau kegiatan", text: "Buka detail untuk melihat syarat, biaya, dan jadwal. Lomba diikuti atas nama pesantren; kegiatan diikuti per peserta." },
  { title: "Selesaikan pendaftaran", text: "Untuk lomba, Admin Pesantren mendaftarkan lembaga dan memilih perwakilan. Untuk kegiatan, ikuti opsi pendaftaran yang tersedia pada halaman detail." },
  { title: "Bayar sesuai petunjuk tagihan", text: "Buka tagihan di akun MPJ Fest dan ikuti metode pembayaran yang tersedia. Cek kembali status pembayarannya di akun Anda." },
  { title: "Unggah karya atau buka tiket", text: "Perwakilan lomba mengunggah karya sesuai ketentuan cabang. Peserta kegiatan membuka tiket QR setelah pembayaran dikonfirmasi." },
];

export default function StepsSection() {
  return (
    <section id="alur" aria-labelledby="alur-title" className="scroll-mt-6">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 id="alur-title" className="text-2xl font-extrabold tracking-tight text-green-900">Langkah pendaftaran</h2>
        <Link to="/kegiatan" className="inline-flex min-h-11 items-center text-sm font-bold text-green-800 underline underline-offset-4">Lihat lomba & kegiatan</Link>
      </div>
      <ol className="mt-3 divide-y divide-green-900/10 rounded-2xl border border-green-900/12 bg-white px-4 sm:px-5">
        {steps.map(({ title, text }, index) => (
          <li className="flex items-start gap-3 py-4" key={title}>
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-green-100 text-sm font-extrabold text-green-900">{index + 1}</span>
            <div className="min-w-0"><h3 className="text-sm font-extrabold text-green-900">{title}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p></div>
          </li>
        ))}
      </ol>
    </section>
  );
}
