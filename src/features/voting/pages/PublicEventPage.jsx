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
  Lock,
  CalendarX2,
  BarChart3,
} from "lucide-react";

import usePublicEvents from "@/hooks/usePublicEvents";
import useEventLeaderboard from "@/hooks/useEventLeaderboard";
import EmptyState from "@/components/shared/EmptyState";
import { formatVotingPeriod } from "../formatVotingPeriod";
import { visibleContests, contestAction } from "../contestState";
import LoadingState from "@/components/shared/LoadingState";
import HeroWave from "@/components/common/HeroWave";

const MEDAL_STYLE = [
  { name: "Juara 1", badge: "bg-secondary text-green-900", ring: "ring-secondary/50", avatar: "text-green-800" },
  { name: "Juara 2", badge: "bg-slate-200 text-slate-700", ring: "ring-slate-300", avatar: "text-slate-700" },
  { name: "Juara 3", badge: "bg-orange-100 text-orange-800", ring: "ring-orange-200", avatar: "text-orange-700" },
];

export default function PublicEventPage() {
  const navigate = useNavigate();
  const festivalId = "all";

  const { events, loading, error, cooldownSeconds, refetch } = usePublicEvents(festivalId);

  const safeEvents = useMemo(
    () => (Array.isArray(events) ? events : []),
    [events],
  );

  const activeEvents = useMemo(
    () => visibleContests(safeEvents),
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
    return <LoadingState bentuk="kartu" label="Memuat data…" />;
  }

  if (error && !activeEvents.length) {
    const rateLimited = error.status === 429;
    const retryLabel = cooldownSeconds > 0
      ? `Coba lagi dalam ${cooldownSeconds} detik`
      : "Coba muat ulang";

    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center px-4 py-12">
        <section role="alert" aria-live="polite" className="w-full rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center shadow-sm sm:p-8">
          <h1 className="text-xl font-extrabold text-amber-950 sm:text-2xl">
            {rateLimited ? "Terlalu banyak permintaan" : "Lomba voting belum dapat dimuat"}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-amber-900 sm:text-base">
            {rateLimited
              ? cooldownSeconds > 0
                ? `Server sedang membatasi permintaan. Silakan coba lagi setelah ${cooldownSeconds} detik.`
                : "Server sudah membuka kembali permintaan. Silakan muat ulang daftar lomba."
              : "Daftar lomba gagal dimuat. Periksa koneksi internet lalu coba lagi."}
          </p>
          <button
            type="button"
            onClick={refetch}
            disabled={loading || cooldownSeconds > 0}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-green-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cooldownSeconds > 0 ? retryLabel : "Coba muat ulang"}
          </button>
        </section>
      </main>
    );
  }

  if (!activeEvents.length) {
    return (
      <EmptyState
        icon={CalendarX2}
        title="Belum Ada Event Voting"
        description="Belum ada lomba voting yang dipublikasikan. Pantau terus, lomba baru akan segera hadir!"
        backTo="/"
        backLabel="Kembali ke Beranda"
      />
    );
  }

  const openCount = activeEvents.filter((e) => e.voting_status === "open").length;

  return (
    <>
      <section className="mpj-hero-ornament mpj-hero-surface relative overflow-hidden pb-14 text-white sm:pb-16 lg:pb-20">
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/90 hover:text-white hover:underline"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Beranda
          </Link>

          <p className="mt-4 flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[.22em] text-fest-gold-light sm:text-xs">
            <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" /> Voting publik
          </p>

          <h1 className="mt-3 max-w-2xl text-[clamp(2rem,5.4vw,4rem)] font-black leading-[1.02] tracking-[-.045em]">
            Daftar event voting
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Jelajahi lomba yang akan datang, sedang berlangsung, dan sudah selesai.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
              <Video size={13} className="text-fest-gold-light" aria-hidden="true" />
              {openCount} event aktif
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
              <BarChart3 size={13} className="text-fest-gold-light" aria-hidden="true" />
              {leaderboard ? leaderboard.length : 0} karya
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
              <Users size={13} className="text-fest-gold-light" aria-hidden="true" />
              {totalVotes} suara
            </span>
          </div>
        </div>
        <HeroWave className="absolute inset-x-0 bottom-0" />
      </section>

      <section className="bg-fest-canvas">
        <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
          {/* ─── PEMILIH EVENT ─── */}
          <div className="flex items-center justify-center gap-2 sm:gap-3">
            <button
              onClick={() => setActiveIndex((p) => Math.max(0, p - 1))}
              disabled={activeIndex === 0}
              aria-label="Event sebelumnya"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-green-900/15 bg-white text-green-800 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1 rounded-lg border border-green-900/12 bg-white px-4 py-2 text-center shadow-sm sm:flex-none sm:px-8">
              <p className="truncate text-sm font-extrabold text-green-900 sm:text-base">
                {selectedEvent?.nama}
              </p>
              <p className="text-[11px] font-medium text-green-700">
                {activeIndex + 1} dari {activeEvents.length} lomba
              </p>
            </div>

            <button
              onClick={() =>
                setActiveIndex((p) => Math.min(activeEvents.length - 1, p + 1))
              }
              disabled={activeIndex === activeEvents.length - 1}
              aria-label="Event berikutnya"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-green-900/15 bg-white text-green-800 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>

          {/* ─── PODIUM JUARA (hanya setelah hasil dibuka panitia) ─── */}
          {tampilHasil ? (
            <div className="rounded-2xl border border-green-900/12 bg-white p-5 shadow-sm sm:p-8">
              <div className="text-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-secondary-soft px-3 py-1 text-xs font-bold text-green-900 ring-1 ring-secondary/40">
                  <Trophy size={14} aria-hidden="true" />
                  Papan peringkat {selectedEvent?.nama}
                </span>
                <h2 className="mt-4 text-xl font-extrabold text-green-900 sm:text-2xl">
                  Top {Math.min(3, podium.length)} karya terpopuler
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Suara terbanyak sementara untuk event ini.
                </p>
              </div>

              {podium.length === 0 ? (
                <div className="mx-auto mt-8 max-w-md rounded-xl border border-dashed border-green-900/15 bg-fest-canvas p-8 text-center">
                  <Sparkles size={26} className="mx-auto text-green-600" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-slate-600">
                    Belum ada suara, jadilah yang pertama!
                  </p>
                </div>
              ) : (
                <div className="mt-8 grid items-end gap-4 md:grid-cols-3">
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
                        className={`relative flex flex-col items-center rounded-xl border bg-white px-5 py-6 text-center ${
                          isChamp
                            ? "border-secondary/60 shadow-[0_10px_35px_rgba(228,185,58,0.25)] md:-mt-4"
                            : "border-green-900/12 shadow-sm"
                        }`}
                      >
                        {isChamp && (
                          <div className="absolute -top-5 left-1/2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-secondary text-green-900 shadow">
                            <Crown size={19} aria-hidden="true" />
                          </div>
                        )}

                        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black ${medal.badge}`}>
                          <Trophy size={12} aria-hidden="true" />
                          {medal.name}
                        </span>

                        <div className={`mt-4 flex h-16 w-16 items-center justify-center rounded-full bg-fest-canvas text-2xl font-black ring-2 ${medal.ring} ${medal.avatar}`}>
                          {nama.charAt(0).toUpperCase()}
                        </div>

                        <h3 className="mt-3 max-w-full truncate text-base font-extrabold text-green-900">
                          {nama}
                        </h3>

                        <p className="mt-0.5 max-w-full truncate text-xs font-medium text-slate-600">
                          {pesantren}
                        </p>

                        <div className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-black ${isChamp ? "bg-green-800 text-white" : "bg-green-100 text-green-800"}`}>
                          <Vote size={13} aria-hidden="true" />
                          {votes} suara
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-green-900/12 bg-white p-6 text-center shadow-sm sm:p-8">
              <Lock size={26} className="mx-auto text-green-700" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-extrabold text-green-900 sm:text-xl">
                Peringkat belum dibuka
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
                Jumlah suara dan urutan karya disembunyikan sampai panitia membuka hasil
                voting. Vote hanya tersedia selama jendela voting berlangsung.
              </p>
            </div>
          )}

          {/* ─── DAFTAR EVENT ─── */}
          <div>
            <h2 className="text-xl font-extrabold text-green-900 sm:text-2xl">Lomba voting</h2>
            <p className="mt-1 text-sm text-slate-600">{activeEvents.length} lomba dipublikasikan · {openCount} sedang menerima suara.</p>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {activeEvents.map((e) => {
                const isSelected = selectedEvent?.id === e.id;

                return (
                  <div
                    key={e.id}
                    className={`flex min-w-0 flex-col items-stretch gap-3 rounded-2xl border bg-white p-4 transition-colors sm:flex-row sm:items-center sm:gap-4 ${
                      isSelected
                        ? "border-green-600/50 ring-1 ring-green-600/20"
                        : "border-green-900/12 hover:border-green-600/45"
                    }`}
                  >
                    <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 sm:flex">
                      <Video size={22} aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <h3 className="min-w-0 flex-1 truncate font-extrabold text-green-900">{e.nama}</h3>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-black text-green-800">
                          {e.voting_status === "open" ? "LIVE" : e.voting_status === "upcoming" ? "Akan datang" : "Selesai"}
                        </span>
                      </div>

                      <p className="mt-0.5 break-words text-xs text-slate-600">
                        Voting: {formatVotingPeriod(e.voting_waktu_buka, e.voting_waktu_tutup) || "jadwal belum tersedia"}
                      </p>
                    </div>

                    <button
                      onClick={() => navigate(`/v/${e.slug}`)}
                      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
                        isSelected
                          ? "bg-green-800 text-white hover:bg-green-700"
                          : "border border-green-900/15 text-green-800 hover:bg-green-50"
                      }`}
                    >
                      {e.voting_status === "open" && <Vote size={16} aria-hidden="true" />} {contestAction(e)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
