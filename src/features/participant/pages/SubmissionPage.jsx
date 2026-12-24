import { useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, CalendarClock, Layers } from "lucide-react";

import { useSubmission } from "../hooks/useSubmission";
import { useUploadSubmission } from "../hooks/useUploadSubmission";

import InfoCard from "../components/submission/InfoCard";
import StatusBadge from "../components/submission/StatusBadge";
import SubmissionForm from "../components/submission/SubmissionForm";

import LoadingState from "@/components/shared/LoadingState";

const formatTanggal = (iso) =>
  iso
    ? new Date(iso).toLocaleString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

const STATUS_CONFIG = {
  pending: {
    text: "Menunggu Verifikasi",
    className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  },
  verified: {
    text: "Terverifikasi",
    className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  },
  rejected: {
    text: "Ditolak",
    className: "bg-red-50 text-red-700 ring-1 ring-red-200",
  },
};

export default function SubmissionPage() {
  const { registrationId } = useParams();

  const { data, isLoading, isError, refetch } =
    useSubmission(registrationId);

  const uploadMutation = useUploadSubmission();

  // id karya yang sedang direvisi / null saat menambah karya baru
  const [editingId, setEditingId] = useState(null);
  const [adding, setAdding] = useState(false);

  if (isLoading) {
    return <LoadingState bentuk="kartu" label="Memuat karya…" />;
  }

  if (isError || !data) {
    return (
      <div className="max-w-4xl mx-auto py-10 text-center text-red-500">
        Gagal memuat data
      </div>
    );
  }

  const registration = data?.data?.registration;
  const submissions = data?.data?.submissions || [];
  const maxKarya = data?.data?.max_karya ?? null;
  const keteranganKarya =
    data?.data?.keterangan_karya ||
    "Tidak ada batasan karya tiap pesantren.";

  const eventDeadline = registration?.event?.waktu_selesai;
  const isSubmissionOpen =
    Boolean(eventDeadline) && new Date(eventDeadline).getTime() >= Date.now();

  const batasTercapai = maxKarya !== null && submissions.length >= maxKarya;
  const bisaTambah = isSubmissionOpen && !batasTercapai;

  const selesai = () => {
    setAdding(false);
    setEditingId(null);
    refetch();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-2xl overflow-hidden">
        {/* HEADER */}
        <div className="p-6 md:p-8 border-b border-slate-100">
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">
            Detail Karya
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {submissions.length > 0
              ? `${submissions.length} karya terkirim${maxKarya ? ` dari maksimal ${maxKarya}` : ""}.`
              : "Belum ada karya terkirim."}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <Layers size={18} className="mt-0.5 shrink-0 text-emerald-600" />
              <span>{keteranganKarya}</span>
            </div>

            <div className="flex items-start gap-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <CalendarClock
                size={18}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
              <span>
                Pengumpulan karya tutup{" "}
                <strong>{formatTanggal(eventDeadline) || "-"}</strong>.
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          {/* INFO EVENT */}
          <div className="grid md:grid-cols-2 gap-5 mb-6">
            <InfoCard label="Event" value={registration?.event?.nama} />
            <InfoCard label="Kategori" value={registration?.event?.kategori} />
          </div>

          {/* DAFTAR KARYA */}
          {submissions.length > 0 && (
            <div className="space-y-4">
              {submissions.map((item, index) => {
                const isEditing = editingId === item.id;
                const status = item.status;
                const bisaRevisi =
                  isSubmissionOpen &&
                  (status === "pending" || status === "rejected");

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Karya {index + 1}
                        </p>
                        <h2 className="mt-1 text-lg font-semibold text-slate-900">
                          {item.judul_karya}
                        </h2>
                        <p className="mt-1 text-slate-600">
                          {item.deskripsi_karya || "Belum ada deskripsi"}
                        </p>
                      </div>

                      <StatusBadge
                        statusConfig={STATUS_CONFIG}
                        status={status}
                      />
                    </div>

                    {status === "verified" && (
                      <p className="mt-4 text-sm text-emerald-600">
                        Karya sudah terverifikasi dan terkunci.
                      </p>
                    )}

                    {bisaRevisi && !isEditing && (
                      <button
                        type="button"
                        onClick={() => {
                          setAdding(false);
                          setEditingId(item.id);
                        }}
                        className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700"
                      >
                        Revisi Karya
                      </button>
                    )}

                    {bisaRevisi && isEditing && (
                      <div className="mt-6 border-t border-slate-100 pt-6">
                        <SubmissionForm
                          registrationId={registrationId}
                          submissionId={item.id}
                          uploadMutation={uploadMutation}
                          refetch={selesai}
                          initialData={item}
                          isRevisi
                          onCancel={() => setEditingId(null)}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAMBAH KARYA */}
          {adding && isSubmissionOpen && (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
              <SubmissionForm
                registrationId={registrationId}
                uploadMutation={uploadMutation}
                refetch={selesai}
                onCancel={() => setAdding(false)}
              />
            </div>
          )}

          {bisaTambah && !adding && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setAdding(true);
              }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/40 py-4 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
            >
              <Plus size={18} />
              Tambah Karya
            </button>
          )}

          {batasTercapai && isSubmissionOpen && (
            <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Batas karya untuk event ini sudah tercapai. Perbarui karya yang
              sudah ada bila ingin menggantinya.
            </p>
          )}

          {/* PENGUMPULAN TUTUP */}
          {!isSubmissionOpen && (
            <div className="mt-6 text-center text-sm text-slate-500">
              Pengumpulan karya sudah ditutup.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
