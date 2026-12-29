import {
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  Users,
  CheckCircle,
  MapPin,
  Clock,
  CalendarDays,
} from "lucide-react";

import { useAttendance } from "../hooks/useAttendance";
import LoadingState from "@/components/shared/LoadingState";
import RekapGender from "../components/RekapGender";
import { barisGender, ringkasHadirSesi } from "../rekapGender";
import PageHeader from "@/components/shared/PageHeader";

export default function AttendanceDetailPage() {
  const { eventId } =
    useParams();

  const [searchParams] =
    useSearchParams();

  const festivalId =
    searchParams.get(
      "festival_id"
    );

  const {
    data,
    isLoading,
  } = useAttendance(
    eventId,
    festivalId
  );

  if (isLoading) {
    return <LoadingState bentuk="tabel" label="Memuat data…" />;
  }

  const event = data?.event;
  const attendances = data?.data || [];
  const sesiAcara = data?.sessions || [];
  const totalHadir = data?.total_hadir ?? 0;
  const totalScan = data?.total_scan ?? attendances.length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}

      <PageHeader
        title={event?.nama}
      >
<div className="mt-3 flex flex-wrap gap-5 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <MapPin size={16} />
                {event?.lokasi}
              </div>

              <div className="flex items-center gap-2">
                <CalendarDays size={16} />
                {event?.kategori}
              </div>

              <div className="flex items-center gap-2">
                <Clock size={16} />
                {event?.waktu_mulai}
              </div>
            </div>
      </PageHeader>

      {/* Rekap */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Peserta unik
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {totalHadir}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Orang berbeda yang sudah hadir
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total scan
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {totalScan}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {sesiAcara.length > 0
              ? "Satu peserta bisa terhitung di beberapa sesi"
              : "Absensi acara tanpa sesi"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Sesi
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {sesiAcara.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {sesiAcara.length > 0
              ? "Kehadiran dicatat per sesi"
              : "Belum dipecah per sesi"}
          </p>
        </div>
      </div>

      {barisGender(data?.gender).length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="font-semibold text-slate-900">Kehadiran putra dan putri</h2>
          <p className="mt-1 text-sm text-slate-600">
            Dihitung dari peserta yang sudah lunas. Jenis kelamin diambil dari
            pendaftaran atau Form Pemetaan.
          </p>
          <div className="mt-4">
            <RekapGender gender={data.gender} />
          </div>
        </section>
      )}

      {sesiAcara.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="font-semibold text-slate-900">Kehadiran per sesi</h2>

            <p className="mt-1 text-sm text-slate-500">
              Jumlah peserta hadir di masing-masing sesi
            </p>
          </div>

          <ul className="divide-y divide-slate-100">
            {sesiAcara.map((sesi) => (
              <li
                key={sesi.id}
                className="flex flex-wrap items-center justify-between gap-2 px-6 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {sesi.nama}
                  </p>

                  {sesi.keterangan && (
                    <p className="text-xs text-slate-500">{sesi.keterangan}</p>
                  )}
                  {sesi.gender && (
                    <p className="text-xs text-slate-600">{ringkasHadirSesi(sesi.gender)}</p>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle size={12} />
                  {sesi.total_hadir ?? 0} hadir
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Attendance Table */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            Daftar Kehadiran
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Seluruh peserta yang telah melakukan scan QR
          </p>
        </div>

        {attendances.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <Users
              size={40}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-900">
              Belum ada peserta hadir
            </h3>

            <p className="mt-2 text-slate-500">
              Data kehadiran akan muncul di sini
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Peserta
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    NIAM
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Petugas Scan
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Sesi
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Waktu Scan
                  </th>
                </tr>
              </thead>

              <tbody>
                {attendances.map((attendance) => {
                  const peserta =
                    attendance?.registration?.user;
                  const nama =
                    attendance?.registration?.peserta_nama || peserta?.nama || "-";

                  return (
                    <tr
                      key={attendance.id}
                      className="border-t border-slate-100 hover:bg-slate-50 transition"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="
                              h-10
                              w-10
                              rounded-full
                              bg-emerald-100
                              flex
                              items-center
                              justify-center
                              text-sm
                              font-semibold
                              text-emerald-700
                            "
                          >
                            {nama.charAt(0)}
                          </div>

                          <div>
                            <div className="font-medium text-slate-900">
                              {nama}
                            </div>

                            <div className="text-sm text-slate-500">
                              {peserta?.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {peserta?.niam}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {attendance?.scanner?.nama}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {attendance?.session?.nama || "-"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {attendance?.scanned_at}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}