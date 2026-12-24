import { Component } from "react";

/**
 * Error boundary tingkat aplikasi — menangkap error render/klik yang lolos
 * dari boundary React Router, agar tidak pernah tampil layar putih/stack.
 */
export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "" };
  }

  componentDidCatch(error, info) {
    console.error("[AppErrorBoundary]", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-center shadow-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-2xl ring-1 ring-red-100">
              ⚠️
            </div>
            <h1 className="mt-5 text-xl font-black text-slate-900">
              Aplikasi mengalami kendala
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Silakan muat ulang halaman untuk melanjutkan.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-[1.02]"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
