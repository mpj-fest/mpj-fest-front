import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BarChart3, Trophy } from "lucide-react";
import { useLeaderboard } from "../hooks/useLeaderboard";
import LoadingState from "@/components/shared/LoadingState";
import PageHeader from "@/components/shared/PageHeader";

export default function VotingLeaderboardPage() {
  const { eventId } = useParams();
  const [sort] = useState("votes");

  const { data, isLoading } = useLeaderboard(eventId, sort);

  if (isLoading) {
    return <LoadingState bentuk="tabel" label="Memuat data…" />;
  }

  const submissions = Array.isArray(data?.data?.submissions)
    ? data.data.submissions
    : [];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <PageHeader
        title="Leaderboard Voting"
        description="Ranking peserta berdasarkan jumlah vote"
        actions={<>
<Link
            to={`/admin-event/events/${eventId}/voting-detail`}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
          >
            <BarChart3 size={16} />
            Detail voting
          </Link>
        </>}
      />

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="font-semibold text-slate-900">Leaderboard</h2>
          <p className="text-sm text-slate-500 mt-1">
            Urutan peserta berdasarkan voting
          </p>
        </div>

        {submissions.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <Trophy size={40} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-900">
              Belum ada data voting
            </h3>
            <p className="mt-2 text-slate-500">
              Data leaderboard akan muncul di sini
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Rank
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Nama
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Pesantren
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Vote
                  </th>
                </tr>
              </thead>

              <tbody>
                {submissions.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-t border-slate-100 hover:bg-slate-50 transition"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-700">
                        {index < 3 && (
                          <Trophy size={16} className="text-yellow-500" />
                        )}
                        <span className="font-medium">#{index + 1}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-900">
                      {item.registration?.user?.nama}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {item.registration?.user?.pesantren}
                    </td>

                    <td className="px-6 py-4 text-right font-bold text-emerald-600">
                      {item.votes_count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
