import { useMemo, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { useEvents } from "../hooks/useEvents";
import EventTable from "../components/EventTable";
import { usePublicFestivals } from "@/features/payments/hooks/usePublicFestivals";
import LoadingState from "@/components/shared/LoadingState";
import PageHeader from "@/components/shared/PageHeader";

export default function EventsPage() {
  const { data, isLoading } = useEvents();
  const [searchParams, setSearchParams] = useSearchParams();

  const events = data?.data || [];

  const festivalId = searchParams.get("festival_id");

  const { data: festivalData } = usePublicFestivals();
  const festivals = festivalData?.data || [];

  const publishedFestival = festivals.find(
    (festival) => festival.status === "published",
  );

  // Set default festival ke URL jika belum ada
  useEffect(() => {
    if (!festivalId && publishedFestival) {
      setSearchParams({
        festival_id: String(publishedFestival.id),
      });
    }
  }, [festivalId, publishedFestival, setSearchParams]);

  const activeFestivalId =
    festivalId || publishedFestival?.id?.toString() || "";

  const filteredEvents = useMemo(() => {
    if (!activeFestivalId || activeFestivalId === "all") {
      return events;
    }

    return events.filter(
      (event) => String(event.festival_id) === String(activeFestivalId),
    );
  }, [events, activeFestivalId]);

  if (isLoading) {
    return <LoadingState bentuk="kartu" label="Memuat event…" />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <PageHeader
        title="Event Saya"
        description="Kelola event yang Anda miliki"
      />

      {/* Festival Filter */}
      <div>
        <div className="sm:flex sm:justify-end">
          <select
            aria-label="Pilih festival"
            value={activeFestivalId || "all"}
            onChange={(e) => {
              setSearchParams({
                festival_id: e.target.value,
              });
            }}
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

      <EventTable events={filteredEvents} />
    </div>
  );
}
