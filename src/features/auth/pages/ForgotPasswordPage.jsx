import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, KeyRound, Send, CheckCircle2 } from "lucide-react";

import api from "@/lib/axios";

/**
 * Lupa sandi — versi yang benar-benar bisa jalan di sini.
 *
 * Tidak ada email/WhatsApp otomatis di aplikasi ini, jadi pengajuan tidak
 * dikirim ke pengguna melainkan masuk antrean panitia; panitia menyetel
 * sandi baru lalu menghubungi peserta. Karena itu halaman ini TIDAK
 * menjanjikan "cek email Anda".
 */
export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [catatan, setCatatan] = useState("");
  const [terkirim, setTerkirim] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const kirim = async (e) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim()) {
      setError("Isi email, NIP, atau NIAM Anda.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/password-reset-requests", {
        identifier: identifier.trim(),
        catatan: catatan.trim() || null,
      });

      setTerkirim(true);
    } catch (err) {
      if (err?.response?.status === 429) {
        setError("Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
      } else {
        setError(err?.response?.data?.message || "Gagal mengirim permintaan. Coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  const input =
    "h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-500/10";

  return (
    <section className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-yellow-50 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[#2a7d4b] ring-1 ring-emerald-100">
          <KeyRound size={26} />
        </div>

        <h1 className="mt-4 text-center text-2xl font-bold text-slate-900">Lupa Sandi</h1>

        {terkirim ? (
          <>
            <p className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold text-[#2a7d4b]">
              <CheckCircle2 size={17} />
              Permintaan Anda terkirim
            </p>

            <p className="mt-2 text-center text-sm leading-relaxed text-slate-600">
              Panitia akan menyetel sandi baru dan menghubungi Anda lewat{" "}
              <strong>WhatsApp yang terdaftar</strong>. Tidak perlu mengirim ulang.
            </p>

            <Link
              to="/login"
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-sm font-semibold text-white"
            >
              Kembali ke halaman masuk
            </Link>
          </>
        ) : (
          <>
            <p className="mt-2 text-center text-sm leading-relaxed text-slate-500">
              Masukkan email, NIP, atau NIAM yang Anda pakai untuk masuk. Panitia akan
              menyetel sandi baru, aplikasi ini belum mengirim email otomatis.
            </p>

            <form onSubmit={kirim} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="forgot-password-identifier" className="mb-2 block text-sm font-medium text-slate-700">
                  Email, NIP, atau NIAM
                </label>
                <input id="forgot-password-identifier"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="nama@email.com / 2601008"
                  className={input}
                />
              </div>

              <div>
                <label htmlFor="forgot-password-catatan" className="mb-2 block text-sm font-medium text-slate-700">
                  Keterangan
                </label>
                <textarea id="forgot-password-catatan"
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  rows={3}
                  placeholder="mis. nama lengkap & asal pesantren, supaya panitia lebih cepat menemukan akun Anda"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-500/10"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={17} />
                {loading ? "Mengirim…" : "Kirim permintaan"}
              </button>
            </form>
          </>
        )}

        <div className="mt-6 flex justify-center">
          {!terkirim && (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-green-600"
            >
              <ArrowLeft size={16} />
              Kembali ke halaman masuk
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
