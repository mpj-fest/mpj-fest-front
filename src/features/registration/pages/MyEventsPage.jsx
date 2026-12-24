import { useMyRegistrations } from "../hooks/useMyRegistrations";
import RegistrationCard from "../components/RegistrationCard";
import { CalendarDays } from "lucide-react";

import { useState, useEffect } from "react";

import { usePublicFestivals } from "@/features/payments/hooks/usePublicFestivals";
import LoadingState from "@/components/shared/LoadingState";
import PageHeader from "@/components/shared/PageHeader";

export default function MyEventsPage() {
  const { data: festivalData } = usePublicFestivals();

  const festivals = festivalData?.data || [];

  const publishedFestival = festivals.find(
    (festival) => festival.status === "published",
  );

  const [selectedFestival, setSelectedFestival] = useState(null);

  useEffect(() => {
    if (selectedFestival === null && festivals.length > 0) {
      setSelectedFestival(
        publishedFestival ? String(publishedFestival.id) : "all",
      );
    }
  }, [selectedFestival, festivals, publishedFestival]);

  const {
    data,

    isLoading,
  } = useMyRegistrations(selectedFestival);

  if (isLoading) {
    return <LoadingState bentuk="kartu" label="Memuat event…" />;
  }

  /*
   * Satu kartu per event. Bundling membuat satu baris registrasi per lomba,
   * dan pendaftaran ulang bisa meninggalkan baris lama — ambil yang terbaru
   * saja agar kartu tidak tampil ganda.
   */
  const registrations = (() => {
    const terbaru = new Map();

    for (const item of data?.data ?? []) {
      const kunci = String(item.event_id ?? item.event?.id ?? item.id);
      const lama = terbaru.get(kunci);
      const waktuBaru = new Date(item.created_at || 0).getTime();
      const waktuLama = new Date(lama?.created_at || 0).getTime();

      if (!lama || waktuBaru >= waktuLama) {
        terbaru.set(kunci, item);
      }
    }

    return [...terbaru.values()];
  })();
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Event Saya"
        description="Daftar event yang sudah Anda ikuti"
      />

      {/* FILTER */}
      <div>
        <div className="sm:flex sm:justify-end">
          <select
            aria-label="Pilih festival"
            value={selectedFestival}
            onChange={(e) => setSelectedFestival(e.target.value)}
            className="
             sm:w-64! rounded-xl
            border
            border-slate-200
            px-4
            py-3
            outline-none
            focus:border-emerald-500
          "
          >
            <option value="all">Semua Festival</option>

            {festivals.map((festival) => (
              <option key={festival.id} value={String(festival.id)}>
                {festival.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* CONTENT */}

      {!registrations.length ? (
        <div className="space-y-4 sm:space-y-6">
          {/* EMPTY */}
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
            <CalendarDays size={40} className="mx-auto text-slate-500" />

            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Belum ada event
            </h3>

            <p className="mt-1 text-slate-500">
              Anda belum mendaftar ke event apa pun
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {registrations.map((registration) => (
            <RegistrationCard
              key={registration.id}
              registration={registration}
              festivalId={selectedFestival}
            />
          ))}
        </div>
      )}
    </div>
  );
}
