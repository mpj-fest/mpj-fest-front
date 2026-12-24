import PageHeader from "@/components/shared/PageHeader";
import { Link } from "react-router-dom";
import { Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { useJudges } from "../hooks/useJudges";
import { useDeleteJudge } from "../hooks/useDeleteJudge";
import { useFestivals } from "../../festivals/hooks/useFestivals";

import JudgeList from "../components/JudgeList";

import LoadingState from "@/components/shared/LoadingState";
export default function JudgesPage() {
  const [selectedFestival, setSelectedFestival] = useState(null);

  const { data: festivalData } = useFestivals();

  const festivals = festivalData?.data || [];

  const publishedFestival = festivals.find(
    (festival) => festival.status === "published"
  );

  useEffect(() => {
    if (selectedFestival === null && festivals.length > 0) {
      setSelectedFestival(
        publishedFestival ? String(publishedFestival.id) : "all"
      );
    }
  }, [selectedFestival, festivals, publishedFestival]);

  const { data, isLoading } = useJudges(selectedFestival);

  const deleteMutation = useDeleteJudge();

  const judges = data?.data || [];

  const handleDelete = (id) => {
    const confirmed = window.confirm("Hapus juri ini?");

    if (!confirmed) return;

    deleteMutation.mutate(id, {
      onSuccess: () => toast.success("Juri dihapus"),
      onError: (error) =>
        toast.error(error.response?.data?.message || "Gagal menghapus juri. Coba lagi."),
    });
  };

  if (isLoading || selectedFestival === null) {
    return <LoadingState bentuk="kartu" label="Memuat juri…" />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="Juri"
        description="Kelola juri dan event yang mereka nilai."
        actions={
          <Link
            to="create"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-700 px-4 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            <Plus size={18} aria-hidden="true" />
            Tambah Juri
          </Link>
        }
      />

      {/* FILTER FESTIVAL */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex justify-end">
          <select
            aria-label="Saring menurut festival"
            value={selectedFestival}
            onChange={(e) => setSelectedFestival(e.target.value)}
            className="
              rounded-xl
              border border-slate-200
              px-4 py-3
              outline-none
              focus:border-purple-500
            "
          >
            <option value="all">Semua Festival</option>

            {festivals.map((festival) => (
              <option
                key={festival.id}
                value={String(festival.id)}
              >
                {festival.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* EMPTY STATE */}
      {judges.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <Users
            size={40}
            className="mx-auto text-slate-500"
          />

          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            Belum ada juri
          </h3>

          <p className="mt-1 text-slate-500">
            Tambahkan juri untuk mulai melakukan penilaian event
          </p>

          <Link
            to="create"
            className="
              mt-6 inline-flex
              items-center gap-2
              rounded-2xl
              bg-purple-50
              px-5 py-3
              font-semibold
              text-purple-700
              ring-1 ring-purple-200
              hover:bg-purple-100
            "
          >
            <Plus size={18} />
            Tambah Juri
          </Link>
        </div>
      ) : (
        <JudgeList judges={judges} onDelete={handleDelete} />
      )}
    </div>
  );
}