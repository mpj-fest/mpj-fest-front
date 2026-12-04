import {
  MoreVertical,
  ClipboardList,
  ChevronRight,
  CalendarDays,
  Trophy,
  Users,
  UserCog,
  CreditCard,
  Vote,
  Award,
  ClipboardCheck,
  FileBarChart,
  Ticket,
  FileUp,
  CalendarCheck,
  FileText,
  Settings,
  ScanLine,
  Medal,
  Receipt,
  IdCard,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { setEventStatus } from "@/features/super-admin/events/api/eventApi";

export default function EventTable({ events }) {
  const navigate = useNavigate();

  const [openMenu, setOpenMenu] = useState(null);
  const [busyStatus, setBusyStatus] = useState(null);
  const queryClient = useQueryClient();

  const ubahStatus = async (event) => {
    const next = event.status === "draft" ? "published" : "draft";

    setBusyStatus(event.id);
    try {
      await setEventStatus(event.id, next);
      toast.success(
        next === "published"
          ? "Event sudah tampil di halaman peserta."
          : "Event disimpan sebagai draft."
      );
      await queryClient.invalidateQueries();
    } catch {
      toast.error("Status event gagal diubah.");
    } finally {
      setBusyStatus(null);
    }
  };

  if (events.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center">
        {" "}
        <Ticket size={40} className="mx-auto text-slate-400" />
        <h3 className="mt-4 text-lg font-semibold text-slate-900">
          Belum ada event
        </h3>
        <p className="mt-1 text-slate-500">
          Event yang Anda miliki akan muncul di sini
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {events.map((event) => (
        <div
          key={event.id}
          className="
         group
         rounded-2xl
         border
         border-slate-200
         bg-white
         p-5
       "
        >
          {" "}
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {" "}
            <div className="space-y-4">
              {" "}
              <div>
                {" "}
                <h3 className="text-lg font-semibold text-slate-900">
                  {event.nama}{" "}
                  <span
                    className={`ml-2 rounded-full px-2.5 py-0.5 align-middle text-[11px] font-bold ring-1 ${
                      event.jenis === "lomba"
                        ? "bg-amber-50 text-amber-700 ring-amber-200"
                        : "bg-emerald-50 text-emerald-700 ring-emerald-200"
                    }`}
                  >
                    {event.jenis === "lomba" ? "Lomba" : "Non Lomba"}
                  </span>
                  <span
                    className={`ml-2 rounded-full px-2.5 py-0.5 align-middle text-[11px] font-bold ring-1 ${
                      event.status === "draft"
                        ? "bg-slate-100 text-slate-600 ring-slate-200"
                        : "bg-sky-50 text-sky-700 ring-sky-200"
                    }`}
                  >
                    {event.status === "draft" ? "Draft" : "Tayang"}
                  </span>
                  <button
                    onClick={() => ubahStatus(event)}
                    disabled={busyStatus === event.id}
                    className="ml-3 rounded-lg border border-slate-200 px-3 py-1 align-middle text-[11px] font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {busyStatus === event.id
                      ? "Menyimpan…"
                      : event.status === "draft"
                      ? "Tayangkan"
                      : "Jadikan Draft"}
                  </button>
                </h3>
                <p className="mt-1 text-sm text-slate-500">{event.kategori}</p>
              </div>
              <div className="flex flex-wrap gap-5 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <Users size={16} />
                  Kuota Peserta
                  <b>{event.kuota}</b>
                </div>

                <div className="flex items-center gap-2">
                  <ClipboardList size={16} />
                  Lokasi
                  <b>{event.lokasi}</b>
                </div>
              </div>
            </div>
            {/* Action */}
            <div className="relative flex flex-wrap items-center gap-2">
              {/* Tombol langsung: menu Manage sering terlewat, padahal
                  pengaturan voting paling sering dibuka panitia. */}
              {event.jenis === "lomba" && (
                <button
                  onClick={() =>
                    navigate(`/admin-event/events/${event.id}/voting`)
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <Vote size={16} />
                  Kelola Voting
                </button>
              )}

              <button
                onClick={() =>
                  setOpenMenu(openMenu === event.id ? null : event.id)
                }
                className="
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-gradient-to-r
              from-[#2a7d4b]
              to-[#2a7d4bcc]
              px-5
              py-3
              text-sm
              font-semibold
              text-white
              transition-all
              hover:shadow-md
              hover:from-[#2a7d4b]
              hover:to-[#2a7d4bcc]
            "
              >
                Manage
                <MoreVertical size={16} />
              </button>

              {openMenu === event.id && (
                <div
                  className="
                absolute
                right-0
                top-full
                z-20
                mt-3
                w-56
                overflow-hidden
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-2
                shadow-xl
              "
                >
                  <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Pengaturan Event
                  </div>

                  {event.jenis === "lomba" && (
                  <button
                    onClick={() =>
                      navigate(`/admin-event/events/${event.id}/criteria`)
                    }
                    className="
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  text-slate-700
                  transition
                  hover:bg-emerald-50
                  hover:text-emerald-700
                "
                  >
                    <div className="flex items-center gap-3">
                      <ClipboardList size={16} />
                      <span>Kriteria</span>
                    </div>

                    <ChevronRight size={14} />
                  </button>
                  )}

                  {event.jenis === "lomba" && (
                  <button
                    onClick={() =>
                      navigate(`/admin-event/events/${event.id}/voting`)
                    }
                    className="
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  text-slate-700
                  transition
                  hover:bg-emerald-50
                  hover:text-emerald-700
                "
                  >
                    <div className="flex items-center gap-3">
                      <Vote size={16} />
                      <span>Voting</span>
                    </div>

                    <ChevronRight size={14} />
                  </button>
                  )}

                  {event.jenis === "lomba" && (
                  <button
                    onClick={() =>
                      navigate(`/admin-event/events/${event.id}/leaderboard`)
                    }
                    className="
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  text-slate-700
                  transition
                  hover:bg-emerald-50
                  hover:text-emerald-700
                "
                  >
                    <div className="flex items-center gap-3">
                      <Medal size={16} />
                      <span>Leaderboard</span>
                    </div>

                    <ChevronRight size={14} />
                  </button>
                  )}

                  {event.jenis !== "lomba" && (
                  <button
                    onClick={() => navigate("/admin-event/event-sessions")}
                    className="
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  text-slate-700
                  transition
                  hover:bg-emerald-50
                  hover:text-emerald-700
                "
                  >
                    <div className="flex items-center gap-3">
                      <CalendarCheck size={16} />
                      <span>Sesi Acara</span>
                    </div>

                    <ChevronRight size={14} />
                  </button>
                  )}

                  <button
                    onClick={() =>
                      navigate(`/admin-event/events/${event.id}/certificates`)
                    }
                    className="
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  text-slate-700
                  transition
                  hover:bg-emerald-50
                  hover:text-emerald-700
                "
                  >
                    <div className="flex items-center gap-3">
                      <Award size={16} />
                      <span>Desain Sertifikat</span>
                    </div>

                    <ChevronRight size={14} />
                  </button>

                  <button
                    onClick={() =>
                      navigate(`/admin-event/events/${event.id}/id-cards`)
                    }
                    className="
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  text-slate-700
                  transition
                  hover:bg-emerald-50
                  hover:text-emerald-700
                "
                  >
                    <div className="flex items-center gap-3">
                      <IdCard size={16} />
                      <span>Desain ID Card</span>
                    </div>

                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
