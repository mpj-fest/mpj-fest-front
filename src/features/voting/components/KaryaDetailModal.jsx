import {
  ExternalLink,
  Eye,
  ImageOff,
  Lock,
  Trophy,
  Vote,
  X,
} from "lucide-react";

/**
 * Detail karya di halaman voting publik.
 * Alur voter: etalase karya → lihat detail → submit vote.
 * Tombol vote tetap tersedia di modal supaya voter bisa menilai setelah
 * membaca sinopsis, bukan hanya dari thumbnail.
 */
export default function KaryaDetailModal({
  karya,
  onClose,
  onVote,
  isLoggedIn,
  isOpen,
  sudahDivote,
  tampilHasil,
  voteLoading,
  baseUrl,
}) {
  if (!karya) return null;

  const nama =
    karya.registration?.institution?.nama ||
    karya.registration?.user?.nama ||
    "Peserta";

  const anggota =
    karya.registration?.institution?.nama && karya.registration?.user?.nama
      ? `Anggota: ${karya.registration.user.nama}`
      : karya.registration?.user?.pesantren || "";

  const coverUrl = karya.file_url ? `${baseUrl}${karya.file_url}` : null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-900/70 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Detail karya ${karya.judul_karya || ""}`}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-green-900/10 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-[11px] font-black text-green-800 ring-1 ring-green-900/10">
              <Eye size={12} /> Detail Karya
            </span>
            <h2 className="mt-2 truncate text-lg font-extrabold text-green-900 sm:text-xl">
              {karya.judul_karya || "Tanpa Judul"}
            </h2>
            <p className="truncate text-xs text-slate-500">
              {nama}
              {anggota ? ` • ${anggota}` : ""}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Tutup detail karya"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-800 transition hover:bg-green-200"
          >
            <X size={16} />
          </button>
        </div>

        {/* Media — gambar tampil utuh (object-contain) agar tidak terpotong */}
        <div className="bg-green-900">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={`Karya ${nama}`}
              className="mx-auto max-h-[55vh] w-full object-contain"
            />
          ) : (
            <div className="flex h-48 w-full flex-col items-center justify-center gap-2 text-slate-500">
              <ImageOff size={36} />
              <span className="text-xs">Tanpa gambar cover</span>
            </div>
          )}
        </div>

        <div className="space-y-4 px-5 py-5 sm:px-7 sm:py-6">
          {karya.deskripsi_karya ? (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {karya.deskripsi_karya}
            </p>
          ) : (
            <p className="text-sm italic text-slate-400">
              Peserta belum menuliskan deskripsi karya.
            </p>
          )}

          {/* Tautan karya dipasang manual oleh panitia; berkas unggahan
              peserta tidak ditampilkan di halaman voting. */}
          {karya.link_vote && (
            <a
              href={karya.link_vote}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-green-900/15 bg-white px-4 text-sm font-bold text-green-800 transition hover:bg-green-50"
            >
              <ExternalLink size={15} /> Buka karya
            </a>
          )}

          {/* Suara / status hasil */}
          <div className="flex flex-wrap items-center gap-2">
            {tampilHasil ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-800 px-3.5 py-1.5 text-sm font-black text-white">
                <Trophy size={13} className="text-yellow-300" />
                {Number(karya.votes_count || 0)} suara
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-500">
                <Lock size={12} /> Hasil suara diumumkan setelah voting ditutup
              </span>
            )}

            {sudahDivote && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3.5 py-1.5 text-xs font-bold text-green-800 ring-1 ring-green-600/30">
                ✓ Sudah Anda vote
              </span>
            )}
          </div>

          {/* Submit vote */}
          <button
            onClick={() => onVote(karya.id)}
            disabled={!isLoggedIn || voteLoading || !isOpen}
            className={`inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-black transition-colors disabled:cursor-not-allowed ${
              sudahDivote
                ? "bg-green-100 text-green-800 ring-1 ring-green-600/30"
                : "bg-green-800 text-white hover:bg-green-700 disabled:bg-slate-200 disabled:text-slate-500"
            }`}
          >
            {voteLoading ? (
              "Memproses…"
            ) : !isLoggedIn ? (
              "Login untuk Vote"
            ) : !isOpen ? (
              "Voting Ditutup"
            ) : sudahDivote ? (
              "Tambah Vote untuk Karya Ini"
            ) : (
              <>
                <Vote size={15} className="mr-1.5 inline-block" />
                Vote Karya Ini
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
