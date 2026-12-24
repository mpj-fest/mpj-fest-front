import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarCheck,
  CircleCheck,
  CircleDashed,
  Ticket,
  Award,
  Info,
  Users,
  Download,
} from "lucide-react";

import { useMyInstitutions } from "@/features/institution/hooks/useInstitutions";
import {
  useMyAttendance,
  useInstitutionAttendance,
} from "@/features/attendance/hooks/useAttendanceReport";
import { useEvents } from "@/features/event/hooks/useEvents";
import LoadingState from "@/components/shared/LoadingState";
import { selCsv } from "@/lib/selCsv";
import { SkeletonList } from "@/components/shared/Skeleton";
import ListEmpty from "@/components/shared/ListEmpty";

const tanggal = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

/**
 * Halaman Kehadiran (Fase E).
 * - Peserta: riwayat kehadiran sendiri + akses tiket/sertifikat.
 * - Admin Pesantren: tambahan rekap kehadiran anggota pesantrennya.
 */
export default function MyAttendancePage() {
  const { data, isLoading } = useMyAttendance();

  const { data: institutionData } = useMyInstitutions();
  const institutions = institutionData?.data || [];
  // Rekap kehadiran anggota hanya untuk Admin Pesantren. Anggota biasa yang
  // membuka halaman ini sebelumnya ikut memanggil endpoint rekap dan mendapat
  // 403 (tercatat 7× di log nginx).
  const active = institutions.find((i) => i.is_admin_lembaga) || null;

  // Admin Pesantren: rekap kehadiran anggota
  const { data: eventData } = useEvents("all");
  const events = (eventData?.data || []).filter((e) => e.jenis !== "lomba");

  const [eventId, setEventId] = useState("");

  const { data: memberData, isLoading: memberLoading } = useInstitutionAttendance(
    active?.mpjapps_id,
    eventId ? { event_id: eventId } : {}
  );

  const rows = data?.data || [];

  const hadir = rows.filter((r) => r.hadir).length;

  return (
    <div className="space-y-8">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <CalendarCheck size={12} />
            Kehadiran
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            Kehadiran Saya
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Riwayat absen kegiatan yang Anda ikuti. Absen dilakukan dengan
            menunjukkan <strong>QR tiket</strong> ke petugas saat datang.
          </p>
        </div>
      </div>

      {/* RINGKASAN */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total kegiatan</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{rows.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Sudah hadir</p>
          <p className="mt-1 text-3xl font-bold text-[#2a7d4b]">{hadir}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Belum hadir</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {rows.length - hadir}
          </p>
        </div>
      </div>

      {/* DAFTAR KEHADIRAN */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">Riwayat Kehadiran</h2>

        {isLoading ? (
          <SkeletonList rows={3} className="mt-5" />
        ) : rows.length === 0 ? (
          <ListEmpty
            className="mt-4"
            title="Belum ada kegiatan diikuti"
            description="Kegiatan yang Anda ikuti akan muncul di sini setelah Admin Pesantren mendaftarkan Anda."
          />
        ) : (
          <div className="mt-4 space-y-2">
            {rows.map((row) => (
              <div
                key={row.registration_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {row.event?.nama || "Kegiatan"}
                  </p>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {tanggal(row.event?.waktu_mulai)}
                    {row.event?.lokasi ? ` · ${row.event.lokasi}` : ""}
                    {row.lembaga ? ` · ${row.lembaga}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {row.hadir ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <CircleCheck size={12} />
                      Hadir
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                      <CircleDashed size={12} />
                      Belum absen
                    </span>
                  )}

                  {row.jenis !== "lomba" && (
                    <Link
                      to={`/participant/tickets/${row.registration_id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      <Ticket size={12} />
                      Tiket
                    </Link>
                  )}

                  {row.nomor_sertifikat && (
                    <Link
                      to={`/participant/certificates/${row.registration_id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#2a7d4b] transition hover:bg-emerald-50"
                    >
                      <Award size={12} />
                      Sertifikat
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* REKAP ANGGOTA (KHUSUS ADMIN PESANTREN) */}
      {active && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <Users size={16} className="text-[#2a7d4b]" />
              Kehadiran Anggota {active.nama}
            </h2>

            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
            >
              <option value="">Semua kegiatan</option>

              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.nama}
                </option>
              ))}
            </select>
          </div>

          {memberData?.ringkasan && (
            <p className="mt-3 text-sm text-slate-500">
              Total <strong>{memberData.ringkasan.total}</strong> pendaftaran ·{" "}
              <strong className="text-[#2a7d4b]">
                {memberData.ringkasan.hadir}
              </strong>{" "}
              sudah hadir
            </p>
          )}

          {active && (
            <button
              onClick={() => {
                const data = memberData?.data || [];

                if (data.length === 0) return;

                const csv = [
                  "Peserta;NIAM;Kegiatan;Status;Waktu Absen",
                  ...data.map((r) =>
                    [
                      r.peserta,
                      r.niam || "-",
                      r.event,
                      r.hadir ? "Hadir" : "Belum",
                      r.scanned_at || "-",
                    ].map(selCsv).join(";")
                  ),
                ].join("\r\n");

                const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv" }));
                const a = document.createElement("a");
                a.href = url;
                a.download = `kehadiran-${active.nama}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Download size={14} />
              Unduh CSV
            </button>
          )}

          {memberLoading ? (
            <LoadingState compact label="Memuat kehadiran anggota…" />
          ) : (memberData?.data || []).length === 0 ? (
            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
              <Info size={14} className="mt-0.5 shrink-0" />
              Belum ada pendaftaran anggota pada kegiatan ini.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
                    <th className="py-2 pr-4">Peserta</th>
                    <th className="py-2 pr-4">NIAM</th>
                    <th className="py-2 pr-4">Kegiatan</th>
                    <th className="py-2 pr-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {(memberData?.data || []).map((row) => (
                    <tr key={row.registration_id} className="border-b border-slate-100 transition-colors hover:bg-slate-50/70">
                      <td className="py-2.5 pr-4 font-medium text-slate-800">
                        {row.peserta}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-500">
                        {row.niam || "-"}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600">{row.event}</td>
                      <td className="py-2.5 pr-4">
                        {row.hadir ? (
                          <span className="font-semibold text-[#2a7d4b]">Hadir</span>
                        ) : (
                          <span className="text-slate-400">Belum</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
