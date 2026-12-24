import PageHeader from "@/components/shared/PageHeader";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Users } from "lucide-react";

import { useFestivals } from "../../festivals/hooks/useFestivals";
import { useAdminEvents } from "../hooks/useAdminEvents";
import LoadingState from "@/components/shared/LoadingState";
import AdminEventList from "../components/AdminsEventList";

export default function AdminEventsPage() {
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

  const { data, isLoading } = useAdminEvents(selectedFestival);

  const admins = data?.data || [];

  if (selectedFestival === null || isLoading) {
    return <LoadingState bentuk="tabel" label="Memuat data admin…" />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="Admin Event"
        description="Kelola admin dan event yang mereka tangani."
        actions={
          <Link
            to="create"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-700 px-4 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            <Plus size={18} aria-hidden="true" />
            Tambah Admin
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
              focus:border-emerald-500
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
      {admins.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <Users
            size={40}
            className="mx-auto text-slate-500"
          />

          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            Belum ada admin event
          </h3>

          <p className="mt-1 text-slate-500">
            Tambahkan admin untuk mulai mengelola event
          </p>

          <Link
            to="create"
            className="
              mt-6 inline-flex
              items-center gap-2
              rounded-2xl
              bg-emerald-50
              px-5 py-3
              font-semibold text-emerald-700
              ring-1 ring-emerald-200
              transition-all
              hover:bg-emerald-100
            "
          >
            <Plus size={18} />
            Tambah Admin
          </Link>
        </div>
      ) : (

        <AdminEventList admins={admins} />
      )}
    </div>
  );
}