import { Link } from "react-router-dom";
import {
  Mail,
  FolderKanban,
  Calendar,
  Pencil,
  ChevronRight,
} from "lucide-react";

export default function AdminEventList({ admins }) {
  if (admins.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
        <h3 className="text-lg font-semibold text-slate-900">
          Belum ada admin event
        </h3>

        <p className="mt-2 text-slate-500">
          Tambahkan admin untuk mulai mengelola event
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {admins.map((admin) => {
        const totalEvents =
          Number(admin.managed_events_count) || 0;

        return (
          <div
            key={admin.id}
            className="
              group
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-5
              transition-all
             
             
            "
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {admin.nama}
                  </h3>

                  <span
                    className="
                      rounded-full
                      bg-blue-50
                      px-3
                      py-1
                      text-xs
                      font-semibold
                      text-blue-700
                      ring-1
                      ring-blue-200
                    "
                  >
                    Admin Event
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Mail size={16} />
                    {admin.email}
                  </div>

                  <div className="flex items-center gap-2">
                    <FolderKanban size={16} />
                    {totalEvents} Event
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar size={16} />
                    {new Date(
                      admin.created_at
                    ).toLocaleDateString("id-ID")}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`${admin.id}/edit`}
                  aria-label={`Ubah ${admin.nama}`}
                  className="
                    grid h-11 w-11 place-items-center
                    rounded-xl
                    border
                    border-slate-200
                    text-slate-600
                    transition
                    hover:bg-slate-50
                    hover:text-emerald-600
                  "
                >
                  <Pencil size={18} />
                </Link>

                <Link
                  to={`${admin.id}/assign`}
                  className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    bg-gradient-to-r
                    from-[#2a7d4b]
                    to-[#2a7d4bcc]
                    min-h-11
                    px-4
                    text-sm
                    font-semibold
                    text-white
                    transition-all
                    hover:from-[#2a7d4b]
                    hover:to-[#2a7d4bcc]
                  "
                >
                  Tugaskan event
                  <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}