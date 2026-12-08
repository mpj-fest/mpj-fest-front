import { ArrowUpRight, Building2, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

const roles = [
  { icon: Building2, title: "Admin Pesantren", text: "Klaim akun dengan NIP pesantren. Setelah disetujui, buat atau kelola akun anggota dan daftarkan pesantren untuk lomba.", link: "/klaim-akun", action: "Klaim akun pesantren" },
  { icon: UserRound, title: "Anggota Pesantren", text: "Minta akun ke Admin Pesantren jika belum punya. Gunakan akun MPJ Fest untuk melihat pendaftaran, tagihan, dan tiket Anda.", link: "/login", action: "Masuk ke akun" },
];

export default function ParticipationSection() {
  return (
    <section id="jalur" aria-labelledby="jalur-title" className="scroll-mt-6">
      <h2 id="jalur-title" className="text-2xl font-extrabold tracking-tight text-green-900">Mulai sesuai peran Anda</h2>
      <p className="mt-1 text-sm text-slate-600">Pilih langkah pertama yang sesuai dengan akun Anda.</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {roles.map(({ icon: Icon, title, text, link, action }, i) => (
          <div key={title} className={`flex min-w-0 flex-col rounded-2xl border border-green-900/12 p-4 sm:p-5 ${i === 0 ? "bg-green-100" : "bg-white"}`}>
            <Icon size={21} className="mb-3 text-green-700" aria-hidden="true" />
            <h3 className="text-lg font-extrabold text-green-900">{title}</h3>
            <p className="mt-1 mb-4 flex-1 text-sm leading-relaxed text-slate-700">{text}</p>
            <Link to={link} className={`inline-flex min-h-11 w-fit items-center gap-2 rounded-lg px-3 text-sm font-bold ${i === 0 ? "bg-green-800 text-white hover:bg-green-700" : "border border-green-900/20 text-green-800 hover:bg-green-100"}`}>{action}<ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        ))}
      </div>
    </section>
  );
}
