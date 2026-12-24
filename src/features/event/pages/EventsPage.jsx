import { useState, useEffect } from "react";
import { CalendarSearch } from "lucide-react";

import EventCard from "../components/EventCard";
import EventFilter from "../components/EventFilter";

import { useEvents } from "../hooks/useEvents";
import { usePublicFestivals } from "../../payments/hooks/usePublicFestivals";

import LoadingState from "@/components/shared/LoadingState";
import PageHeader from "@/components/shared/PageHeader";
export default function EventsPage() {
  const { data: festivalsData, isLoading: isLoadingFestivals } =
    usePublicFestivals();

  const [search] = useState("");
const [selectedFestival, setSelectedFestival] = useState(null);

const festivals = festivalsData?.data ?? [];

// ambil festival published pertama
useEffect(() => {
  if (festivals.length && selectedFestival === null) {
    const publishedFestival = festivals.find(
      (f) => f.status === "published"
    );

    if (publishedFestival) {
      setSelectedFestival(String(publishedFestival.id));
    }
  }
}, [festivals]);

  const { data: eventsData, isLoading: isLoadingEvents } =
    useEvents(selectedFestival);

  if (isLoadingFestivals || isLoadingEvents) {
    return <LoadingState bentuk="kartu" label="Memuat event…" />;
  }

  const events = eventsData?.data ?? [];

  const filteredEvents = events.filter((event) =>
    event.nama.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 sm:space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Event dan Kegiatan"
        description="Lihat daftar kegiatan - pendaftaran dilakukan oleh Admin Pesantren"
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

      {/* GRID */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredEvents.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>

{/* EMPTY */}
{filteredEvents.length === 0 && (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
    <CalendarSearch
      size={40}
      className="mx-auto text-slate-500"
    />

    <h3 className="mt-4 text-lg font-semibold text-slate-900">
      Event tidak ditemukan
    </h3>

    <p className="mt-1 text-slate-500">
      Belum ada event yang tersedia untuk festival ini
    </p>
  </div>
)}
    </div>
  );
}