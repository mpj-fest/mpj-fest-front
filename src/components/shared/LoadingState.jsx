import LoadingDots from "./LoadingDots";

export default function LoadingState({ label = "Memuat data…", className = "", compact = false }) {
  return (
    <div className={`grid w-full place-items-center ${compact ? "py-12" : "min-h-[50vh] py-16"} ${className}`}>
      <div role="status" className="mx-4 flex max-w-full flex-wrap items-center justify-center gap-3 rounded-2xl border border-green-900/10 bg-green-50 px-4 py-3 text-center">
        <LoadingDots />
        <p className="text-sm font-semibold text-green-800">{label}</p>
      </div>
    </div>
  );
}
