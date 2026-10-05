import { Link } from "react-router-dom";
import { ArrowRight, Heart, Vote, Trophy, Sparkles } from "lucide-react";

import usePublicEvents from "@/hooks/usePublicEvents";

/**
 * Teaser voting publik — menarik pengunjung ke halaman /v untuk memberi suara
 * pada kategori FAVORIT. Hanya tampil bila ada lomba yang membuka voting.
 */
export default function VotingTeaserSection() {
  // usePublicEvents mengembalikan { events, loading, error, refetch } — BUKAN { data }.
  // Sebelumnya di sini tertulis `const { data } = usePublicEvents("all")`, sehingga
  // `data` selalu undefined, daftarnya selalu kosong, dan SELURUH section voting
  // tidak pernah tampil walau ada lomba yang sedang membuka voting.
  const { events: semuaEvent } = usePublicEvents("all");
  const daftar = Array.isArray(semuaEvent) ? semuaEvent : [];

  // Hanya lomba yang votingnya SEDANG dibuka (backend: voting_status === "open").
  const events = daftar.filter(
    (e) => e.jenis === "lomba" && e.voting_status === "open",
  );

  if (events.length === 0) return null;

  return (
    <section className="relative py-20">
      <div className="container mx-auto px-6">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#e4b93a] via-[#d9a930] to-[#c88f1e] p-8 text-white shadow-[0_24px_60px_rgba(228,185,58,0.3)] sm:p-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#2a7d4b]/20 blur-3xl" />

          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/25 px-3.5 py-1.5 text-xs font-bold">
                <Vote size={13} />
                Voting Publik Dibuka
              </span>

              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                Dukung Karya Favoritmu
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
                Beri suara untuk kategori <strong>Juara Favorit</strong> pada
                lomba di bawah ini. Satu suara sangat berarti bagi para santri
                dan pegiat media pesantren.
              </p>

              <Link
                to="/v"
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-black text-[#8a5b12] shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <Heart size={16} />
                Mulai Voting
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid w-full max-w-md gap-3 sm:grid-cols-2 lg:w-auto">
              {events.slice(0, 4).map((event) => (
                <Link
                  key={event.id}
                  to={`/v/${event.slug}`}
                  className="group rounded-2xl bg-white/15 p-4 backdrop-blur transition hover:bg-white/25"
                >
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white/80">
                    <Trophy size={12} />
                    Lomba
                  </div>

                  <p className="mt-2 font-black leading-snug text-white">{event.nama}</p>

                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-white/90">
                    <Sparkles size={12} />
                    Voting dibuka — beri suara
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
