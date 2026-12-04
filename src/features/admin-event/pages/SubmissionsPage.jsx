import { Link, useSearchParams } from "react-router-dom";

import { FileText, Sparkles, ArrowRight } from "lucide-react";

import { useEffect, useRef } from "react";

import { useSubmissions } from "../hooks/useSubmissions";
import { useEvents } from "../hooks/useEvents";

import { usePublicFestivals } from "@/features/payments/hooks/usePublicFestivals";
import ListEmpty from "@/components/shared/ListEmpty";

export default function SubmissionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const festivalId = searchParams.get("festival_id");
  const eventId = searchParams.get("event_id");

  const { data: festivalData } = usePublicFestivals();

  const festivals = festivalData?.data || [];

  const publishedFestival = festivals.find(
    (festival) => festival.status === "published",
  );

  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) {
      return;
    }

    if (!festivalId && publishedFestival) {
      initialized.current = true;

      setSearchParams({
        festival_id: String(publishedFestival.id),
      });
    }
  }, [festivalId, publishedFestival, setSearchParams]);

  const activeFestivalId = initialized.current
    ? festivalId
    : festivalId || publishedFestival?.id?.toString() || "";

  const selectedFestival =
    festivalId ??
    (!initialized.current ? publishedFestival?.id?.toString() : "all");

  // Pilihan event/lomba: hanya event dalam festival yang sedang dipilih.
  const { data: eventData } = useEvents();

  const semuaEvent = eventData?.data || [];

  const eventOptions = semuaEvent.filter(
    (event) =>
      !activeFestivalId ||
      activeFestivalId === "all" ||
      String(event.festival_id) === String(activeFestivalId),
  );

  const { data } = useSubmissions(activeFestivalId, eventId);

  const submissions = data?.data || [];

  const getStatusStyle = (status) => {
    switch (status) {
      case "verified":
        return `
            bg-emerald-50
            text-emerald-700
            ring-emerald-200
          `;

      case "rejected":
        return `
            bg-red-50
            text-red-700
            ring-red-200
          `;

      default:
        return `
            bg-amber-50
            text-amber-700
            ring-amber-200
          `;
    }
  };

  return (
    <div className="space-y-8">
      {/* HEADER */}

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative flex items-start justify-between">
          <div>
            <span
              className="
                inline-flex
                items-center
                gap-2
                rounded-full
                bg-emerald-50
                px-3
                py-1
                text-xs
                font-semibold
                text-emerald-700
                ring-1
                ring-emerald-200
              "
            >
              <Sparkles size={12} />
              Competition Hub
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Submission Karya
            </h1>

            <p className="mt-2 text-slate-500">
              Kelola dan pantau seluruh karya peserta yang masuk
            </p>
          </div>
        </div>
      </div>

      {/* FILTER */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            {/* Filter festival */}
            <label className="flex-1">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Festival
              </span>

              <select
                value={selectedFestival}
                onChange={(e) => {
                  const value = e.target.value;

                  initialized.current = true;

                  // Ganti festival → filter event ikut direset supaya tidak
                  // menampilkan event dari festival lain.
                  setSearchParams(
                    value === "all" ? {} : { festival_id: value },
                  );
                }}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="all">Semua Festival</option>

                {festivals.map((festival) => (
                  <option key={festival.id} value={String(festival.id)}>
                    {festival.nama}
                  </option>
                ))}
              </select>
            </label>

            {/* Filter event/lomba */}
            <label className="flex-1">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Event / Lomba
              </span>

              <select
                value={eventId || "all"}
                onChange={(e) => {
                  const value = e.target.value;
                  const next = {};

                  if (activeFestivalId && activeFestivalId !== "all") {
                    next.festival_id = activeFestivalId;
                  }

                  if (value !== "all") next.event_id = value;

                  initialized.current = true;

                  setSearchParams(next);
                }}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="all">Semua Event / Lomba</option>

                {eventOptions.map((event) => (
                  <option key={event.id} value={String(event.id)}>
                    {event.nama}
                    {event.jenis === "lomba" ? "" : " (non-lomba)"}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <span className="shrink-0 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
            {submissions.length} karya
          </span>
        </div>
      </div>

      {/* EMPTY */}

      {submissions.length === 0 ? (
        <ListEmpty
          icon={FileText}
          title="Belum ada submission"
          description="Karya peserta akan muncul secara otomatis di sini."
        />
      ) : (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <div
              key={submission.id}
              className="
                  group
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  p-5

                  transition-all

                  hover:shadow-md
                  hover:-translate-y-0.5
                "
            >
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-slate-900">
                      {submission?.judul_karya}
                    </p>

                    <span
                      className={`

                          text-xs
                          px-2
                          py-0.5

                          rounded-full
                          ring-1

                          ${getStatusStyle(submission?.status)}

                        `}
                    >
                      {submission?.status === "verified"
                        ? "Diverifikasi"
                        : submission?.status === "rejected"
                          ? "Ditolak"
                          : "Menunggu" }
                    </span>
                  </div>

                  <p className="text-sm text-slate-500">
                    {submission?.registration?.institution?.nama ||
                      submission?.registration?.user?.nama}

                    {" • "}

                    {submission?.registration?.event?.nama}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="hidden sm:block text-right">
                    <p className="text-xs text-slate-400">Event</p>

                    <p className="text-sm font-medium text-slate-700">
                      {submission?.registration?.event?.nama}
                    </p>
                  </div>

                  <Link
                    to={`${submission.id}?${new URLSearchParams({
                      ...(activeFestivalId && activeFestivalId !== "all"
                        ? { festival_id: activeFestivalId }
                        : {}),
                      ...(eventId && eventId !== "all"
                        ? { event_id: eventId }
                        : {}),
                    }).toString()}`}
                    className="
                        inline-flex
                        items-center
                        gap-2

                        rounded-xl

                        bg-gradient-to-r
                        from-[#2a7d4b]
                        to-[#2a7d4bcc]

                        px-4
                        py-2

                        text-sm
                        font-semibold
                        text-white

                        transition-all

                        hover:from-[#2a7d4b]
                        hover:to-[#2a7d4bcc]

                        hover:shadow-md

                        active:scale-[0.98]
                      "
                  >
                    Detail
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
