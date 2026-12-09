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
import BuyVoteModal from "../components/BuyVoteModal";
import KaryaDetailModal from "../components/KaryaDetailModal";
import PaidVoteThanks from "../components/PaidVoteThanks";

const RANK_BADGE = [
  "bg-gradient-to-r from-[#e4b93a] to-[#c88f1e] text-white shadow-md shadow-amber-400/30",
  "bg-gradient-to-r from-slate-400 to-slate-500 text-white",
  "bg-gradient-to-r from-[#e4b93a] to-[#c88f1e] text-white",
  "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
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
    if (votedIds.has(submissionId) && sisaKuota === 0 && Number(harga_vote) > 0) {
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
    return <LoadingState label="Memuat karya…" />;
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

  return (
    <>
      <section className="relative min-h-screen overflow-hidden px-4 py-10 sm:px-6 sm:py-14">
        {/* dekorasi latar */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-green-50 via-white to-yellow-50">
          <div className="absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-green-200/40 blur-3xl" />
          <div className="absolute bottom-0 -left-20 h-96 w-96 rounded-full bg-yellow-200/40 blur-3xl" />
        </div>

        <div className="mx-auto max-w-6xl">
          {/* ─── HERO PANEL GRADIEN ─── */}
          <div
            className={`relative overflow-hidden rounded-[36px] px-6 py-12 text-center text-white shadow-2xl md:px-14 md:py-14 ${
              isOpen
                ? "bg-gradient-to-br from-[#2a7d4b] via-[#256a4a] to-[#143927] shadow-green-600/25"
                : "bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 shadow-slate-700/25"
            }`}
          >
            {/* ornamen */}
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border-[28px] border-white/10" />
            <div
              className={`pointer-events-none absolute -bottom-24 -left-14 h-64 w-64 rounded-full blur-2xl ${
                isOpen ? "bg-yellow-300/20" : "bg-indigo-400/20"
              }`}
            />

            <div className="relative">
              <div className="flex justify-center">
                {isOpen ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold text-white ring-1 ring-white/25">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-300 opacity-80" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-yellow-300" />
                    </span>
                    Voting Sedang Berlangsung
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-white ring-1 ring-white/20">
                    <Lock size={14} />
                    Voting Ditutup
                  </span>
                )}
              </div>

              <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-black leading-tight text-white sm:text-4xl md:text-5xl">
                {event_name}
              </h1>

              <p className="mx-auto mt-4 max-w-xl text-white">
                Pilih karya favoritmu dan dukung peserta terbaik.
              </p>

              {/* mini stats */}
              <div className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20">
                  <Sparkles size={15} className="text-yellow-300" />
                  {sortedSubmissions.length} Karya
                </span>

                {tampilHasil ? (
                  <span className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20">
                    <Trophy size={15} className="text-yellow-300" />
                    {totalVotes} Suara
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20">
                    <Eye size={15} className="text-yellow-300" />
                    Hasil suara diumumkan saat voting ditutup
                  </span>
                )}

                {isLoggedIn && me && (
                  <>
                    <span
                      className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold text-white ring-1 ${
                        sisaKuota > 0
                          ? "bg-white/15 ring-white/20"
                          : "bg-amber-400/20 ring-amber-200/40 text-amber-100"
                      }`}
                    >
                      <Vote
                        size={15}
                        className={
                          sisaKuota > 0 ? "text-green-300" : "text-amber-200"
                        }
                      />
                      {sisaKuota > 0
                        ? `Sisa Kuota: ${sisaKuota}`
                        : harga_vote > 0
                          ? "Kuota Gratis Habis • Berbayar"
                          : "Kuota Voting Habis"}
                    </span>

                    {me.pending_purchases?.length > 0 && (
                      <span className="inline-flex items-center gap-2 rounded-2xl bg-indigo-400/20 px-4 py-2 text-sm font-bold text-indigo-100 ring-1 ring-indigo-200/40">
                        <Loader2 size={15} className="animate-spin" />
                        Bukti {me.pending_purchases.length} pembelian sedang
                        diverifikasi
                      </span>
                    )}
                  </>
                )}
              </div>

              <div className="mt-8">
                <Link
                  to="/v"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25"
                >
                  <ArrowLeft size={16} />
                  Kembali ke Daftar Event
                </Link>
              </div>
            </div>
          </div>

          {/* ─── BANNER AUTH ─── */}
          <div
            className={`relative mt-6 overflow-hidden rounded-[28px] border p-5 shadow-sm sm:p-6 ${
              isLoggedIn
                ? "border-green-200 bg-gradient-to-r from-green-50 via-emerald-50/60 to-white"
                : "border-slate-200 bg-white/85 backdrop-blur"
            }`}
          >
            {isLoggedIn ? (
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-lg shadow-green-500/30">
                    <ShieldCheck size={24} />
                  </div>

                  <div>
                    <p className="font-black text-slate-900">
                      Akun Terverifikasi
                    </p>
                    <p className="text-sm text-slate-500">
                      Anda sudah login — silakan pilih karya favorit!
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-white px-5 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
                    <Users size={22} />
                  </div>

                  <div>
                    <p className="font-black text-slate-900">
                      Login untuk Memberikan Suara
                    </p>
                    <p className="text-sm text-slate-500">
                      Gunakan akun Google Anda — cepat & tanpa ribet.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogin}
                  disabled={loginLoading}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-green-300 hover:shadow-md disabled:opacity-60 sm:w-auto"
                >
                  {loginLoading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Memproses…
                    </>
                  ) : (
                    <>
                      <GoogleIcon size={18} />
                      Login dengan Google
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {!isOpen && (
            <div className="mx-auto mt-6 flex max-w-2xl items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50/80 px-6 py-4 text-center text-sm font-semibold text-red-600">
              <Lock size={16} className="shrink-0" />
              Voting belum aktif atau sudah ditutup — kamu tetap bisa melihat
              perolehan suara.
            </div>
          )}

          {/* ─── DAFTAR KARYA ─── */}
          <div className="mt-10">
            {sortedSubmissions.length === 0 ? (
              <div className="relative mx-auto max-w-lg overflow-hidden rounded-[32px] border border-white/70 bg-white/85 p-12 text-center shadow-[0_16px_50px_rgba(15,23,42,0.07)] backdrop-blur-xl">
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#e4b93a] via-[#e4b93a] to-[#c88f1e]" />

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-50 ring-1 ring-amber-100">
                  <ImageOff size={34} className="text-amber-500" />
                </div>

                <h3 className="mt-6 text-2xl font-black text-slate-900">
                  Belum Ada Karya
                </h3>

                <p className="mx-auto mt-3 max-w-sm leading-relaxed text-slate-500">
                  Peserta belum mengirimkan karya untuk event ini. Yuk kembali
                  lagi nanti — atau jelajahi event voting lainnya.
                </p>

                <Link
                  to="/v"
                  className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]"
                >
                  <ArrowLeft size={16} />
                  Lihat Event Lain
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center justify-between px-1">
                  <h2 className="text-xl font-black text-slate-900 sm:text-2xl">
                    Karya Peserta
                  </h2>
                  <span role="status" className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                    {filteredSubmissions.length} karya
                  </span>
                </div>

                <div className="mb-6 flex flex-wrap items-center gap-2">
                  <label className="relative min-w-0 flex-1 sm:max-w-lg">
                    <span className="sr-only">Cari karya</span>
                    <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      ref={searchInput}
                      type="search"
                      value={search}
                      onChange={(e) => ubahPencarian(e.target.value)}
                      placeholder="Cari judul, peserta, atau lembaga"
                      className="min-h-11 w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-[#2a7d4b]"
                    />
                  </label>
                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        ubahPencarian("");
                        searchInput.current?.focus();
                      }}
                      className="min-h-11 shrink-0 rounded-2xl px-3 text-sm font-bold text-green-800 hover:bg-green-50"
                    >
                      Hapus pencarian
                    </button>
                  )}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {filteredSubmissions.length === 0 && (
                    <p className="break-words rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 md:col-span-2">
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
                        className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/90 shadow-[0_10px_35px_rgba(15,23,42,0.06)] backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(15,23,42,0.12)]"
                      >
                        {/* ranking badge — hanya setelah hasil dibuka */}
                        {tampilHasil && (
                          <div className="absolute left-5 top-5 z-20">
                            <span
                              className={`inline-flex min-w-[74px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black ${rankClass}`}
                            >
                              <Trophy size={12} />#{rank}
                            </span>
                          </div>
                        )}

                        {/* votes bubble — hanya setelah hasil dibuka */}
                        {tampilHasil && (
                          <div className="absolute right-5 top-5 z-20">
                            <div className="flex items-center gap-1.5 rounded-full bg-slate-900/70 px-3.5 py-1.5 text-white shadow-lg backdrop-blur">
                              <Vote size={13} className="text-green-300" />
                              <span className="text-sm font-black">{votes}</span>
                            </div>
                          </div>
                        )}

                        {/* cover — tinggi mengikuti bentuk berkas (potret/landscape)
                            dan gambar tampil utuh, tidak dipotong */}
                        <div className="relative flex min-h-[190px] w-full items-center justify-center overflow-hidden bg-slate-900/90">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={`Karya ${nama}`}
                              loading="lazy"
                              className="max-h-[420px] w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                            />
                          ) : (
                            <div className="flex h-48 w-full flex-col items-center justify-center gap-2 text-slate-400">
                              <ImageOff size={40} />
                              <span className="text-xs font-medium">
                                Tanpa cover
                              </span>
                            </div>
                          )}

                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-900/50 to-transparent" />

                          <button
                            type="button"
                            aria-label={`Lihat detail ${item.judul_karya || nama}`}
                            className="absolute bottom-3 right-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-slate-700 shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            <Eye size={12} /> Lihat detail
                          </button>
                        </div>

                        {/* info peserta */}
                        <div className="flex flex-1 flex-col p-5 sm:p-6">
                          <div className="flex items-center gap-3.5">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] text-lg font-black text-white shadow-md shadow-green-500/25">
                              {nama.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate font-black text-slate-900">
                                {item.judul_karya || nama}
                              </h3>
                              <p className="truncate text-sm text-slate-500">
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
                              className="mt-4 inline-flex min-h-11 items-center gap-2 self-start rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-green-800 transition hover:border-green-300 hover:bg-green-50"
                            >
                              <ExternalLink size={15} aria-hidden="true" /> Lihat Karya
                            </a>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleVote(item.id);
                            }}
                            disabled={!isLoggedIn || voteLoading || !isOpen}
                            className={`mt-5 w-full rounded-2xl py-3.5 text-sm font-black transition-all duration-300 disabled:cursor-not-allowed ${
                              isVoted
                                ? "bg-green-100 text-green-700 ring-1 ring-green-300"
                                : "bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-lg shadow-green-500/25 hover:scale-[1.01] hover:shadow-xl disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:shadow-none"
                            }`}
                          >
                            {isVoted ? (
                              <>
                                <Vote
                                  size={15}
                                  className="mr-1.5 inline-block"
                                />
                                Tambah Vote
                              </>
                            ) : voteLoading ? (
                              "Memproses…"
                            ) : (
                              <>
                                <Vote
                                  size={15}
                                  className="mr-1.5 inline-block"
                                />
                                {!isLoggedIn
                                  ? "Login untuk Vote"
                                  : "Vote Karya Ini"}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => setPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="flex h-11 items-center gap-1 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600 shadow-sm transition hover:border-green-300 hover:text-green-700 disabled:opacity-40"
                    >
                      ← Prev
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (num) => (
                        <button
                          key={num}
                          onClick={() => setPage(num)}
                          className={`h-11 w-11 rounded-2xl text-sm font-black transition ${
                            currentPage === num
                              ? "bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-lg shadow-green-500/30"
                              : "border border-slate-200 bg-white text-slate-600 hover:border-green-300"
                          }`}
                        >
                          {num}
                        </button>
                      ),
                    )}

                    <button
                      onClick={() => setPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="flex h-11 items-center gap-1 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600 shadow-sm transition hover:border-green-300 hover:text-green-700 disabled:opacity-40"
                    >
                      Next →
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
        isLoggedIn={isLoggedIn}
        isOpen={isOpen}
        sudahDivote={detailKarya ? votedIds.has(detailKarya.id) : false}
        tampilHasil={tampilHasil}
        voteLoading={voteLoading}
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
        onVoted={() => {
          setBuyOpen(false);
          refetch();
        }}
      />
    </>
  );
}
