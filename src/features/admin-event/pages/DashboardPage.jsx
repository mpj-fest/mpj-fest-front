import ActionCard from "@/components/dashboard/ActionCard";
import PageHeader from "@/components/shared/PageHeader";
import { Helmet } from "react-helmet-async";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CreditCard,
  Award,
} from "lucide-react";

import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { useSubmissions } from "../hooks/useSubmissions";
import { useEvents } from "../hooks/useEvents";
import { usePaymentHistory } from "@/features/payments/hooks/usePaymentHistory";

import StatCard from "@/components/dashboard/StatCard";

export default function AdminEventDashboardPage() {
  const { data } = useActiveFestival();
  const festival = data?.data;

  const { data: eventData, isLoading: eventsLoading } = useEvents();
  const { data: submissionData, isLoading: submissionsLoading } = useSubmissions();
  const { data: paymentData, isLoading: paymentsLoading } = usePaymentHistory("all");

  const events = eventData?.data || [];
  const submissions = submissionData?.data || [];
  const payments = paymentData?.data || [];

  // KPI
  const totalEvents = events.length;

  const verifiedSubmissions = submissions.filter(
    (s) => s.status === "verified" || s.status === "accepted",
  ).length;

  const paidPayments = payments.filter(
    (p) => p.status_pembayaran === "settlement",
  ).length;

  // Bar progres memakai rasio ASLI (bukan angka karangan).
  const persenSubmission = submissions.length
    ? Math.round((verifiedSubmissions / submissions.length) * 100)
    : 0;

  const persenPembayaran = payments.length
    ? Math.round((paidPayments / payments.length) * 100)
    : 0;

  return (
    <>
      <Helmet>
        <title>Dashboard Admin Event | MPJ Fest</title>
      </Helmet>

      <div className="space-y-4 sm:space-y-6">
        {/* HERO */}
        <PageHeader
          title="Dashboard Admin Event"
          description={`${festival?.nama ? `${festival.nama}. ` : ""}Kelola peserta, presensi, pembayaran, dan sertifikat event Anda.`}
        />

        {/* STATS */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          <StatCard
            title="Event Dikelola"
            value={totalEvents}
            icon={LayoutDashboard}
            tone="sky"
            description="Total event yang Anda kelola"
            loading={eventsLoading}
          />

          <StatCard
            title="Karya Diverifikasi"
            value={verifiedSubmissions}
            icon={UserCheck}
            tone="emerald"
            description="Karya yang sudah divalidasi"
            progress={persenSubmission}
            progressLabel={`${verifiedSubmissions}/${submissions.length}`}
            loading={submissionsLoading}
          />

          <StatCard
            title="Pembayaran Berhasil"
            value={paidPayments}
            icon={CreditCard}
            tone="amber"
            description="Sudah lunas"
            progress={persenPembayaran}
            progressLabel={`${paidPayments}/${payments.length}`}
            loading={paymentsLoading}
          />
        </div>

        {/* QUICK ACTION */}
        <div className="grid gap-3 md:grid-cols-2">
          <ActionCard
            title="Kelola Karya"
            description="Lihat dan kelola karya peserta"
            icon={Users}
            to="/admin-event/submissions"
          />

          <ActionCard
            title="Presensi"
            description="Validasi kehadiran peserta"
            icon={UserCheck}
            to="/admin-event/attendance"
          />

          <ActionCard
            title="Pembayaran"
            description="Verifikasi pembayaran peserta"
            icon={CreditCard}
            to="/admin-event/payments"
          />

          <ActionCard
            title="Sertifikat"
            description="Terbitkan dan kelola sertifikat"
            icon={Award}
            to="/admin-event/certificates"
          />
        </div>
      </div>
    </>
  );
}
