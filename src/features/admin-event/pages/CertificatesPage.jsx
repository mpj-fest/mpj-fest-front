import { Link } from "react-router-dom";
import {
  Medal,
  Ticket,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import { useAdminCertificates } from "../hooks/useAdminCertificates";
import LoadingState from "@/components/shared/LoadingState";
import PageHeader from "@/components/shared/PageHeader";

export default function CertificatesPage() {
  const { data, loading } = useAdminCertificates();

  if (loading) {
    return <LoadingState bentuk="kartu" label="Menyiapkan sertifikat…" />;
  }

  if (!data?.length) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <PageHeader
          title="Sertifikat Event"
          description="Kelola sertifikat untuk seluruh event Anda."
        />

        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <Ticket size={40} className="mx-auto text-slate-500" />

          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            Belum ada sertifikat
          </h3>

          <p className="mt-1 text-slate-500">
            Data sertifikat akan muncul di sini
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <PageHeader
        title="Sertifikat Event"
        description="Kelola sertifikat untuk seluruh event Anda."
      />

      {/* List */}
      <div className="space-y-4">
        {data.map((item) => (
          <div
            key={item.event_id}
            className="
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-5
            "
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              {/* Left */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex
                      h-12
                      w-12
                      items-center
                      justify-center
                      rounded-2xl
                      bg-emerald-50
                    "
                  >
                    <Medal size={22} className="text-emerald-600" />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {item.event_name}
                    </h3>

                    <p className="text-sm text-slate-500">Event Certificate</p>
                  </div>
                </div>

                {item.nomor_sertifikat && (
                  <div className="text-sm text-slate-500">
                    Nomor Sertifikat:
                    <span className="ml-2 font-medium text-slate-700">
                      {item.nomor_sertifikat}
                    </span>
                  </div>
                )}
              </div>

              {/* Right */}
              <div className="flex flex-col items-start gap-3 lg:items-end">
                <Link
                  to={`/admin-event/certificates/${item.event_id}`}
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
                   
                    hover:from-[#2a7d4b]
                    hover:to-[#2a7d4bcc]
                  "
                >
                  Lihat Sertifikat
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
