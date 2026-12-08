import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";

const questions = [
  { title: "Apa bedanya NIP dan NIAM?", answer: "NIP adalah nomor identitas pesantren yang dipakai untuk klaim akun Admin Pesantren. NIAM adalah nomor identitas anggota yang bisa dipakai untuk masuk ke akun anggota." },
  { title: "Siapa yang mendaftarkan lomba?", answer: "Admin Pesantren mendaftarkan lembaga untuk cabang lomba yang dipilih. Anggota yang ditunjuk menjadi perwakilan dapat mengunggah karya lembaga." },
  { title: "Di mana cek biaya dan batas pengumpulan karya?", answer: "Buka detail masing-masing lomba untuk melihat biaya yang berlaku, batas jumlah karya, tenggat, dan ketentuan cabang.", link: "/kegiatan", label: "Buka Lomba & Kegiatan" },
  { title: "Di mana melihat jadwal dan lokasi?", answer: "Lihat jadwal festival untuk rangkaian acara. Lokasi dan waktu tiap kegiatan juga tercantum di halaman detailnya.", link: "/jadwal", label: "Buka Jadwal Festival" },
  { title: "Bagaimana mengecek tagihan dan tiket?", answer: "Masuk ke akun MPJ Fest, lalu buka menu Pembayaran untuk mengecek tagihan atau buka tiket dari pendaftaran yang sudah dikonfirmasi.", link: "/login", label: "Masuk ke MPJ Fest" },
];

export default function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-6">
      <h2 id="faq-title" className="text-2xl font-extrabold tracking-tight text-green-900">Pertanyaan umum</h2>
      <div className="mt-4 space-y-2">
        {questions.map(({ title, answer, link, label }) => (
          <details key={title} className="group rounded-xl border border-green-900/12 bg-white open:border-green-600/35">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-2 text-sm font-bold text-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">{title}<ChevronDown size={17} className="shrink-0 text-green-700 group-open:rotate-180" aria-hidden="true" /></summary>
            <div className="px-4 pb-4 text-sm leading-relaxed text-slate-700"><p>{answer}</p>{link && <Link to={link} className="inline-flex min-h-11 items-center font-bold text-green-800 underline underline-offset-4">{label}</Link>}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
