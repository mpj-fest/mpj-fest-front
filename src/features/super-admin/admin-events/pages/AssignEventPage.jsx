import PageHeader from "@/components/shared/PageHeader";
import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  CalendarDays,
  CheckCircle2,
  ArrowLeft
} from "lucide-react";

import { useAdminEvent } from "../hooks/useAdminEvent";
import { useEvents } from "../hooks/useEvents";
import { useAssignEvents } from "../hooks/useAssignEvents";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function AssignEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: adminData } =
    useAdminEvent(id);

  const { data: eventData } =
    useEvents();

  const assignMutation =
    useAssignEvents();

  const [selectedEvents, setSelectedEvents] = useState([]);
  const queryClient = useQueryClient();

  const admin = adminData?.data;
  const events = eventData?.data || [];
  
useEffect(() => {
  // backend mengirim `managed_event_ids` (dan `managed_events` sebagai cadangan)
  if (admin?.managed_event_ids) {
    setSelectedEvents(admin.managed_event_ids.map((id) => Number(id)));
    return;
  }

  if (admin?.managed_events) {
    setSelectedEvents(
      admin.managed_events.map(
        (event) => event.id
      )
    );
  }
}, [admin]);

  const toggleEvent = (eventId) => {
    setSelectedEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  const save = async () => {
    try {
      await assignMutation.mutateAsync({
        id,
        payload: {
          event_ids: selectedEvents,
        },
      });

      toast.success("Penugasan event disimpan");

      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      queryClient.invalidateQueries({ queryKey: ["admin-event", id] });

      navigate("/super-admin/admin-events");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Gagal menyimpan penugasan event. Coba lagi."
      );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
    <PageHeader
      title={admin?.nama || "Tugaskan event"}
      description="Pilih event yang bisa dikelola oleh admin ini."
      backTo="/super-admin/admin-events"
      backLabel="Admin Event"
    />

      {/* GRID EVENTS */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {events.map((event) => {
          const selected =
            selectedEvents.includes(event.id);

          return (
            <button aria-pressed={selected}
              key={event.id}
              type="button"
              onClick={() => toggleEvent(event.id)}
              className={`
                group relative min-w-0 rounded-2xl border p-5 text-left
                transition-all duration-300

                ${
                  selected
                    ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200"
                    : "border-slate-200 bg-white"
                }
              `}
            >
              {/* ICON + CHECK */}
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 group-hover:bg-slate-200 transition">
                  <CalendarDays size={20} />
                </div>

                {selected && (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <CheckCircle2 size={14} />
                  </div>
                )}
              </div>

              {/* TITLE */}
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                {event.nama}
              </h3>

              {/* META */}
              <p className="mt-1 text-sm text-slate-500">
                {event.kategori} • {event.lokasi}
              </p>

              {/* HOVER / SELECT GLOW */}
              {selected && (
                <div className="absolute inset-0 rounded-2xl ring-1 ring-emerald-200 pointer-events-none" />
              )}
            </button>
          );
        })}
      </div>

      {/* FOOTER ACTION */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() =>
            navigate("/super-admin/admin-events")
          }
          className="flex items-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 text-slate-700 hover:bg-slate-50 transition"
        >
          <ArrowLeft size={16} />
          Kembali
        </button>

        <button
          onClick={save}
          disabled={assignMutation.isPending}
          className="rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-8 py-3 font-semibold text-white shadow-lg transition-all disabled:opacity-60"
        >
          {assignMutation.isPending
            ? "Menyimpan..."
            : "Simpan Perubahan"}
        </button>
      </div>
    </div>
  );
}