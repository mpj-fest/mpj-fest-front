import { useState } from "react";
import {
  BarChart3,
  Download,
  Users,
  Building2,
  Wallet,
  CalendarCheck,
  Award,
  Info,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";

import { useReportSummary } from "../hooks/useReport";
import { getReportParticipants } from "@/features/attendance/api/attendanceReportApi";
import { Skeleton, SkeletonCardGrid } from "@/components/shared/Skeleton";
import StatCard from "@/components/dashboard/StatCard";
import { exportRekapXlsx, exportPesertaXlsx } from "@/utils/reportExportExcel";

const rupiah = (value) =>
  `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

/**
 * Laporan panitia (Fase E).
 * Memisahkan peserta LOMBA (= lembaga) dan NON-LOMBA (= anggota).
 */
export default function ReportsPage() {
  const { data, isLoading } = useReportSummary();
  const [busy, setBusy] = useState(null);

  const events = data?.data?.events || [];
  const total = data?.data?.total || {};
  const perJenis = data?.data?.per_jenis || {};

  const unduhRekap = async () => {
    if (events.length === 0) {
      toast.error("Belum ada event untuk direkap");
      return;
    }

    try {
      setBusy("rekap");

      // Ambil daftar peserta tiap event (paralel) untuk sheet per event
      const hasil = await Promise.all(
        events.map((e) =>
          e.peserta > 0
            ? getReportParticipants(e.event_id).then((res) => [e.event_id, res?.data || []])
            : Promise.resolve([e.event_id, []])
        )
      );
      const participantsMap = Object.fromEntries(hasil);

      await exportRekapXlsx({
        events,
        total,
        perJenis,
        dibuatOleh: data?.data?.dibuat_oleh,
        participantsMap,
      });
      toast.success(`Rekap diunduh: ringkasan + ${events.length} sheet peserta per event`);
    } catch (err) {
      console.error(err);
      toast.error("Gagal membuat file rekap");
    } finally {
      setBusy(null);
    }
  };

  const unduhPeserta = async (eventId) => {
    try {
      setBusy(eventId);

      const res = await getReportParticipants(eventId);
      const rows = res?.data || [];

      if (rows.length === 0) {
        toast.error("Belum ada peserta pada event ini");
        return;
      }

      await exportPesertaXlsx({
        event: res.event,
        peserta: rows,
        dibuatOleh: data?.data?.dibuat_oleh,
      });

      toast.success(`${rows.length} peserta diunduh (XLSX)`);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Gagal mengunduh daftar peserta");
    } finally {
      setBusy(null);
    }
  };

  // Bar progres = pangsa dari total peserta (data asli).
  const persen = (bagian, keseluruhan) =>
    keseluruhan ? Math.round((bagian / keseluruhan) * 100) : 0;

  const pesertaTotal = total.peserta || 0;

  const kartu = [
    {
      label: "Total peserta",
      value: pesertaTotal,
      icon: Users,
      tone: "slate",
    },
    {
      label: "Peserta lomba (lembaga)",
      value: perJenis.lomba || 0,
      icon: Building2,
      tone: "amber",
      progress: persen(perJenis.lomba || 0, pesertaTotal),
      progressLabel: `${perJenis.lomba || 0}/${pesertaTotal}`,
    },
    {
      label: "Peserta non-lomba (anggota)",
      value: perJenis.non_lomba || 0,
      icon: Users,
      tone: "emerald",
      progress: persen(perJenis.non_lomba || 0, pesertaTotal),
      progressLabel: `${perJenis.non_lomba || 0}/${pesertaTotal}`,
    },
    {
      label: "Pembayaran lunas",
      value: total.lunas || 0,
      icon: Wallet,
      tone: "sky",
      progress: persen(total.lunas || 0, pesertaTotal),
      progressLabel: `${total.lunas || 0}/${pesertaTotal}`,
    },
    {
      label: "Sudah hadir",
      value: total.hadir || 0,
      icon: CalendarCheck,
      tone: "violet",
      progress: persen(total.hadir || 0, pesertaTotal),
      progressLabel: `${total.hadir || 0}/${pesertaTotal}`,
    },
    {
      label: "Sertifikat terbit",
      value: total.sertifikat || 0,
      icon: Award,
      tone: "rose",
      progress: persen(total.sertifikat || 0, pesertaTotal),
      progressLabel: `${total.sertifikat || 0}/${pesertaTotal}`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <BarChart3 size={12} />
            Laporan
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            Laporan Festival
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Rekap peserta, pembayaran, kehadiran, dan sertifikat per event —
            dipisah antara peserta <strong>lomba (lembaga)</strong> dan{" "}
            <strong>non-lomba (anggota)</strong>.
          </p>
        </div>
      </div>

      {/* KARTU RINGKAS */}
      {isLoading ? (
        <>
          <SkeletonCardGrid
            count={6}
            grid="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kartu.map((item) => (
              <StatCard key={item.label} variant="compact" {...item} title={item.label} />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={unduhRekap}
              disabled={busy !== null}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-2.5 text-sm font-semibold text-white transition hover:shadow-md disabled:opacity-60"
            >
              <FileSpreadsheet size={15} />
              {busy === "rekap" ? "Menyiapkan…" : "Unduh rekap (Excel)"}
            </button>

            <span className="text-sm text-slate-500">
              Total pendapatan tercatat:{" "}
              <strong className="text-slate-900">{rupiah(total.pendapatan)}</strong>
              {total.potensi > 0 && (
                <>
                  {" "}· belum masuk{" "}
                  <strong className="text-amber-700">{rupiah(total.potensi)}</strong>
                </>
              )}
            </span>
          </div>

          {/* TABEL PER EVENT */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold text-slate-900">Rekap per Event</h2>

            {events.length === 0 ? (
              <p className="mt-4 flex items-start gap-2 rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
                <Info size={14} className="mt-0.5 shrink-0" />
                Belum ada event untuk dilaporkan.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[1000px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
                      <th className="py-2 pr-4">Event</th>
                      <th className="py-2 pr-4">Jenis</th>
                      <th className="py-2 pr-4 text-right">Peserta</th>
                      <th className="py-2 pr-4 text-right">Lembaga</th>
                      <th className="py-2 pr-4 text-right">Lunas</th>
                      <th className="py-2 pr-4 text-right">Belum Lunas</th>
                      <th className="py-2 pr-4 text-right">Gagal</th>
                      <th className="py-2 pr-4 text-right">Hadir</th>
                      <th className="py-2 pr-4 text-right">Sertifikat</th>
                      <th className="py-2 pr-4 text-right">Karya</th>
                      <th className="py-2 pr-4 text-right">Pendapatan</th>
                      <th className="py-2 text-right">Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {events.map((event) => (
                      <tr key={event.event_id} className="border-b border-slate-100 transition-colors hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <p className="font-medium text-slate-800">{event.event}</p>
                          <p className="text-xs text-slate-400">
                            {event.harga_min === event.harga_max
                              ? rupiah(event.harga_min ?? event.htm)
                              : `${rupiah(event.harga_min)} – ${rupiah(event.harga_max)}`}
                            {" · "}kuota {event.kuota ?? "∞"}
                            {event.kuota ? ` (${persen(event.peserta, event.kuota)}% terisi)` : ""}
                            {event.diskon > 0 ? ` · potongan ${rupiah(event.diskon)}` : ""}
                          </p>
                          {(event.gelombang || []).length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {event.gelombang.map((g) => (
                                <span
                                  key={g.label}
                                  className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                                  title={`${g.jumlah} pendaftar · ${rupiah(g.harga)}`}
                                >
                                  {g.label} · {g.jumlah}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>

                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              event.jenis === "lomba"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {event.jenis === "lomba" ? "Lomba" : "Non-Lomba"}
                          </span>
                        </td>

                        <td className="py-3 pr-4 text-right">{event.peserta}</td>
                        <td className="py-3 pr-4 text-right">{event.lembaga}</td>
                        <td className="py-3 pr-4 text-right">{event.lunas}</td>
                        <td className="py-3 pr-4 text-right text-amber-700">{(event.pending || 0) + (event.verifikasi || 0)}</td>
                        <td className="py-3 pr-4 text-right text-red-600">{event.gagal || 0}</td>
                        <td className="py-3 pr-4 text-right">
                          {event.hadir}
                          {event.lunas > 0 && (
                            <span className="ml-1 text-xs text-slate-400">({persen(event.hadir, event.lunas)}%)</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-right">{event.sertifikat}</td>
                        <td className="py-3 pr-4 text-right">{event.jenis === "lomba" ? event.karya || 0 : "–"}</td>
                        <td className="py-3 pr-4 text-right">
                          <p>{rupiah(event.pendapatan)}</p>
                          {event.potensi > 0 && (
                            <p className="text-xs text-amber-600">+{rupiah(event.potensi)} tertunda</p>
                          )}
                        </td>

                        <td className="py-3 text-right">
                          <button
                            disabled={busy !== null}
                            onClick={() => unduhPeserta(event.event_id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                          >
                            <FileSpreadsheet size={12} />
                            {busy === event.event_id ? "Menyiapkan…" : "Peserta (Excel)"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
