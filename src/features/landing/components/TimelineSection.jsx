import { Sparkles, CalendarDays, Info } from "lucide-react";

import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { formatRangeTanggal } from "@/lib/format";

/**
 * Timeline/rundown kegiatan festival — data dari `festival.timelines`
 * (diatur panitia; tampil ke publik di halaman beranda).
 */
export default function TimelineSection() {
  const { data, isPending, isError, refetch } = useActiveFestival();
  const festival = data?.data;
  const timeline = festival?.timelines || [];

  if (!timeline.length) return (
    <div className="mx-auto max-w-7xl px-4 py-12 text-slate-600 sm:px-6" role="status">
      {isPending ? "Memuat jadwal…" : isError ? "Jadwal belum bisa dimuat." : "Jadwal belum diumumkan."}
      {isError && <button type="button" onClick={() => refetch()} className="ml-2 min-h-11 font-semibold text-green-800 underline">Coba lagi</button>}
    </div>
  );

  return (
    <section id="timeline" className="relative overflow-hidden py-12 sm:py-16 scroll-mt-24">
      {/* dekorasi */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute right-10 top-10 h-72 w-72 rounded-full bg-emerald-100/50 blur-3xl" />
        <div className="absolute -left-20 bottom-10 h-72 w-72 rounded-full bg-yellow-100/50 blur-3xl" />
      </div>

      <div className="container relative mx-auto px-6">
        {/* HEADER */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={15} />
            Rangkaian Kegiatan
          </span>

          <h2 className="mt-5 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
            {festival?.nama || "MPJ Fest"}
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Catat tanggal pentingnya — dari pendaftaran lomba hingga malam
            penganugerahan.
          </p>
        </div>

        {/* TIMELINE */}
        <div className="mx-auto mt-14 max-w-3xl">
          <ol className="relative space-y-4">
            {timeline.map((item, index) => (
              <li key={item.id ?? index} className="relative">
                <div className="flex items-start gap-4 rounded-[24px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(15,23,42,0.10)] sm:p-6">
                  {/* nomor bulat */}
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] text-base font-black text-white shadow-md shadow-green-500/25">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold text-slate-900 sm:text-lg">
                      {item.judul}
                    </p>

                    <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-green-700">
                      <CalendarDays size={14} className="shrink-0" />
                      {formatRangeTanggal(item.tanggal_mulai, item.tanggal_selesai)}
                    </p>

                    {item.keterangan && (
                      <p className="mt-2 flex items-start gap-2 rounded-2xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800 ring-1 ring-amber-200/70">
                        <Info size={13} className="mt-0.5 shrink-0" />
                        <span className="min-w-0">{item.keterangan}</span>
                      </p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
