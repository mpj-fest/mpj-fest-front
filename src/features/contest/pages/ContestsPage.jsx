import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Trophy,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MapPin,
  CalendarDays,
  Users,
  Sparkles,
  FileText,
} from "lucide-react";

import { useContests } from "../hooks/useContests";
import { usePublicFestivals } from "@/features/payments/hooks/usePublicFestivals";
import { Skeleton, SkeletonTable } from "@/components/shared/Skeleton";
import ListEmpty from "@/components/shared/ListEmpty";

export default function ContestsPage() {
  const { data: festivalData } = usePublicFestivals();
  const festivals = festivalData?.data || [];

  const publishedFestival = festivals.find((f) => f.status === "published");

  const [selectedFestival, setSelectedFestival] = useState(null);

  useEffect(() => {
    if (selectedFestival === null && festivals.length > 0) {
      setSelectedFestival(publishedFestival ? String(publishedFestival.id) : "all");
    }
  }, [selectedFestival, festivals, publishedFestival]);

  const { data, isLoading } = useContests(selectedFestival);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full rounded-3xl" />
        <SkeletonTable rows={4} cols={3} className="rounded-3xl bg-white/70 p-6 shadow-sm" />
      </div>
    );
  }

  const contests = data?.data || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={12} />
            Manajemen Karya Lomba
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            Peserta &amp; Karya Lomba
          </h1>
          <p className="mt-2 text-slate-500">
            Pantau daftar peserta setiap cabang lomba beserta karya yang telah dikirimkan dan penilaian juri.
          </p>
        </div>
      </div>

      {/* Filter Festival */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-3 justify-between items-center">
          <span className="text-sm font-medium text-slate-600">Filter Festival</span>
          <select
            value={selectedFestival ?? ""}
            onChange={(e) => setSelectedFestival(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500 bg-white"
          >
            <option value="all">Semua Festival</option>
            {festivals.map((festival) => (
              <option key={festival.id} value={String(festival.id)}>
                {festival.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Daftar Lomba */}
      {contests.length === 0 ? (
        <ListEmpty
          icon={Trophy}
          title="Belum ada cabang lomba"
          description="Lomba yang Anda kelola akan muncul di sini."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {contests.map((ev) => {
            const totalPeserta = Number(ev.total_peserta) || 0;
            const totalKarya = Number(ev.total_karya) || 0;
            const verified = Number(ev.karya_verified) || 0;
            const pending = Number(ev.karya_pending) || 0;
            const rejected = Number(ev.karya_rejected) || 0;
            const progressKarya = totalPeserta > 0 ? Math.round((totalKarya / totalPeserta) * 100) : 0;

            return (
              <Link
                key={ev.id}
                to={`${ev.id}?festival_id=${selectedFestival}`}
                className="group block rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-900 group-hover:text-emerald-700 transition">
                        {ev.nama}
                      </h3>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                        {ev.kategori}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={13} /> {ev.lokasi}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={13} /> {ev.festival?.nama || "-"}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 shrink-0">
                    <Trophy size={20} />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-slate-50 px-3 py-2">
                    <span className="text-slate-500">Peserta</span>
                    <p className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1">
                      <Users size={13} className="text-slate-400" /> {totalPeserta}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3 py-2">
                    <span className="text-slate-500">Karya Masuk</span>
                    <p className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1">
                      <Upload size={13} className="text-slate-400" /> {totalKarya}
                    </p>
                  </div>
                </div>

                {/* Rincian status karya */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <CheckCircle2 size={11} /> {verified} terverifikasi
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                    <Clock size={11} /> {pending} menunggu
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700">
                    <AlertTriangle size={11} /> {rejected} ditolak
                  </span>
                </div>

                {/* Progres karya masuk */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
                    <span className="flex items-center gap-1">
                      <FileText size={11} /> Karya masuk
                    </span>
                    <span className="font-semibold text-slate-700">{progressKarya}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] transition-all"
                      style={{ width: `${progressKarya}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
