import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Download, Medal } from "lucide-react";
import { useAdminCertificateDetail } from "../hooks/useAdminCertificates";
import CertificateSheet from "@/components/shared/CertificateSheet";

export default function AdminCertificatePage() {
  const { eventId } = useParams();

  const { data, isLoading, error } = useAdminCertificateDetail(eventId);

  const apiUrl = import.meta.env.VITE_API_URL;
  const baseUrl = apiUrl.replace(/\/api\/?$/, "");

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200 border-t-emerald-500" />
          <p className="text-sm text-slate-500">Menyiapkan sertifikat…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <Medal size={36} className="mx-auto text-red-400" />
        <p className="mt-4 font-semibold text-red-700">
          {error.response?.data?.message ||
            "Sertifikat belum dibuat untuk Anda."}
        </p>
        <Link
          to="/admin-event/certificates"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-red-600 ring-1 ring-red-200 transition hover:bg-red-100"
        >
          <ArrowLeft size={16} />
          Kembali
        </Link>
      </div>
    );
  }

  const cert = data ?? {};

  const config = cert?.sertifikat_config ?? {};

  const jenisLabel =
    cert?.jenis === "juri" ? "Juri" : cert?.jenis === "panitia" ? "Panitia" : "Peserta";

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto w-full max-w-[1123px]">
        {/* TOOLBAR */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div>
            <Link
              to="/admin-event/certificates"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-green-700"
            >
              <ArrowLeft size={16} />
              Kembali ke Sertifikat Saya
            </Link>
            <h1 className="mt-2 text-2xl font-black text-slate-900">
              Sertifikat {cert.event_name}
            </h1>
          </div>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-green-600 to-lime-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]"
          >
            <Download size={17} />
            Unduh Sertifikat (PDF)
          </button>
        </div>

        <CertificateSheet
          recipientName={cert.recipient_name || "-"}
          nomor={cert.nomor_sertifikat || "-"}
          eventName={cert.event_name}
          roleLabel={jenisLabel}
          config={config}
          baseUrl={baseUrl}
        />
      </div>
    </div>
  );
}
