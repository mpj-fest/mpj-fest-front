import { useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
  Trophy,
  Vote,
  ImageOff,
  Loader2,
  Users,
  Eye,
  ExternalLink,
  Search,
} from "lucide-react";

import usePublicVoting from "@/hooks/usePublicVoting";
import useSubmitVote from "@/hooks/useSubmitVote";
import useVotingAuth from "@/hooks/useVotingAuth";
import EmptyState from "@/components/shared/EmptyState";
import LoadingState from "@/components/shared/LoadingState";
import HeroWave from "@/components/common/HeroWave";
import BuyVoteModal from "../components/BuyVoteModal";
import KaryaDetailModal from "../components/KaryaDetailModal";
import PaidVoteThanks from "../components/PaidVoteThanks";
import { voteAction } from "../voteAction";
import { readPendingPurchase } from "../pendingPurchase";
import { formatVotingPeriod } from "../formatVotingPeriod";

const RANK_BADGE = [
  "bg-secondary text-green-900 ring-1 ring-secondary/40",
  "bg-slate-200 text-slate-700 ring-1 ring-slate-300",
  "bg-orange-100 text-orange-800 ring-1 ring-orange-200",
  "bg-green-100 text-green-800 ring-1 ring-green-900/10",
];

function tautanKarya(value) {
  const link = typeof value === "string" ? value.trim() : "";
  if (!/^https?:\/\//i.test(link)) return null;
  try {
    return new URL(link).href;
  } catch {
    return null;
  }
}

function cocokKarya(item, kataKunci) {
  const registration = item.registration;
  return [
    item.judul_karya,
    registration?.peserta_nama,
    registration?.user?.nama,
    registration?.institution?.nama,
    registration?.user?.pesantren,
  ].some((value) => typeof value === "string" && value.toLowerCase().includes(kataKunci));
}

function GoogleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.57 5.57 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.19 7.19 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29a11.97 11.97 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

export default function PublicVotingPage() {
  const { slug } = useParams();

  const { data, loading, error, refetch } = usePublicVoting(slug);

  const { vote, loading: voteLoading } = useSubmitVote(slug);

  const { login, logout, loading: loginLoading, isLoggedIn } = useVotingAuth();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const searchInput = useRef(null);
  const [votedId, setVotedId] = useState(null);
  const [buyOpen, setBuyOpen] = useState(false);
  const [buyPrice, setBuyPrice] = useState(0);
  const [buyTarget, setBuyTarget] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [thanks, setThanks] = useState(false);

  const ITEMS_PER_PAGE = 8;

  const ubahPencarian = (value) => {
    setSearch(value);
    setPage(1);
  };

  const apiUrl = import.meta.env.VITE_API_URL || "";
  const baseUrl = apiUrl.replace("/api/", "");

  const handleLogin = async () => {
    try {
      await login();

      toast.success("Login berhasil");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal login");
    }
  };

  const handleLogout = () => {
    logout();

    setVotedId(null);
    setPage(1);

    toast.success("Logout berhasil");
  };

  /**
   * Buka top-up vote untuk satu karya. Kredit yang dibeli otomatis dipakai
   * ke karya tersebut setelah pembayaran QRIS lunas.
   */
  const bukaTopUp = (submissionId, harga) => {
    setBuyTarget(submissionId);
    setBuyPrice(Number(harga || data?.harga_vote || 0));
    setBuyOpen(true);
  };

  const handleVote = async (submissionId) => {
    if (!isOpen || !isLoggedIn || (Number(sisaKuota) <= 0 && Number(harga_vote) <= 0)) return;
    if (Number(sisaKuota) <= 0 && Number(harga_vote) > 0) {
      bukaTopUp(submissionId);
      return;
    }

    try {
      const result = await vote(submissionId);
      setVotedId(submissionId);
      if (result?.data?.berbayar) {
        setDetailId(null);
        setThanks(true);
        return;
      }

      toast.success("Vote berhasil diberikan");

      refetch();
    } catch (err) {
      const kode = err?.response?.data?.code;

      // Kuota habis atau karya ini sudah kena jatah gratis → top-up.
      if (kode === "VOTE_LIMIT_PAID" || kode === "SUDAH_VOTE_GRATIS") {
        bukaTopUp(submissionId, err.response.data.harga_vote);
        return;
      }

      toast.error(err?.response?.data?.message || "Gagal memberikan vote");
    }
  };

  const event = data || {};

  const {
    event_name,
    submissions = [],
    voting_status,
    voting_waktu_buka,
    voting_waktu_tutup,
    harga_vote = 0,
    me = null,
    tampil_hasil: tampilHasil = false,
  } = event;

  // Daftar id karya yang sudah divote — dikirim server supaya status kartu
  // tidak kembali ke "belum vote" setelah halaman dimuat ulang.
  const dariServer = me?.voted_submission_ids || [];

  const votedIds = new Set(
    votedId ? [...dariServer, votedId] : dariServer,
  );

  const sortedSubmissions = useMemo(() => {
    const list = [...submissions];

    // Saat hasil belum dibuka, urutan suara TIDAK boleh jadi patokan.
    if (!tampilHasil) return list.sort((a, b) => a.id - b.id);

    return list.sort(
      (a, b) => Number(b.votes_count || 0) - Number(a.votes_count || 0),
    );
  }, [submissions, tampilHasil]);

  const detailKarya = sortedSubmissions.find((item) => item.id === detailId);

  if (loading) {
    return <LoadingState bentuk="kartu" label="Memuat karya…" />;
  }

  if (error) {
    return (
      <EmptyState
        icon={Lock}
        title="Terjadi Kesalahan"
        description={error}
        backTo="/v"
        backLabel="Kembali ke Daftar Event"
      />
    );
  }

  const isOpen = voting_status === "open";

  const totalVotes = sortedSubmissions.reduce(
    (acc, item) => acc + Number(item.votes_count || 0),
    0,
  );

  const kataKunci = search.trim().toLowerCase();
  const filteredSubmissions = sortedSubmissions
    .map((item, index) => ({ item, rank: index + 1 }))
    .filter(({ item }) => !kataKunci || cocokKarya(item, kataKunci));
  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubmissions.length / ITEMS_PER_PAGE),
  );
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedSubmissions = filteredSubmissions.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const sisaKuota = me?.sisa_kuota ?? me?.free_left ?? 0;
  const voterId = me?.id || me?.user_id || me?.email || me?.user?.id || me?.user?.email;
  const pendingQris = readPendingPurchase(localStorage, slug, voterId);
  const voteState = voteAction({ open: isOpen, loggedIn: isLoggedIn, remaining: sisaKuota, price: harga_vote });

  return (
    <>
      <section className="mpj-hero-ornament mpj-hero-surface relative overflow-hidden pb-14 text-white sm:pb-16 lg:pb-20">
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
          <Link
            to="/v"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/90 hover:text-white hover:underline"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Daftar event voting
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {isOpen ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-secondary" />
                </span>
                Voting sedang berlangsung
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
                <Lock size={13} aria-hidden="true" /> {voting_status === "upcoming" ? "Voting belum dibuka" : "Voting ditutup"}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
              <Sparkles size={13} className="text-fest-gold-light" aria-hidden="true" />
              {sortedSubmissions.length} karya
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
              {tampilHasil ? (
                <>
                  <Trophy size={13} className="text-fest-gold-light" aria-hidden="true" />
                  {totalVotes} suara
                </>
              ) : (
                <>
                  <Eye size={13} className="text-fest-gold-light" aria-hidden="true" />
                  Hasil dibuka saat voting ditutup
                </>
              )}
            </span>
          </div>

          <p className="mt-6 flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[.22em] text-fest-gold-light sm:text-xs">
            <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" /> Voting publik
          </p>

          <h1 className="mt-3 max-w-3xl wrap-anywhere text-[clamp(2rem,5.4vw,4rem)] font-black leading-[1.02] tracking-[-.045em]">
            {event_name}
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Pilih karya favoritmu dan dukung peserta terbaik.
          </p>
          <p className="mt-2 text-sm text-white/85">
            Jadwal voting: {formatVotingPeriod(voting_waktu_buka, voting_waktu_tutup) || "Belum tersedia"}
          </p>

          {isLoggedIn && me && (
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
                <Vote size={13} className="text-fest-gold-light" aria-hidden="true" />
                {sisaKuota > 0
                  ? `Sisa kuota: ${sisaKuota}`
                  : harga_vote > 0
                    ? "Kuota gratis habis • berbayar"
                    : "Kuota voting habis"}
              </span>

              {me.pending_purchases?.length > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
                  <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                  {me.pending_purchases.length} pembelian menunggu verifikasi
                </span>
              )}
            </div>
          )}
        </div>
        <HeroWave className="absolute inset-x-0 bottom-0" />
      </section>

      <section className="bg-fest-canvas">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          {/* ─── STATUS AKUN ─── */}
          <div className="rounded-2xl border border-green-900/12 bg-white p-4 shadow-sm sm:p-5">
            {isLoggedIn ? (
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                    <ShieldCheck size={22} aria-hidden="true" />
                  </div>

                  <div>
                    <p className="font-extrabold text-green-900">Akun terverifikasi</p>
                    <p className="text-sm text-slate-600">
                      Kamu sudah masuk, pilih karya favoritmu.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-green-900/15 px-4 text-sm font-bold text-green-800 transition hover:bg-green-50"
                >
                  <LogOut size={15} aria-hidden="true" /> Keluar
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                    <Users size={21} aria-hidden="true" />
                  </div>

                  <div>
                    <p className="font-extrabold text-green-900">Masuk untuk memberi suara</p>
                    <p className="text-sm text-slate-600">
                      Gunakan akun Google, cepat, tanpa isi formulir.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogin}
                  disabled={loginLoading}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-green-900/15 bg-white px-4 text-sm font-bold text-green-900 transition hover:bg-green-50 disabled:opacity-60 sm:w-auto"
                >
                  {loginLoading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                      Memproses…
                    </>
                  ) : (
                    <>
                      <GoogleIcon size={18} />
                      Masuk dengan Google
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {!isOpen && (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-800">
              <Lock size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              {voting_status === "upcoming" ? "Voting belum dibuka" : "Voting sudah ditutup"}, kamu tetap bisa melihat karya.
            </p>
          )}

          {pendingQris && (
            <button type="button" onClick={() => bukaTopUp(pendingQris.submission_id, harga_vote)} className="mt-4 min-h-11 rounded-xl bg-amber-100 px-4 text-sm font-bold text-amber-900">
              Pembayaran QRIS menunggu konfirmasi: lihat kembali QRIS dan cek status
            </button>
          )}

          {/* ─── DAFTAR KARYA ─── */}
          <div className="mt-8">
            {sortedSubmissions.length === 0 ? (
              <div className="mx-auto max-w-lg rounded-2xl border border-green-900/12 bg-white p-8 text-center shadow-sm sm:p-10">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                  <ImageOff size={30} aria-hidden="true" />
                </div>

                <h3 className="mt-5 text-xl font-extrabold text-green-900">Belum ada karya</h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
                  Peserta belum mengirimkan karya untuk event ini. Kembali lagi nanti, atau
                  jelajahi event voting lainnya.
                </p>

                <Link
                  to="/v"
                  className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-green-800 px-4 text-sm font-bold text-white transition hover:bg-green-700"
                >
                  <ArrowLeft size={16} aria-hidden="true" /> Lihat event lain
                </Link>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-extrabold text-green-900 sm:text-2xl">Karya peserta</h2>
                  <span role="status" className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                    {filteredSubmissions.length} karya
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <label className="relative min-w-0 flex-1 sm:max-w-lg">
                    <span className="sr-only">Cari karya</span>
                    <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      ref={searchInput}
                      type="search"
                      value={search}
                      onChange={(e) => ubahPencarian(e.target.value)}
                      placeholder="Cari judul, peserta, atau lembaga"
                      className="min-h-11 w-full rounded-xl border border-green-900/15 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-green-700"
                    />
                  </label>
                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        ubahPencarian("");
                        searchInput.current?.focus();
                      }}
                      className="min-h-11 shrink-0 rounded-xl px-3 text-sm font-bold text-green-800 hover:bg-green-100"
                    >
                      Hapus pencarian
                    </button>
                  )}
                </div>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  {filteredSubmissions.length === 0 && (
                    <p className="break-words rounded-2xl border border-green-900/12 bg-white p-6 text-center text-sm text-slate-600 md:col-span-2">
                      Tidak ada karya yang cocok dengan “{search.trim()}”.
                    </p>
                  )}
                  {paginatedSubmissions.map(({ item, rank }) => {
                    const coverUrl = item.file_url
                      ? `${baseUrl}${item.file_url}`
                      : null;
                    const linkKarya = tautanKarya(item.link_vote);
                    const isVoted = votedIds.has(item.id);
                    const nama =
                      item.registration?.institution?.nama ||
                      item.registration?.user?.nama ||
                      "Peserta";
                    const pesantren = item.registration?.institution?.nama
                      ? item.registration?.user?.nama
                        ? `Anggota: ${item.registration.user.nama}`
                        : "Lembaga"
                      : item.registration?.user?.pesantren || "";
                    const votes = Number(item.votes_count || 0);
                    const rankClass = RANK_BADGE[rank - 1] || RANK_BADGE[3];

                    return (
                      <div
                        key={item.id}
                        onClick={() => setDetailId(item.id)}
                        className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-green-900/12 bg-white shadow-sm transition-colors duration-200 hover:border-green-600/45"
                      >
                        {/* ranking badge — hanya setelah hasil dibuka */}
                        {tampilHasil && (
                          <div className="absolute left-4 top-4 z-20">
                            <span
                              className={`inline-flex min-w-[70px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black ${rankClass}`}
                            >
                              <Trophy size={12} aria-hidden="true" />#{rank}
                            </span>
                          </div>
                        )}

                        {/* votes bubble — hanya setelah hasil dibuka */}
                        {tampilHasil && (
                          <div className="absolute right-4 top-4 z-20">
                            <div className="flex items-center gap-1.5 rounded-full bg-green-900/85 px-3 py-1.5 text-white shadow">
                              <Vote size={13} className="text-fest-gold-light" aria-hidden="true" />
                              <span className="text-sm font-black">{votes}</span>
                            </div>
                          </div>
                        )}

                        {/* cover — tinggi mengikuti bentuk berkas (potret/landscape)
                            dan gambar tampil utuh, tidak dipotong */}
                        <div className="relative flex min-h-[190px] w-full items-center justify-center overflow-hidden bg-green-900">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={`Karya ${nama}`}
                              loading="lazy"
                              className="max-h-[420px] w-full object-contain"
                            />
                          ) : (
                            <div className="flex h-48 w-full flex-col items-center justify-center gap-2 pb-12 text-green-100/70">
                              <ImageOff size={38} aria-hidden="true" />
                              <span className="text-xs font-medium">Tanpa cover</span>
                            </div>
                          )}

                          <button
                            type="button"
                            aria-label={`Lihat detail ${item.judul_karya || nama}`}
                            className="absolute bottom-3 right-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-green-900 shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            <Eye size={12} aria-hidden="true" /> <span className="hidden sm:inline">Lihat detail</span>
                          </button>
                        </div>

                        {/* info peserta */}
                        <div className="flex flex-1 flex-col p-4 sm:p-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-800 text-base font-black text-white">
                              {nama.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate font-extrabold text-green-900">
                                {item.judul_karya || nama}
                              </h3>
                              <p className="truncate text-xs text-slate-600 sm:text-sm">
                                {nama}
                                {pesantren && pesantren !== "Lembaga"
                                  ? ` • ${pesantren}`
                                  : ""}
                              </p>
                            </div>
                          </div>

                          {linkKarya && (
                            <a
                              href={linkKarya}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="mt-4 inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-green-900/15 px-3 text-sm font-bold text-green-800 transition hover:bg-green-50"
                            >
                              <ExternalLink size={15} aria-hidden="true" /> Lihat karya
                            </a>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleVote(item.id);
                            }}
                            disabled={voteState.disabled || voteLoading}
                            className={`mt-4 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-black transition-colors disabled:cursor-not-allowed ${
                              isVoted
                                ? "bg-green-100 text-green-800 ring-1 ring-green-600/30"
                                : "bg-green-800 text-white hover:bg-green-700 disabled:bg-slate-200 disabled:text-slate-500"
                            }`}
                          >
                            <Vote size={15} aria-hidden="true" />
                            {voteLoading ? "Memproses…" : isVoted && !voteState.disabled ? "Tambah vote" : voteState.label}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => setPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="inline-flex h-11 items-center rounded-lg border border-green-900/15 bg-white px-4 text-sm font-bold text-green-800 transition hover:bg-green-50 disabled:opacity-40"
                    >
                      ← Sebelumnya
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (num) => (
                        <button
                          key={num}
                          onClick={() => setPage(num)}
                          className={`h-11 w-11 rounded-lg text-sm font-black transition ${
                            currentPage === num
                              ? "bg-green-800 text-white"
                              : "border border-green-900/15 bg-white text-green-800 hover:bg-green-50"
                          }`}
                        >
                          {num}
                        </button>
                      ),
                    )}

                    <button
                      onClick={() => setPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="inline-flex h-11 items-center rounded-lg border border-green-900/15 bg-white px-4 text-sm font-bold text-green-800 transition hover:bg-green-50 disabled:opacity-40"
                    >
                      Berikutnya →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* MODAL DETAIL KARYA */}
      <KaryaDetailModal
        karya={detailKarya}
        onClose={() => setDetailId(null)}
        onVote={handleVote}
        sudahDivote={detailKarya ? votedIds.has(detailKarya.id) : false}
        tampilHasil={tampilHasil}
        voteLoading={voteLoading}
        voteDisabled={voteState.disabled}
        voteLabel={voteState.label}
        baseUrl={baseUrl}
      />

      {thanks && <PaidVoteThanks count={1} onDone={() => {
        setThanks(false);
        refetch();
      }} />}

      {/* MODAL BELI VOTE TAMBAHAN */}
      <BuyVoteModal
        open={buyOpen}
        onClose={() => setBuyOpen(false)}
        slug={slug}
        eventName={event_name}
        pricePerVote={buyPrice}
        submissionId={buyTarget}
        voterId={voterId}
        onVoted={() => {
          setBuyOpen(false);
          refetch();
        }}
      />
    </>
  );
}
