import { Link } from "react-router-dom";
import {
  Medal,
  ArrowRight,
  Ticket,
  Clock3,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { useMyCertificates } from "../hooks/useMyCertificate";
import LoadingState from "@/components/shared/LoadingState";
import PageHeader from "@/components/shared/PageHeader";

export default function CertificatesPage() {
  const { data, isLoading } = useMyCertificates();

  if (isLoading) {
    return <LoadingState bentuk="kartu" label="Menyiapkan sertifikat…" />;
  }

  if (!data?.length) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <PageHeader
          title="Sertifikat Saya"
          description="Daftar sertifikat yang tersedia untuk akun Anda."
        />

        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <Ticket size={40} className="mx-auto text-slate-500" />

          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            Belum ada sertifikat
          </h3>

          <p className="mt-1 text-slate-500">
            Sertifikat yang tersedia akan muncul di sini
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <PageHeader
        title="Sertifikat Saya"
        description="Daftar sertifikat yang tersedia untuk akun Anda."
      />

      {/* List */}
      {/* List */}
      <div className="space-y-4">
        {data.map((item) => {
          const isReady = item.status === "ready";

          return (
            <div
              key={item.registration_id}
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
                      <p className="text-sm text-slate-500">
                        {item.peserta ? `Untuk: ${item.peserta}` : "Sertifikat event"}
                        {item.lembaga ? ` · ${item.lembaga}` : ""}
                      </p>
                    </div>
                  </div>
                  {/* Status */}
                  {item.status === "ready" && (
                    <div className="flex items-center gap-2 text-sm text-emerald-600">
                      <CheckCircle2 size={16} />
                      <span>Sertifikat tersedia</span>
                    </div>
                  )}

                  {item.status === "pending" && (
                    <div className="flex items-center gap-2 text-sm text-yellow-600">
                      <Clock3 size={16} />
                      <span>Sedang diproses</span>
                    </div>
                  )}

                  {item.status !== "ready" && item.status !== "pending" && (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                      <XCircle size={16} />
                      <span>Belum tersedia</span>
                    </div>
                  )}
                </div>

                {/* Right */}
                <div className="flex flex-col items-start gap-3 lg:items-end">
                  {isReady ? (
                    <Link
                      to={`/participant/certificates/${item.registration_id}`}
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
                  ) : (
                    <button
                      disabled
                      className="
                  rounded-xl
                  bg-slate-100
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-slate-500
                  cursor-not-allowed
                "
                    >
                      Tidak Tersedia
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
