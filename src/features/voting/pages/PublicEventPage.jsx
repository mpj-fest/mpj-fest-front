import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Crown,
  Sparkles,
  Trophy,
  Vote,
  Video,
  Users,
  Flame,
  CalendarX2,
  VideoOff,
  BarChart3,
  Lock,
} from "lucide-react";

import usePublicEvents from "@/hooks/usePublicEvents";
import useEventLeaderboard from "@/hooks/useEventLeaderboard";
import EmptyState from "@/components/shared/EmptyState";
import { formatTanggal } from "@/lib/format";
import LoadingState from "@/components/shared/LoadingState";

const MEDAL_STYLE = [
  {
    name: "Juara 1",
    text: "text-amber-500",
    bg: "from-amber-100 via-yellow-50 to-amber-100",
    ring: "ring-amber-300",
    shadow: "shadow-[0_10px_40px_rgba(245,158,11,0.25)]",
    badge: "bg-amber-400 text-white",
  },
  {
    name: "Juara 2",
    text: "text-slate-500",
    bg: "from-slate-100 via-white to-slate-100",
    ring: "ring-slate-300",
    shadow: "shadow-[0_10px_40px_rgba(100,116,139,0.18)]",
    badge: "bg-slate-400 text-white",
  },
  {
    name: "Juara 3",
    text: "text-orange-700",
    bg: "from-orange-100 via-amber-50 to-orange-100",
    ring: "ring-orange-300",
    shadow: "shadow-[0_10px_40px_rgba(249,115,22,0.20)]",
    badge: "bg-orange-400 text-white",
  },
];

export default function PublicEventPage() {
  const navigate = useNavigate();
  const festivalId = "all";

  const { events, loading } = usePublicEvents(festivalId);

  const safeEvents = Array.isArray(events) ? events : [];

  const activeEvents = useMemo(
    () => (safeEvents || []).filter((e) => e.voting_status === "open"),
    [safeEvents],
  );

  const [activeIndex, setActiveIndex] = useState(0);

  const selectedEvent = activeEvents[activeIndex];

  // Peringkat hanya boleh tampil bila panitia menyalakan "Tampilkan Hasil".
  // Dulu papan peringkat selalu terbuka (dan tetap terbuka walau suara direset).
  const tampilHasil = Boolean(selectedEvent?.voting?.tampil_hasil);

  const { data: leaderboard } = useEventLeaderboard(
    tampilHasil ? selectedEvent?.id : null,
  );

  const podium = (leaderboard || []).slice(0, 3);

  const totalVotes = (leaderboard || []).reduce(
    (acc, item) => acc + Number(item.votes_count || 0),
    0,
  );

  if (loading) {
    return <LoadingState label="Memuat data…" />;
  }

  if (!safeEvents.length) {
    return (
      <EmptyState
        icon={CalendarX2}
        title="Belum Ada Event Voting"
        description="Belum ada event yang tersedia untuk voting saat ini. Pantau terus — event baru akan segera hadir!"
        backTo="/"
        backLabel="Kembali ke Beranda"
      />
    );
  }

  if (!activeEvents.length) {
    return (
      <EmptyState
        icon={VideoOff}
        title="Voting Belum Dibuka"
        description="Event sudah tersedia, tapi jendela voting-nya belum aktif. Silakan kembali lagi saat voting dibuka!"
        backTo="/"
        backLabel="Kembali ke Beranda"
      />
    );
  }

  const openCount = activeEvents.length;

  return (
    <section className="relative min-h-screen overflow-hidden px-4 py-10 sm:px-6 sm:py-14">
      {/* dekorasi latar */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-green-50 via-white to-yellow-50">
        <div className="absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-green-200/40 blur-3xl" />
        <div className="absolute bottom-0 -right-20 h-96 w-96 rounded-full bg-yellow-200/40 blur-3xl" />
        <div className="absolute left-10 top-1/2 h-64 w-64 rounded-full bg-emerald-100/50 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl space-y-8">
        {/* ─── HERO PANEL GRADIEN ─── */}
        <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#2a7d4b] via-[#256a4a] to-[#143927] px-6 py-12 text-center text-white shadow-2xl shadow-green-600/25 md:px-14 md:py-16">
          {/* ornamen */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border-[28px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -left-14 h-64 w-64 rounded-full bg-yellow-300/20 blur-2xl" />
          <div className="pointer-events-none absolute right-1/4 top-8 h-20 w-20 rounded-3xl bg-white/10 backdrop-blur-sm" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold text-white ring-1 ring-white/25">
              <Flame size={15} className="text-yellow-300" />
              Live Voting Platform
            </span>

            <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-black leading-tight text-white md:text-5xl">
              Daftar Event Voting
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-white">
              Pilih event aktif dan berikan suara untuk karya favoritmu.
            </p>

            {/* mini stats */}
            <div className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20">
                <Video size={15} className="text-yellow-300" />
                {openCount} Event Aktif
              </span>

              <span className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20">
                <BarChart3 size={15} className="text-yellow-300" />
                {leaderboard ? leaderboard.length : 0} Karya
              </span>

              <span className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20">
                <Users size={15} className="text-yellow-300" />
                {totalVotes} Suara
              </span>
            </div>

            <div className="mt-8">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25"
              >
                <ArrowLeft size={16} />
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>

        {/* ─── PEMILIH EVENT ─── */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setActiveIndex((p) => Math.max(0, p - 1))}
            disabled={activeIndex === 0}
            aria-label="Event sebelumnya"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-green-300 hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="min-w-0 rounded-2xl border border-green-200 bg-white px-5 py-2.5 text-center shadow-sm sm:px-8">
            <p className="truncate text-sm font-black text-slate-900 sm:text-base">
              {selectedEvent?.nama}
            </p>
            <p className="text-[11px] font-medium text-green-600">
              {activeIndex + 1} dari {openCount} event
            </p>
          </div>

          <button
            onClick={() =>
              setActiveIndex((p) => Math.min(activeEvents.length - 1, p + 1))
            }
            disabled={activeIndex === activeEvents.length - 1}
            aria-label="Event berikutnya"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-green-300 hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* ─── PODIUM JUARA (hanya setelah hasil dibuka panitia) ─── */}
        {tampilHasil ? (
        <div className="rounded-[32px] border border-white/70 bg-white/80 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.07)] backdrop-blur-xl md:p-10">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-bold text-amber-700 ring-1 ring-amber-200">
              <Trophy size={15} />
              Papan Peringkat {selectedEvent?.nama}
            </span>
            <h2 className="mt-4 text-2xl font-black text-slate-900 md:text-3xl">
              Top {Math.min(3, podium.length)} Karya Terpopuler
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Suara terbanyak sementara untuk event ini.
            </p>
          </div>

          {podium.length === 0 ? (
            <div className="mx-auto mt-8 max-w-md rounded-3xl border border-dashed border-slate-200 bg-white/60 p-8 text-center">
              <Sparkles size={28} className="mx-auto text-emerald-400" />
              <p className="mt-3 text-sm font-semibold text-slate-600">
                Belum ada suara — jadilah yang pertama!
              </p>
            </div>
          ) : (
            <div className="mt-8 grid items-end gap-5 md:grid-cols-3">
              {/* urutan podium: juara2 (kiri), juara1 (tengah), juara3 (kanan) */}
              {[1, 0, 2].map((pos) => {
                const item = podium[pos];
                if (!item) return <div key={`empty-${pos}`} />;
                const medal = MEDAL_STYLE[pos] || MEDAL_STYLE[2];
                const isChamp = pos === 0;
                const nama =
                  item.registration?.institution?.nama ||
                  item.registration?.user?.nama ||
                  "Peserta";
                const pesantren =
                  // Lomba: karya atas nama lembaga → tampilkan anggota perwakilan sebagai keterangan
                  item.registration?.institution?.nama
                    ? item.registration?.user?.nama
                      ? `Anggota: ${item.registration.user.nama}`
                      : "Lembaga"
                    : item.registration?.user?.pesantren || "Pesantren";
                const votes = Number(item.votes_count || 0);

                return (
                  <div
                    key={item.id}
                    className={`relative rounded-[28px] bg-gradient-to-br p-[2px] ${
                      isChamp ? "from-[#c88f1e] via-[#e4b93a] to-[#c88f1e]" : "from-slate-200 to-slate-200"
                    } ${medal.shadow} ${isChamp ? "md:-mt-4" : ""}`}
                  >
                    <div className={`flex flex-col items-center rounded-[26px] bg-gradient-to-b ${medal.bg} px-6 py-7 text-center`}>
                      {isChamp && (
                        <div className="absolute -top-5 left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#e4b93a] to-[#c88f1e] text-white shadow-lg shadow-amber-400/40">
                          <Crown size={20} />
                        </div>
                      )}

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black ${medal.badge}`}
                      >
                        <Trophy size={12} />
                        {medal.name}
                      </span>

                      <div
                        className={`mt-5 flex h-20 w-20 items-center justify-center rounded-full bg-white text-3xl font-black shadow-inner ring-4 ${medal.ring} ${
                          isChamp ? "text-amber-600" : "text-slate-600"
                        }`}
                      >
                        {nama.charAt(0).toUpperCase()}
                      </div>

                      <h3 className="mt-4 max-w-full truncate text-lg font-black text-slate-900">
                        {nama}
                      </h3>

                      <p className="mt-0.5 max-w-full truncate text-xs font-medium text-slate-500">
                        {pesantren}
                      </p>

                      <div
                        className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-black ${
                          isChamp
                            ? "bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-md shadow-green-500/30"
                            : "bg-white text-slate-700 ring-1 ring-slate-200"
                        }`}
                      >
                        <Vote size={14} />
                        {votes} suara
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        ) : (
          <div className="rounded-[32px] border border-slate-200 bg-white/80 p-8 text-center shadow-[0_16px_50px_rgba(15,23,42,0.07)] backdrop-blur-xl">
            <Lock size={28} className="mx-auto text-slate-400" />
            <h2 className="mt-3 text-xl font-black text-slate-900">
              Peringkat Belum Dibuka
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              Jumlah suara dan urutan karya disembunyikan sampai panitia
              membuka hasil voting. Kamu tetap bisa memberi suara.
            </p>
          </div>
        )}

        {/* ─── DAFTAR EVENT ─── */}
        <div>
          <div className="flex items-end justify-between px-1">
            <div>
              <h2 className="text-2xl font-black text-slate-900">
                Event Voting Aktif
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {openCount} event sedang menerima suara.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {activeEvents.map((e) => {
              const isSelected = selectedEvent?.id === e.id;

              return (
                <div
                  key={e.id}
                  className={`group flex items-center gap-4 rounded-[24px] border bg-white/85 p-5 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_50px_rgba(15,23,42,0.10)] ${
                    isSelected
                      ? "border-green-400 ring-2 ring-green-100"
                      : "border-slate-200/70"
                  }`}
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-green-100 to-emerald-50 ring-1 ring-green-100">
                    <Video size={24} className="text-green-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-black text-slate-900 group-hover:text-green-700">
                        {e.nama}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-black text-green-700">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
                        LIVE
                      </span>
                    </div>

                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {e.kategori || "Event"} •{" "}
                      {formatTanggal(e.waktu_mulai)}
                    </p>
                  </div>

                  <button
                    onClick={() => navigate(`/v/${e.slug}`)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition ${
                      isSelected
                        ? "bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-lg shadow-green-500/25 hover:scale-105"
                        : "border border-slate-200 bg-white text-slate-700 hover:border-green-300 hover:text-green-700"
                    }`}
                  >
                    <Vote size={16} />
                    Vote
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
