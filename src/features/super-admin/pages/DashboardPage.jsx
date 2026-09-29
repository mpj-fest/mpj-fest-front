import StatCard from "@/components/dashboard/StatCard";
import { Helmet } from "react-helmet-async";
import { Calendar, Users, Vote, CalendarDays, Sparkles } from "lucide-react";
import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { useRecentActivities } from "../hooks/useRecentActivities";
import { useDashboardStats } from "../hooks/useDashboardStats";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import LoadingState from "@/components/shared/LoadingState";
dayjs.extend(relativeTime);

export default function DashboardPage() {
  const { data } = useActiveFestival();
  const festival = data?.data;

  const { data: statsData } = useDashboardStats();
  const s = statsData?.data || {};

  const stats = [
    {
      title: "Festival",
      value: s.total_festival ?? 0,
      icon: CalendarDays,
      tone: "emerald",
      description: festival ? festival.nama : "Data belum tersedia",
    },
    {
      title: "Event",
      value: s.total_event ?? 0,
      icon: Calendar,
      tone: "sky",
      description: "Total event aktif",
    },
    {
      title: "Peserta",
      value: s.total_peserta ?? 0,
      icon: Users,
      tone: "amber",
      description: "Peserta terdaftar",
      trend: s.tren?.registrasi,
    },
    {
      title: "Voting",
      value: s.total_vote ?? 0,
      icon: Vote,
      tone: "rose",
      description: "Total suara masuk",
    },
  ];

  // Grafik kartu ringkasan memakai data ASLI: `s.tren` = seri 7 hari dari API.
  const lunas = Number(s.total_pembayaran_settlement ?? 0);
  const totalPeserta = Number(s.total_peserta ?? 0);
  const persenLunas = totalPeserta
    ? Math.round((lunas / totalPeserta) * 100)
    : 0;

  const summary = [
    {
      label: "Registrasi Hari Ini",
      value: s.registrasi_hari_ini ?? 0,
      tone: "sky",
      trend: s.tren?.registrasi,
    },
    {
      label: "Pembayaran Hari Ini",
      value: s.pembayaran_hari_ini ?? 0,
      tone: "emerald",
      trend: s.tren?.pembayaran,
    },
    {
      label: "Karya Hari Ini",
      value: s.submission_hari_ini ?? 0,
      tone: "violet",
      trend: s.tren?.submission,
    },
    {
      label: "Pembayaran Lunas",
      value: lunas,
      tone: "amber",
      progress: persenLunas,
      progressLabel: `${lunas}/${totalPeserta}`,
    },
  ];

  const { data: activityData, isLoading } = useRecentActivities();
  const recentActivities = (activityData?.data || []).slice(0, 5);

  return (
    <>
      <Helmet>
        <title>Super Admin Dashboard | MPJ Fest</title>
      </Helmet>

      <div className="space-y-8">
        {/* Header */}
        <div
          className="relative overflow-hidden rounded-[32px] border p-8 md:p-10"
          style={{
            background: "linear-gradient(135deg,#ffffff,#eef7f0)",
            borderColor: "rgba(37,106,74,.08)",
          }}
        >
          <div
            className="absolute right-0 top-0 h-48 w-48 rounded-full blur-3xl"
            style={{ background: "rgba(42,125,75,.15)" }}
          />

          <div
            className="absolute bottom-0 left-0 h-40 w-40 rounded-full blur-3xl"
            style={{ background: "rgba(228,185,58,.12)" }}
          />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Sparkles size={15} />
              {festival?.nama}
            </span>

            <h1
              className="mt-4 text-5xl font-black"
              style={{ color: "#256a4a" }}
            >
              Dashboard
            </h1>

            <p className="mt-3 max-w-2xl text-slate-600">
              Ringkasan statistik festival, peserta, voting, dan aktivitas
              sistem secara real-time.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((item, i) => (
            <StatCard
              key={i}
              title={item.title}
              value={item.value}
              icon={item.icon}
              tone={item.tone}
              description={item.description}
              trend={item.trend}
            />
          ))}
        </div>

        {/* Bottom */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Activity */}
          <div className="card p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Aktivitas Terbaru</h2>
            </div>

            {isLoading ? (
              <LoadingState compact label="Memuat aktivitas…" />
            ) : recentActivities.length === 0 ? (
              <div className="flex min-h-[240px] flex-col items-center justify-center text-center">
                <p className="font-medium text-slate-700">
                  Belum ada aktivitas
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Aktivitas terbaru akan muncul di sini.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {recentActivities.map((activity) => {
                  const isSystem = !activity.user;

                  return (
                    <div
                      key={activity.id}
                      className="group flex gap-4 rounded-xl p-3 transition hover:bg-emerald-50/40"
                    >
                      {/* dot */}
                      <div className="mt-2 flex h-3 w-3 items-center justify-center">
                        <div
                          className="h-2.5 w-2.5 rounded-full group-hover:scale-125 transition"
                          style={{ backgroundColor: "#256a4a" }}
                        />
                      </div>

                      <div className="flex-1">
                        {/* user + badge */}
                        <div className="flex items-center gap-2">
                          <p className="font-bold" style={{ color: "#256a4a" }}>
                            {activity.user ?? "System"}
                          </p>

                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                              isSystem
                                ? "bg-slate-100 text-slate-600"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {isSystem ? "system" : "user"}
                          </span>
                        </div>

                        {/* description */}
                        <p className="text-sm text-slate-600 leading-snug">
                          {activity.description}
                        </p>

                        {/* time */}
                        <p className="mt-1 text-xs text-slate-400">
                          {dayjs(activity.created_at).fromNow()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold">Ringkasan Hari Ini</h2>

            {summary.length === 0 ? (
              <div className="flex min-h-[240px] flex-col items-center justify-center text-center">
                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-full"
                  style={{ backgroundColor: "rgba(37,106,74,.08)" }}
                >
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: "#256a4a" }}
                  />
                </div>

                <p className="font-medium text-slate-700">Belum tersedia</p>
                <p className="mt-1 text-sm text-slate-500">
                  Ringkasan statistik harian akan ditampilkan di sini.
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-3">
                {summary.map((item, index) => (
                  <SummaryItem key={index} {...item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function SummaryItem({ label, value, tone, trend, progress, progressLabel }) {
  return (
    <StatCard
      variant="compact"
      title={label}
      value={value}
      tone={tone}
      trend={trend}
      progress={progress}
      progressLabel={progressLabel}
    />
  );
}
