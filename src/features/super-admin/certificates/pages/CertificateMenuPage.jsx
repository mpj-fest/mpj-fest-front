import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Medal, Users, UserCog, Award } from "lucide-react";

const JENIS_MENU = [
  {
    jenis: "peserta",
    icon: Users,
    title: "Sertifikat Peserta",
    desc: "Untuk peserta lomba & non-lomba yang memenuhi syarat.",
    tint: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  },
  {
    jenis: "panitia",
    icon: UserCog,
    title: "Sertifikat Panitia",
    desc: "Untuk admin event yang ditugaskan mengelola event ini.",
    tint: "bg-amber-50 text-amber-600 ring-amber-100",
  },
  {
    jenis: "juri",
    icon: Medal,
    title: "Sertifikat Juri",
    desc: "Untuk juri yang bertugas menilai event ini.",
    tint: "bg-violet-50 text-violet-600 ring-violet-100",
  },
];

export default function CertificateMenuPage() {
  const { eventId } = useParams();
  const location = useLocation();
  const eventName = location.state?.eventName || `Event #${eventId}`;

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <Link
            to="/super-admin/events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-green-700"
          >
            <ArrowLeft size={16} />
            Kembali ke Event
          </Link>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Pengaturan Sertifikat
          </h1>

          <p className="mt-2 text-slate-500">
            Pilih jenis sertifikat yang ingin diatur untuk{" "}
            <b className="text-slate-700">{eventName}</b>.
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {JENIS_MENU.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.jenis}
              to={`/super-admin/events/${eventId}/certificates/${item.jenis}`}
              className="group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-xl"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 ${item.tint}`}
                >
                  <Icon size={26} />
                </div>

                <ArrowRight
                  size={18}
                  className="text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-green-600"
                />
              </div>

              <h3 className="mt-6 text-lg font-black text-slate-900">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {item.desc}
              </p>

              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 transition group-hover:bg-green-100 group-hover:text-green-700">
                <Award size={13} />
                Atur Template
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
