import LoadingDots from "./LoadingDots";

export default function PageLoader() {
  return (
    <div className="grid min-h-dvh place-items-center bg-fest-canvas p-4">
      <div role="status" className="flex w-full max-w-64 flex-col items-center gap-4 rounded-2xl border border-green-900/10 bg-white px-6 py-7 text-center shadow-sm">
        <img src="/mpj-horizontal-color.png" alt="MPJ Fest" className="h-9 w-auto" />
        <LoadingDots />
        <p className="text-sm font-semibold text-green-800">Memuat halaman…</p>
      </div>
    </div>
  );
}
