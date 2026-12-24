import { useRouteError, Link } from "react-router-dom";

/**
 * Layar error ROUTE yang ramah — ditampilkan React Router bila terjadi
 * kesalahan render pada sebuah halaman (menggantikan layar "stack" default).
 */
export default function RouteError() {
  const error = useRouteError();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-yellow-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-center shadow-xl shadow-slate-900/5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-2xl ring-1 ring-red-100">
          ⚠️
        </div>

        <h1 className="mt-5 text-xl font-black text-slate-900">
          Terjadi kesalahan pada halaman ini
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Ada masalah tak terduga saat menampilkan halaman. Silakan muat ulang,
          atau kembali ke halaman utama.
        </p>

        {error?.message && (
          <p className="mt-3 overflow-hidden text-ellipsis rounded-xl bg-slate-50 px-3 py-2 text-left text-xs text-slate-500 ring-1 ring-slate-100">
            {String(error.message)}
          </p>
        )}

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button
            onClick={() => window.location.reload()}
            className="rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]"
          >
            Muat Ulang
          </button>

          <Link
            to="/"
            className="rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-600 transition hover:border-green-300 hover:text-green-700"
          >
            Ke Halaman Utama
          </Link>
        </div>
      </div>
    </div>
  );
}
