import { Link } from "react-router-dom";
import AccountEntryLayout from "../components/AccountEntryLayout";
import RegisterForm from "../components/RegisterForm";

export default function RegisterPage() {
  return (
    <AccountEntryLayout title="Daftar Akun" badge="Peserta umum" intro="Buat akun untuk mengikuti kegiatan MPJ Fest yang terbuka bagi peserta umum." help={
      <>
        <h2 className="font-bold text-green-900">Anggota atau pengurus pesantren?</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">Anggota MPJ tidak perlu daftar di sini. Minta akun ke Admin Pesantren, lalu masuk dengan NIAM.</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">Lomba diikuti atas nama pesantren dan didaftarkan oleh Admin Pesantren. Pengurus dapat klaim akun memakai NIP.</p>
        <Link to="/klaim-akun" className="inline-flex min-h-11 items-center text-sm font-bold text-green-800 underline underline-offset-4">Klaim Akun Pesantren</Link>
      </>
    }>
      <h2 id="register-heading" className="text-xl font-extrabold text-green-900">Data peserta umum</h2>
      <p className="mt-1 mb-5 text-sm text-slate-600">Gunakan email aktif. Kolom bertanda opsional boleh dikosongkan.</p>
      <RegisterForm />
      <p className="mt-4 border-t border-green-900/10 pt-2 text-sm text-slate-700">Sudah punya akun? <Link to="/login" className="inline-flex min-h-11 items-center font-bold text-green-800 underline underline-offset-4">Masuk</Link></p>
    </AccountEntryLayout>
  );
}
