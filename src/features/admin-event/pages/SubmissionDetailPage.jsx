import { useRef, useState } from "react";
import {
  useSearchParams,
  useParams,
  useNavigate,
}
 from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSubmission } from "../hooks/useSubmission";
import { useVerifySubmission } from "../hooks/useVerifySubmission";
import { useRejectSubmission } from "../hooks/useRejectSubmission";
import { useUnverifySubmission } from "../hooks/useUnverifySubmission";
import { useDeleteSubmission } from "../hooks/useDeleteSubmission";
import { uploadSubmissionCover, downloadSubmissionCover } from "../api/submissionsApi";
import LoadingState from "@/components/shared/LoadingState";
import {
  FileText,
  User,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Link,
  ImageOff,
  RotateCcw,
  Trash2,
  ImagePlus,
  Download,
} from "lucide-react";

export default function SubmissionDetailPage() {
const { id } = useParams();

const [searchParams] =
useSearchParams();

const festivalId =
searchParams.get(
  "festival_id"
);

const eventId =
searchParams.get(
  "event_id"
);

const {
  data,
  isLoading,
  refetch,
} = useSubmission(
  id,
  festivalId,
  eventId
);

  const queryClient = useQueryClient();
  const verifyMutation = useVerifySubmission();
  const rejectMutation = useRejectSubmission();
  const unverifyMutation = useUnverifySubmission();
  const deleteMutation = useDeleteSubmission();
  const [menggantiSampul, setMenggantiSampul] = useState(false);
  const [mengunduhSampul, setMengunduhSampul] = useState(false);
  const inputSampul = useRef(null);

  // Ganti sampul tanpa menyentuh judul/deskripsi/tautan karya.
  const gantiSampul = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setMenggantiSampul(true);

    try {
      const formData = new FormData();
      formData.append("file_karya", file);

      await uploadSubmissionCover(id, formData);
      toast.success("Sampul karya diperbarui.");
      refetch();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Gagal mengganti sampul karya."
      );
    } finally {
      setMenggantiSampul(false);
      if (inputSampul.current) inputSampul.current.value = "";
    }
  };
  const navigate = useNavigate();

  if (isLoading) {
    return <LoadingState label="Memuat karya…" />;
  }

  const submission = data?.data;

  const isImage = submission?.file_url
    ?.toLowerCase()
    ?.match(/\.(jpg|jpeg|png|gif|webp)$/i);

  const baseFileUrl = submission?.file_url
    ? `${String(import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "")}/${
        submission.file_url
      }`
    : null;

  // Unduh sampul lewat endpoint API (ber-CORS) agar nama berkas & unduhan
  // langsung tersimpan meski berada di domain berbeda dengan penyimpanan.
  const unduhSampul = async () => {
    if (!submission?.id || !submission?.file_url) return;

    setMengunduhSampul(true);

    try {
      const res = await downloadSubmissionCover(submission.id);
      const tipe = String(res.headers?.["content-type"] || "image/jpeg");
      const ext = (tipe.split("/")[1] || "jpg").split(";")[0].replace("jpeg", "jpg");
      const slug =
        String(submission?.judul_karya || "karya")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 60) || "karya";
      const blobUrl = URL.createObjectURL(res.data);
      const tautan = document.createElement("a");
      tautan.href = blobUrl;
      tautan.download = `sampul-${submission.id}-${slug}.${ext}`;
      document.body.appendChild(tautan);
      tautan.click();
      tautan.remove();
      URL.revokeObjectURL(blobUrl);
      toast.success("Sampul karya diunduh.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Gagal mengunduh sampul karya. Coba lagi."
      );
    } finally {
      setMengunduhSampul(false);
    }
  };

  const statusConfig = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    verified: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    rejected: "bg-red-50 text-red-700 ring-red-200",
  };

  const statusLabel = submission?.status || "pending";

  const verify = async () => {
    try {
      await verifyMutation.mutateAsync(id);

      toast.success("Karya berhasil diverifikasi");

      await refetch();
      queryClient.invalidateQueries({ queryKey: ["submissions"] });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Gagal memverifikasi karya"
      );
    }
  };

  // Batalkan verifikasi: karya kembali ke antrean (pending), bukan ditolak.
  const batalkanVerifikasi = async () => {
    if (
      !window.confirm(
        "Batalkan verifikasi karya ini? Karya kembali ke antrean Menunggu dan bisa diperiksa ulang.",
      )
    ) {
      return;
    }

    try {
      await unverifyMutation.mutateAsync(id);

      toast.success("Verifikasi dibatalkan — karya kembali ke antrean");

      await refetch();
      queryClient.invalidateQueries({ queryKey: ["submissions"] });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Gagal membatalkan verifikasi",
      );
    }
  };

  // Hapus karya permanen: dipakai untuk karya kembar / salah unggah.
  const hapusKarya = async () => {
    if (
      !window.confirm(
        "Hapus karya ini? Data karya dan suara yang sudah masuk akan hilang permanen.",
      )
    ) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);

      toast.success("Karya dihapus");

      queryClient.invalidateQueries({ queryKey: ["submissions"] });

      const query = [];

      if (festivalId) query.push(`festival_id=${festivalId}`);
      if (eventId) query.push(`event_id=${eventId}`);

      navigate(
        `/admin-event/submissions${query.length ? "?" + query.join("&") : ""}`,
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal menghapus karya");
    }
  };

  const reject = async () => {
    try {
      await rejectMutation.mutateAsync(id);

      toast.success("Karya ditolak");

      await refetch();
      queryClient.invalidateQueries({ queryKey: ["submissions"] });
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal menolak karya");
    }
  };

  return (
    <div className="space-y-8">

      {/* HEADER */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 ">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative flex items-start justify-between gap-6">

          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Sparkles size={12} />
              Submission Review
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Detail Karya Peserta
            </h1>

            <p className="mt-2 text-slate-500 text-sm">
              Review, validasi, dan keputusan final submission
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <span
              className={`px-4 py-1 rounded-full text-xs font-semibold ring-1 ${statusConfig[statusLabel]}`}
            >
              {statusLabel}
            </span>

            <p className="text-xs text-slate-400">
              Submission ID: {id}
            </p>
          </div>

        </div>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT */}
        <div className="xl:col-span-2 space-y-6">

          {/* USER INFO */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 ">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <User size={16} />
              Informasi Peserta
            </h2>

            <div className="mt-5 grid sm:grid-cols-2 gap-6 text-sm">

              <div>
                <p className="text-slate-400 text-xs">Nama</p>
                <p className="font-semibold text-slate-900">
                  {submission?.registration?.user?.nama}
                </p>
              </div>

              <div>
                <p className="text-slate-400 text-xs">Email</p>
                <p className="font-semibold text-slate-900">
                  {submission?.registration?.user?.email}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-slate-400 text-xs">Event</p>
                <p className="font-semibold text-slate-900">
                  {submission?.registration?.event?.nama}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-slate-400 text-xs">Link Drive</p>

                {submission?.link_drive ? (
                  <a
                    href={submission.link_drive}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-emerald-600 font-semibold hover:underline"
                  >
                    <Link size={14} />
                    Buka Google Drive
                  </a>
                ) : (
                  <p className="text-slate-400 text-sm">
                    Tidak tersedia
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* WORK */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6  space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <FileText size={16} />
              Detail Karya
            </h2>

            <div>
              <p className="text-slate-400 text-xs">Judul</p>
              <p className="font-semibold text-slate-900 text-lg">
                {submission?.judul_karya}
              </p>
            </div>

            <div>
              <p className="text-slate-400 text-xs">Deskripsi</p>
              <p className="text-slate-600 leading-relaxed text-sm">
                {submission?.deskripsi_karya}
              </p>
            </div>
          </div>

          {/* FILE VIEWER (UPGRADED FEEL) */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6  space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Preview Sampul
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={unduhSampul}
                  disabled={!submission?.file_url || mengunduhSampul}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                >
                  <Download size={14} />
                  {mengunduhSampul ? "Mengunduh…" : "Unduh sampul"}
                </button>

                <button
                  type="button"
                  onClick={() => inputSampul.current?.click()}
                  disabled={menggantiSampul}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  <ImagePlus size={14} />
                  {menggantiSampul ? "Mengunggah…" : "Ganti sampul"}
                </button>
              </div>

              <input
                ref={inputSampul}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={gantiSampul}
                className="hidden"
              />
            </div>

            {baseFileUrl ? (
              isImage ? (
                <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
                  <img
                    src={baseFileUrl}
                    alt={submission?.judul_karya}
                    className="w-full max-h-[420px] object-contain"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <ImageOff size={16} />
                  Preview tidak tersedia untuk file ini
                </div>
              )
            ) : (
              <div className="text-sm text-slate-500">
                Tidak ada file yang diunggah
              </div>
            )}

            {baseFileUrl && (
              <a
                href={baseFileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
              >
                <ExternalLink size={16} />
                Open Full Asset
              </a>
            )}

          </div>

        </div>

        {/* RIGHT ACTION PANEL */}
        <div className="space-y-6">

          <div className="rounded-3xl border border-slate-200 bg-white p-6  space-y-4 sticky top-6">

            <h3 className="font-semibold text-slate-900">
              Decision Panel
            </h3>

            <p className="text-sm text-slate-500">
              Finalisasi status submission
            </p>

            {submission?.status === "pending" ? (
              <div className="space-y-3 pt-2">

                <button
                  onClick={verify}
                  disabled={verifyMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 text-white font-semibold hover:bg-emerald-600 disabled:opacity-50 transition"
                >
                  <CheckCircle2 size={16} />
                  Approve
                </button>

                <button
                  onClick={reject}
                  disabled={rejectMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-red-500 text-white font-semibold hover:bg-red-600 disabled:opacity-50 transition"
                >
                  <XCircle size={16} />
                  Reject
                </button>

                <button
                  onClick={hapusKarya}
                  disabled={deleteMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-red-200 bg-white text-red-600 font-semibold hover:bg-red-50 disabled:opacity-50 transition"
                >
                  <Trash2 size={16} />
                  {deleteMutation.isPending ? "Menghapus…" : "Hapus Karya"}
                </button>

              </div>
            ) : (
              <div className="space-y-3 pt-2">
                {submission?.status === "verified" && (
                  <button
                    onClick={batalkanVerifikasi}
                    disabled={unverifyMutation.isPending}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-amber-300 bg-amber-50 text-amber-700 font-semibold hover:bg-amber-100 disabled:opacity-50 transition"
                  >
                    <RotateCcw size={16} />
                    {unverifyMutation.isPending
                      ? "Membatalkan…"
                      : "Batalkan Verifikasi"}
                  </button>
                )}

                <button
                  onClick={reject}
                  disabled={rejectMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-red-500 text-white font-semibold hover:bg-red-600 disabled:opacity-50 transition"
                >
                  <XCircle size={16} />
                  Reject
                </button>

                <button
                  onClick={hapusKarya}
                  disabled={deleteMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-red-200 bg-white text-red-600 font-semibold hover:bg-red-50 disabled:opacity-50 transition"
                >
                  <Trash2 size={16} />
                  {deleteMutation.isPending ? "Menghapus…" : "Hapus Karya"}
                </button>

                <p className="text-xs text-slate-400">
                  Batalkan Verifikasi = karya kembali ke antrean Menunggu.
                  Reject = karya dinyatakan ditolak.
                  Hapus Karya = data karya dan suaranya dibuang permanen
                  (dipakai untuk karya kembar).
                </p>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}