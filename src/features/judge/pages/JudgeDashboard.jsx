import { Link } from "react-router-dom";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import { FolderKanban, FileCheck, Clock, Trophy } from "lucide-react";

import { useJudgeDashboard } from "../hooks/useJudgeDashboard";
import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import LoadingState from "@/components/shared/LoadingState";

export default function JudgeDashboard() {
  const { data, isLoading } = useJudgeDashboard();
  const { data: activeFestival } = useActiveFestival();

  if (isLoading) {
    return <LoadingState bentuk="kartu" label="Memuat data…" />;
  }

  const stats = data?.data;
  const festival = activeFestival?.data;

  const total = Number(stats?.total_karya ?? 0);

  const dinilai = Number(stats?.sudah_dinilai ?? 0);

  const progress = total > 0 ? Math.round((dinilai / total) * 100) : 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* HERO */}
      <PageHeader
        title="Dashboard Juri"
        description={`${festival?.nama ? `${festival.nama}. ` : ""}Pantau karya yang sudah dan belum Anda nilai.`}
      />

      {/* STATS */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          title="Total Event"
          value={stats?.total_event ?? 0}
          icon={FolderKanban}
          tone="sky"
          description="Total event yang dinilai"
        />

        <StatCard
          title="Total Karya"
          value={stats?.total_karya ?? 0}
          icon={Trophy}
          tone="violet"
          description="Total karya masuk"
        />

        <StatCard
          title="Sudah Dinilai"
          value={stats?.sudah_dinilai ?? 0}
          icon={FileCheck}
          tone="emerald"
          description="Karya sudah diberi nilai"
          progress={progress}
          progressLabel={`${dinilai}/${total}`}
        />

        <StatCard
          title="Belum Dinilai"
          value={stats?.belum_dinilai ?? 0}
          icon={Clock}
          tone="amber"
          description="Karya menunggu penilaian"
          progress={total > 0 ? 100 - progress : 0}
          progressLabel={`${total - dinilai}/${total}`}
        />
      </div>

      {/* PROGRES */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Progres penilaian</h2>
            <p className="text-sm text-slate-600">
              {total === 0
                ? "Belum ada karya yang perlu dinilai."
                : `${dinilai} dari ${total} karya sudah dinilai.`}
            </p>
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-green-700">{progress}%</p>
        </div>

        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-green-600" style={{ width: `${progress}%` }} />
        </div>

        {total > dinilai && (
          <Link
            to="/judge/submission"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Nilai {total - dinilai} karya tersisa
          </Link>
        )}
      </section>
    </div>
  );
}
