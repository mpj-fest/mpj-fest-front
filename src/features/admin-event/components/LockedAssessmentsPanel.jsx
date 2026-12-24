import { useEffect, useState } from "react";
import { Lock, Unlock, Inbox } from "lucide-react";
import { toast } from "sonner";

import { useAuthStore } from "@/app/store/authStore";
import {
  getLockedAssessments,
  unlockAssessment,
} from "../api/eventCriteriaApi";
import LoadingState from "@/components/shared/LoadingState";

// Fase D: daftar penilaian juri yang terkunci pada event + tombol
// buka kunci (Admin Pusat & Admin Event pengelola event).
export default function LockedAssessmentsPanel({ eventId }) {
  const role = useAuthStore((state) => state.user?.role);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unlockingId, setUnlockingId] = useState(null);

  const bolehBuka = role === "super_admin" || role === "admin_event";

  const load = async () => {
    try {
      const res = await getLockedAssessments(eventId);
      setItems(res.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const handleUnlock = async (assessmentId) => {
    setUnlockingId(assessmentId);
    try {
      const res = await unlockAssessment(assessmentId);
      toast.success(res?.message || "Kunci dibuka");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal membuka kunci");
    } finally {
      setUnlockingId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <Lock size={16} className="text-amber-600" />
        <h2 className="font-semibold text-slate-900">
          Penilaian Terkunci
        </h2>
      </div>

      <p className="mt-1 text-sm text-slate-500">
        Nilai juri yang sudah di-submit final. Juri tidak dapat mengubahnya
        sampai kunci dibuka oleh Admin Pusat / Admin Event pengelola.
      </p>

      {loading ? (
        <LoadingState bentuk="daftar" compact label="Memuat…" />
      ) : items.length === 0 ? (
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
          <Inbox size={18} />
          Belum ada penilaian terkunci pada event ini.
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-800">
                  {item.judul_karya}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.peserta} · Juri: {item.juri} · Nilai: {item.nilai}
                  {item.locked_at
                    ? ` · Terkunci: ${new Date(item.locked_at).toLocaleString("id-ID")}`
                    : ""}
                </p>
              </div>

              {bolehBuka && (
                <button
                  onClick={() => handleUnlock(item.id)}
                  disabled={unlockingId === item.id}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-50 disabled:opacity-60"
                >
                  <Unlock size={14} />
                  {unlockingId === item.id ? "Membuka..." : "Buka Kunci"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
