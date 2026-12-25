/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import { Navigate } from "react-router-dom";

const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
// Landing page di-EAGER-load (bukan lazy): halaman publik utama → FCP/LCP
// lebih cepat (tanpa round-trip chunk tambahan saat pertama kali dibuka).
import LandingPage from "@/pages/landing/LandingPage";
const KegiatanPage = lazy(() => import("@/pages/landing/FestivalInfoPages").then((m) => ({ default: m.KegiatanPage })));
const JadwalPage = lazy(() => import("@/pages/landing/FestivalInfoPages").then((m) => ({ default: m.JadwalPage })));
const PanduanPage = lazy(() => import("@/pages/landing/FestivalInfoPages").then((m) => ({ default: m.PanduanPage })));
const ArsipJuaraPage = lazy(() => import("@/pages/landing/FestivalInfoPages").then((m) => ({ default: m.ArsipJuaraPage })));
const NotFoundPage = lazy(() => import("@/pages/errors/NotFoundPage"));
import PublicLayout from "@/layouts/PublicLayout";
import GuestRoute from "@/components/common/GuestRoute";
import ProtectedRoute from "@/components/common/ProtectedRoute";
import RoleRoute from "@/components/common/RoleRoute";
const SuperAdminDashboard = lazy(() => import("@/features/super-admin/pages/DashboardPage"));
import DashboardLayout from "@/layouts/DashboardLayout";
const ClaimAccountPage = lazy(() => import("@/features/claim-account/pages/ClaimAccountPage"));
const RegisterPage = lazy(() => import("@/features/auth/pages/RegisterPage"));
const ParticipantDashboardPage = lazy(() => import("@/features/participant/pages/DashboardPage"));
const PesertaNonLombaPage = lazy(() => import("@/features/super-admin/peserta/pages/PesertaNonLombaPage"));
const TransportPage = lazy(() => import("@/features/participant/pages/TransportPage"));
const DriverPortalPage = lazy(() => import("@/features/driver/pages/DriverPortalPage"));
const EventDetailPage = lazy(() => import("@/features/event/pages/EventDetailPage"));
const PublicEventDetailPage = lazy(() =>
  import("@/features/event/pages/PublicEventDetailPage")
);
const EventsPage = lazy(() => import("@/features/event/pages/EventsPage"));
const MyEventsPage = lazy(() => import("@/features/registration/pages/MyEventsPage"));
const RegistrationDetailPage = lazy(() => import("@/features/registration/pages/RegistrationDetailPage"));
const LombaRegistrationPage = lazy(() => import("@/features/registration/pages/LombaRegistrationPage"));
const LembagaPage = lazy(() => import("@/features/institution/pages/LembagaPage"));
const MyAttendancePage = lazy(() => import("@/features/participant/pages/MyAttendancePage"));
const ReportsPage = lazy(() => import("@/features/super-admin/pages/ReportsPage"));
const MasterDataPage = lazy(() => import("@/features/super-admin/master-data/pages/MasterDataPage"));
const LogisticsPage = lazy(() => import("@/features/super-admin/logistics/pages/LogisticsPage"));
const OfflineTicketsPage = lazy(() => import("@/features/super-admin/offline-tickets/pages/OfflineTicketsPage"));
const PesantrenAdminsPage = lazy(() => import("@/features/super-admin/pages/PesantrenAdminsPage"));
const PesertaAccountsPage = lazy(() => import("@/features/super-admin/peserta/pages/PesertaAccountsPage"));
const SystemStatusPage = lazy(() => import("@/features/super-admin/system-status/pages/SystemStatusPage"));
const TrashPage = lazy(() => import("@/features/super-admin/trash/pages/TrashPage"));
const AuditLogPage = lazy(() => import("@/features/super-admin/audit-log/pages/AuditLogPage"));
const KritikSaranPage = lazy(() => import("@/features/super-admin/feedback/pages/KritikSaranPage"));
const PasswordResetsPage = lazy(() => import("@/features/super-admin/password-resets/pages/PasswordResetsPage"));
const ForgotPasswordPage = lazy(() => import("@/features/auth/pages/ForgotPasswordPage"));
const SubmissionPage = lazy(() => import("@/features/participant/pages/SubmissionPage"));
const AdminEventsPage = lazy(() => import("@/features/super-admin/admin-events/pages/AdminEventsPage"));
const SubmissionsPage = lazy(() => import("@/features/admin-event/pages/SubmissionsPage"));
const AdminEventDashboard = lazy(() => import("@/features/admin-event/pages/DashboardPage"));
const AssignEventPage = lazy(() => import("@/features/super-admin/admin-events/pages/AssignEventPage"));
const CreateAdminEventPage = lazy(() => import("@/features/super-admin/admin-events/pages/CreateAdminEventPage"));
const EditAdminEventPage = lazy(() => import("@/features/super-admin/admin-events/pages/EditAdminEventPage"));
const SubmissionDetailPage = lazy(() => import("@/features/admin-event/pages/SubmissionDetailPage"));
const FestivalListPage = lazy(() => import("@/features/super-admin/festivals/pages/FestivalListPage"));

const CreateFestivalPage = lazy(() => import("@/features/super-admin/festivals/pages/CreateFestivalPage"));

const EditFestivalPage = lazy(() => import("@/features/super-admin/festivals/pages/EditFestivalPage"));
const EventsPage2 = lazy(() => import("@/features/super-admin/events/pages/EventsPage"));
const CertificateMenuPage = lazy(() => import("@/features/super-admin/certificates/pages/CertificateMenuPage"));
const CreateEventPage = lazy(() => import("@/features/super-admin/events/pages/CreateEventPage"));
const EditEventPage = lazy(() => import("@/features/super-admin/events/pages/EditEventPage"));
const TransportManifestPage = lazy(() => import("@/features/super-admin/events/pages/TransportManifestPage"));

const TicketPage = lazy(() => import("@/features/ticket/pages/TicketPage"));
const HalaqahFormPage = lazy(() => import("@/features/halaqah/HalaqahFormPage"));
const HalaqahSetupPage = lazy(() => import("@/features/halaqah/HalaqahSetupPage"));
const AccommodationPage = lazy(() => import("@/features/halaqah/AccommodationPage"));
const EvaluationSetupPage = lazy(() => import("@/features/halaqah/EvaluationSetupPage"));
const RekapEvaluasiPage = lazy(() => import("@/features/halaqah/RekapEvaluasiPage"));
const EvaluationFormPage = lazy(() => import("@/features/halaqah/EvaluationFormPage"));
const ScanTicketPage = lazy(() => import("@/features/admin-event/pages/ScanTicketPage"));

const JudgesPage = lazy(() => import("@/features/super-admin/judges/pages/JudgesPage"));

const AssignJudgePage = lazy(() => import("@/features/super-admin/judges/pages/AssignJudgePage"));
const CreateJudgePage = lazy(() => import("@/features/super-admin/judges/pages/CreateJudgePage"));
const EditJudgePage = lazy(() => import("@/features/super-admin/judges/pages/EditJudgePage"));

const PaymentHistoryPage = lazy(() => import("@/features/payments/pages/PaymentHistoryPage"));
const PaymentSettingsPage = lazy(() => import("@/features/payments/pages/PaymentSettingsPage"));
const ProfilePage = lazy(() => import("@/features/profile/pages/ProfilePage"));
const ContactSettingsPage = lazy(() =>
  import("@/features/contacts/pages/ContactSettingsPage"),
);
const TimelineSettingsPage = lazy(() =>
  import("@/features/timeline/pages/TimelineSettingsPage"),
);
const InvoicePage = lazy(() => import("@/features/payments/pages/InvoicePage"));

const AttendancesPage = lazy(() => import("@/features/attendance/pages/AttendancesPage"));
const AttendanceDetailPage = lazy(() => import("@/features/attendance/pages/AttendanceDetailPage"));
const ContestsPage = lazy(() => import("@/features/contest/pages/ContestsPage"));
const ContestDetailPage = lazy(() => import("@/features/contest/pages/ContestDetailPage"));

const JudgeDashboard = lazy(() => import("@/features/judge/pages/JudgeDashboard"));
const JudgeSubmissionsPage = lazy(() => import("@/features/judge/pages/JudgeSubmissionsPage"));

const EventsPage3 = lazy(() => import("@/features/admin-event/pages/EventsPage"));
const EventCriteriaPage = lazy(() => import("@/features/admin-event/pages/EventCriteriaPage"));
const JudgeAssessmentPage = lazy(() => import("@/features/judge/pages/JudgeAssessmentPage"));

const VotingSetupPage = lazy(() => import("@/features/admin-event/pages/VotingSetupPage"));
const PublicVotingPage = lazy(() => import("@/features/voting/pages/PublicVotingPage"));
const OAuthCallbackPage = lazy(() => import("@/oauth/callback"));
const PublicEventPage = lazy(() => import("@/features/voting/pages/PublicEventPage"));
const VotingLeaderboardPage = lazy(() => import("@/features/admin-event/pages/VotingLeaderboardPage"));
const VotingDetailPage = lazy(() => import("@/features/admin-event/pages/VotingDetailPage"));
const CertificateSetupPage = lazy(() => import("@/features/admin-event/pages/CertificateSetupPage"));
const CertificatePage = lazy(() => import("@/features/registration/pages/CertificatePage"));
const CertificatesPage = lazy(() => import("@/features/registration/pages/CertificatesPage"));
const CertificatesPage2 = lazy(() => import("@/features/admin-event/pages/CertificatesPage"));
const CertificatePage2 = lazy(() => import("@/features/admin-event/pages/CertificatePage"));

const BundlingRegistrationPage = lazy(() => import("@/features/bundling/pages/BundlingRegistrationPage"));
const SarasehanBundlePage = lazy(() => import("@/features/registration/pages/SarasehanBundlePage"));
const MyRefundClaimsPage = lazy(() => import("@/features/refund/pages/MyRefundClaimsPage"));
const RefundClaimsAdminPage = lazy(() => import("@/features/refund/pages/RefundClaimsAdminPage"));
const BundleTiersPage = lazy(() => import("@/features/super-admin/bundling/pages/BundleTiersPage"));
const ActivityDiscountPage = lazy(() => import("@/features/super-admin/activity-discounts/pages/ActivityDiscountPage"));
const WinnerArchivePage = lazy(() => import("@/features/super-admin/winners/pages/WinnerArchivePage"));
const IdCardPage = lazy(() => import("@/features/super-admin/id-cards/pages/IdCardPage"));
const IdCardDesignPage = lazy(() => import("@/features/super-admin/id-cards/pages/IdCardDesignPage"));
const EventSessionsPage = lazy(() => import("@/features/super-admin/event-sessions/pages/EventSessionsPage"));
const RegionalReportPage = lazy(() => import("@/features/super-admin/reports/pages/RegionalReportPage"));

export const routes = [
  {
    element: <PublicLayout />,
    children: [
      {
        path: "/",
        element: <LandingPage />,
      },
      {
        path: "/festival",
        element: <Navigate replace to="/#festival" />,
      },
      { path: "/kegiatan", element: <KegiatanPage /> },
      { path: "/jadwal", element: <JadwalPage /> },
      { path: "/panduan", element: <PanduanPage /> },
      { path: "/arsip-juara", element: <ArsipJuaraPage /> },
      {
        path: "/event/:slug",
        element: <PublicEventDetailPage />,
      },
      {
        path: "/oauth/callback",
        element: <OAuthCallbackPage />,
      },
    ],
  },
  {
    element: <PublicLayout />,
    children: [
      {
        path: "/login",
        element: (
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        ),
      },
      {
        path: "/v/:slug",
        element: <PublicVotingPage />,
      },
      {
        path: "/v",
        element: <PublicEventPage />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
  {
    path: "/super-admin",

    element: (
      <ProtectedRoute>
        <RoleRoute allowedRoles={["super_admin"]}>
          <DashboardLayout />
        </RoleRoute>
      </ProtectedRoute>
    ),

    children: [
      {
        index: true,
        element: <SuperAdminDashboard />,
      },
      {
        path: "admin-pesantren",
        element: <PesantrenAdminsPage />,
      },
      {
        path: "akun-peserta",
        element: <PesertaAccountsPage />,
      },
      {
        path: "system",
        element: <SystemStatusPage />,
      },
      {
        path: "audit",
        element: <AuditLogPage />,
      },
      {
        path: "trash",
        element: <TrashPage />,
      },
      {
        path: "password-resets",
        element: <PasswordResetsPage />,
      },
      {
        path: "kritik-saran",
        element: <KritikSaranPage />,
      },
      {
        path: "admin-events",
        children: [
          {
            index: true,
            element: <AdminEventsPage />,
          },

          {
            path: "create",
            element: <CreateAdminEventPage />,
          },

          {
            path: ":id/edit",
            element: <EditAdminEventPage />,
          },

          {
            path: ":id/assign",
            element: <AssignEventPage />,
          },
        ],
      },
      {
        path: "reports",
        element: <ReportsPage />,
      },
      {
        path: "reports/regional",
        element: <RegionalReportPage />,
      },
      {
        path: "master-data",
        element: <MasterDataPage />,
      },
      {
        path: "logistics",
        element: <LogisticsPage />,
      },
      {
        path: "offline-tickets",
        element: <OfflineTicketsPage />,
      },
      {
        path: "refund-claims",
        element: <RefundClaimsAdminPage />,
      },
      {
        path: "winners",
        element: <WinnerArchivePage />,
      },
      {
        path: "id-cards",
        element: <IdCardPage />,
      },
      {
        path: "id-cards/design",
        element: <IdCardDesignPage />,
      },
      {
        path: "bundle-tiers",
        element: <BundleTiersPage />,
      },
      {
        path: "activity-discounts",
        element: <ActivityDiscountPage />,
      },
      {
        path: "event-sessions",
        element: <EventSessionsPage />,
      },
      {
        path: "attendance",
        children: [
          {
            index: true,
            element: <AttendancesPage />,
          },

          {
            path: ":eventId",
            element: <AttendanceDetailPage />,
          },
        ],
      },
      {
        path: "contests",
        children: [
          { index: true, element: <ContestsPage /> },
          { path: ":eventId", element: <ContestDetailPage /> },
        ],
      },
      {
        path: "peserta-nonlomba",
        element: <PesertaNonLombaPage />,
      },
      {
        path: "tickets/:registrationId",
        element: <TicketPage />,
      },
      {
        path: "festivals",
        children: [
          {
            index: true,
            element: <FestivalListPage />,
          },

          {
            path: "create",
            element: <CreateFestivalPage />,
          },

          {
            path: ":id/edit",
            element: <EditFestivalPage />,
          },
        ],
      },
      {
        path: "judges",
        children: [
          {
            index: true,
            element: <JudgesPage />,
          },
          {
            path: ":id/assign",
            element: <AssignJudgePage />,
          },
          {
            path: "create",

            element: <CreateJudgePage />,
          },
          {
            path: ":id/edit",

            element: <EditJudgePage />,
          },
        ],
      },

      {
        path: "events",
        children: [
          {
            index: true,
            element: <EventsPage2 />,
          },

          {
            path: "create",
            element: <CreateEventPage />,
          },

          {
            path: ":id/edit",
            element: <EditEventPage />,
          },
          {
            path: ":eventId/halaqah",
            element: <HalaqahSetupPage />,
          },
          {
            path: ":eventId/halaqah/accommodation",
            element: <AccommodationPage />,
          },
          {
            path: ":eventId/halaqah/evaluation",
            element: <EvaluationSetupPage />,
          },

          {
            path: ":eventId/transport/:addonId/:slotId",
            element: <TransportManifestPage />,
          },

          {
            path: ":eventId/certificates",
            element: <CertificateMenuPage />,
          },

          {
            path: ":eventId/certificates/:jenis",
            element: <CertificateSetupPage />,
          },

          {
            path: ":eventId/id-cards",
            element: <IdCardDesignPage />,
          },
        ],
      },
      {
        path: "payments",
        element: <PaymentHistoryPage />,
      },
      {
        path: "payments/settings",
        element: <PaymentSettingsPage />,
      },
      {
        path: "payments/:orderId",
        element: <InvoicePage />,
      },
      {
        path: "contacts",
        element: <ContactSettingsPage />,
      },
      {
        path: "timeline",
        element: <TimelineSettingsPage />,
      },
      {
        path: "profile",
        element: <ProfilePage />,
      },
    ],
  },
  {
    path: "/sopir",
    element: (
      <ProtectedRoute>
        <DriverPortalPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin-event",

    element: (
      <ProtectedRoute>
        <RoleRoute allowedRoles={["admin_event", "super_admin"]}>
          <DashboardLayout />
        </RoleRoute>
      </ProtectedRoute>
    ),

    children: [
      {
        index: true,
        element: <AdminEventDashboard />,
      },

      {
        path: "submissions",

        element: <SubmissionsPage />,
      },
      {
        path: "submissions/:id",
        element: <SubmissionDetailPage />,
      },
      {
        path: "scan",
        element: <ScanTicketPage />,
      },
      {
        path: "events",

        children: [
          {
            index: true,

            element: <EventsPage3 />,
          },

          {
            path: ":eventId/criteria",

            element: <EventCriteriaPage />,
          },

          {
            path: ":eventId/voting",
            element: <VotingSetupPage />,
          },
          {
            path: ":eventId/voting-detail",
            element: <VotingDetailPage />,
          },
          {
            path: ":eventId/leaderboard",

            element: <VotingLeaderboardPage />,
          },
          {
            path: ":eventId/certificates",

            element: <CertificateSetupPage />,
          },
          {
            path: ":eventId/id-cards",

            element: <IdCardDesignPage />,
          },
        ],
      },
      {
        path: "reports",
        element: <ReportsPage />,
      },
      {
        path: "reports/regional",
        element: <RegionalReportPage />,
      },
      {
        path: "logistics",
        element: <LogisticsPage />,
      },
      {
        path: "rekap-evaluasi",
        element: <RekapEvaluasiPage />,
      },
      {
        path: "refund-claims",
        element: <RefundClaimsAdminPage />,
      },
      {
        path: "bundle-tiers",
        element: <BundleTiersPage />,
      },
      {
        path: "activity-discounts",
        element: <ActivityDiscountPage />,
      },
      {
        path: "event-sessions",
        element: <EventSessionsPage />,
      },
      {
        path: "attendance",
        children: [
          {
            index: true,
            element: <AttendancesPage />,
          },

          {
            path: ":eventId",
            element: <AttendanceDetailPage />,
          },
        ],
      },
      {
        path: "contests",
        children: [
          { index: true, element: <ContestsPage /> },
          { path: ":eventId", element: <ContestDetailPage /> },
        ],
      },
      {
        path: "peserta-nonlomba",
        element: <PesertaNonLombaPage />,
      },
      {
        path: "payments",
        element: <PaymentHistoryPage />,
      },
      {
        path: "payments/:orderId",
        element: <InvoicePage />,
      },
      {
        path: "certificates",
        element: <CertificatesPage2 />,
      },
      {
        path: "certificates/:eventId",
        element: <CertificatePage2 />,
      },
      {
        path: "profile",
        element: <ProfilePage />,
      },
    ],
  },
  {
    path: "/klaim-akun",
    element: (
      <GuestRoute>
        <ClaimAccountPage />
      </GuestRoute>
    ),
  },
  {
    path: "/register",
    element: (
      <GuestRoute>
        <RegisterPage />
      </GuestRoute>
    ),
  },
  {
    path: "/lupa-sandi",
    element: (
      <GuestRoute>
        <ForgotPasswordPage />
      </GuestRoute>
    ),
  },
  {
    path: "/participant",

    element: (
      <ProtectedRoute>
        <RoleRoute allowedRoles={["peserta"]}>
          <DashboardLayout />
        </RoleRoute>
      </ProtectedRoute>
    ),

    children: [
      {
        index: true,
        element: <ParticipantDashboardPage />,
      },
      {
        path: "events",
        element: <EventsPage />,
      },

      {
        path: "events/:id",
        element: <EventDetailPage />,
      },
      {
        path: "my-events",
        element: <MyEventsPage />,
      },
      {
        path: "minta-didaftarkan",
        element: <Navigate replace to="/participant/events" />,
      },
      {
        path: "kehadiran",
        element: <MyAttendancePage />,
      },

      {
        path: "transport",
        element: <TransportPage />,
      },

      {
        path: "scan-tiket",
        element: <ScanTicketPage />,
      },
      {
        path: "logistics",
        element: <LogisticsPage />,
      },
      {
        path: "rekap-evaluasi",
        element: <RekapEvaluasiPage />,
      },

      {
        path: "daftar-lomba/:eventId",
        element: <LombaRegistrationPage />,
      },

      {
        path: "bundling",
        element: <BundlingRegistrationPage />,
      },

      {
        path: "paket-sarasehan",
        element: <SarasehanBundlePage />,
      },

      {
        path: "klaim-dana",
        element: <MyRefundClaimsPage />,
      },

      {
        path: "lembaga",
        element: <LembagaPage />,
      },
      {
        path: "registrations/:id",

        element: <RegistrationDetailPage />,
      },
      {
        path: "submissions/:registrationId",
        element: <SubmissionPage />,
      },
      {
        path: "tickets/:registrationId",
        element: <TicketPage />,
      },
      {
        path: "registrations/:registrationId/halaqah",
        element: <HalaqahFormPage />,
      },
      {
        path: "registrations/:registrationId/halaqah/evaluation",
        element: <EvaluationFormPage />,
      },
      {
        path: "payments",
        element: <PaymentHistoryPage />,
      },
      {
        path: "payments/:orderId",
        element: <InvoicePage />,
      },
      {
        path: "certificates",
        element: <CertificatesPage />,
      },
      {
        path: "certificates/:registrationId",
        element: <CertificatePage />,
      },
      {
        path: "profile",
        element: <ProfilePage />,
      },
    ],
  },
  {
    path: "/judge",

    element: (
      <ProtectedRoute>
        <RoleRoute allowedRoles={["juri"]}>
          <DashboardLayout />
        </RoleRoute>
      </ProtectedRoute>
    ),

    children: [
      {
        index: true,
        element: <JudgeDashboard />,
      },

      {
        path: "submission",
        element: <JudgeSubmissionsPage />,
      },
      {
        path: "submission/:submissionId",
        element: <JudgeAssessmentPage />,
      },
      {
        path: "profile",
        element: <ProfilePage />,
      },
    ],
  },
];
