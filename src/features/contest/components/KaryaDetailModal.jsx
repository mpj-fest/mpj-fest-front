import { useState } from "react";
import { simpanLinkVote } from "@/features/admin-event/api/submissionsApi";
import {
  Loader2,
  Link2,
  X,
  ExternalLink,
  FileText,
  Award,
  Calendar,
  Building2,
  Mail,
  Phone,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  Star,
} from "lucide-react";

const STATUS_BADGE = {
  verified: {
    label: "Terverifikasi",
    cls: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    icon: CheckCircle2,
  },
  pending: {
    label: "Menunggu Verifikasi",
    cls: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    icon: Clock,
  },
  rejected: {
    label: "Ditolak",
    cls: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    icon: AlertCircle,
  },
};

export default function KaryaDetailModal({ isOpen, onClose, participant, eventName }) {
  if (!isOpen || !participant) return null;

  const statusInfo = STATUS_BADGE[participant.karya_status] || {
    label: participant.karya_status || "Belum Ada Karya",
    cls: "bg-slate-100 text-slate-600",
    icon: HelpCircle,
  };
  const StatusIcon = statusInfo.icon;

  const isImageUrl = (url) => {
    if (!url) return false;
    return /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header Modal */}
        <div className="relative border-b border-slate-100 bg-gradient-to-br from-emerald-50 via-white to-white px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/70 px-3 py-1 text-xs font-semibold text-emerald-800">
                <Award size={12} />
                Detail Karya Lomba
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                {participant.karya_judul || "Karya Belum Dikirim"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {eventName} • {participant.peserta}
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-600 transition"
              aria-label="Tutup"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Konten Modal */}
        <div className="max-h-[75vh] overflow-y-auto px-6 py-6 space-y-6">
          {/* Status & Nilai Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Status Karya
              </span>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusInfo.cls}`}
                >
                  <StatusIcon size={14} />
                  {statusInfo.label}
                </span>
              </div>
              {participant.karya_kirim && (
                <p className="mt-2 text-xs text-slate-500 flex items-center gap-1">
                  <Calendar size={12} /> Dikirim: {new Date(participant.karya_kirim).toLocaleString("id-ID")}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Penilaian Juri
              </span>
              <div className="mt-2 flex items-center gap-2">
                <Star size={18} className="text-amber-500 fill-amber-500" />
                <span className="text-xl font-bold text-slate-900">
                  {participant.nilai_rata !== null && participant.nilai_rata !== undefined
                    ? participant.nilai_rata
                    : participant.nilai_sementara !== null && participant.nilai_sementara !== undefined
                      ? `Sementara ${participant.nilai_sementara}`
                      : "Belum dinilai"}
                </span>
                <span className="text-xs text-slate-500">
                  ({participant.juri_terkunci ?? participant.jumlah_juri ?? 0}/{participant.juri_total ?? participant.jumlah_juri ?? 0} juri)
                </span>
              </div>
            </div>
          </div>

          {/* Deskripsi Karya */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <FileText size={14} /> Deskripsi Karya
            </h3>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {participant.karya_deskripsi || "Tidak ada deskripsi yang disertakan oleh peserta."}
            </div>
          </div>

          {/* Tautan Berkas / Link Drive */}
          {participant.karya_link ? (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Tautan / Berkas Karya
              </h3>
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="truncate text-xs font-mono text-emerald-900 max-w-md">
                  {participant.karya_link}
                </div>
                <a
                  href={participant.karya_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition shrink-0"
                >
                  <ExternalLink size={14} /> Buka Karya
                </a>
              </div>

              {/* Preview jika gambar */}
              {isImageUrl(participant.karya_link) && (
                <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 max-h-80 bg-slate-50 flex items-center justify-center">
                  <img
                    src={participant.karya_link}
                    alt={participant.karya_judul || "Preview Karya"}
                    className="max-h-80 w-auto object-contain"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
              Belum ada tautan atau file karya yang dilampirkan.
            </div>
          )}

          {/* Tautan khusus halaman voting — dipasang manual oleh panitia. */}
          {participant.submission_id && (
            <LinkVoteEditor
              submissionId={participant.submission_id}
              awal={participant.karya_link_vote}
            />
          )}

          {/* Data Peserta & Lembaga */}
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Informasi Peserta & Lembaga
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Building2 size={14} className="text-slate-500 shrink-0" />
                <span className="truncate">
                  {participant.lembaga || "-"} {participant.nip ? `(${participant.nip})` : ""}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-slate-500 shrink-0" />
                <span className="truncate">{participant.email || "-"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-slate-500 shrink-0" />
                <span>{participant.whatsapp || "-"}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-500">Status Bayar:</span>
                <span
                  className={`capitalize px-2 py-0.5 rounded-full font-medium ${
                    ["settlement", "success"].includes(participant.status_pembayaran)
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {participant.status_pembayaran === "settlement"
                    ? "Lunas"
                    : participant.status_pembayaran || "-"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Pengaturan tautan karya untuk halaman voting. Terpisah dari berkas
 * unggahan peserta: panitia menentukan sendiri alamat yang dibuka pemilih.
 */
function LinkVoteEditor({ submissionId, awal }) {
  const [url, setUrl] = useState(awal || "");
  const [simpan, setSimpan] = useState(false);
  const [pesan, setPesan] = useState(null);

  const kirim = async () => {
    setSimpan(true);
    setPesan(null);

    try {
      const hasil = await simpanLinkVote(submissionId, url.trim());

      setPesan({ ok: true, teks: hasil?.message || "Tautan vote disimpan." });
    } catch (err) {
      setPesan({
        ok: false,
        teks:
          err?.response?.data?.message ||
          "Tautan gagal disimpan. Coba lagi.",
      });
    } finally {
      setSimpan(false);
    }
  };

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
        <Link2 size={14} /> Link Karya di Halaman Voting
      </h3>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3">
        <p className="text-xs text-slate-500">
          Tautan ini yang dibuka pemilih saat voting. Kosongkan bila karya
          belum siap ditampilkan.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input aria-label="Tautan karya"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://drive.google.com/…"
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={kirim}
            disabled={simpan}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {simpan ? <Loader2 size={14} className="animate-spin" /> : null}
            {simpan ? "Menyimpan…" : "Simpan"}
          </button>
        </div>
        {pesan && (
          <p
            className={`text-xs font-medium ${
              pesan.ok ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {pesan.teks}
          </p>
        )}
      </div>
    </div>
  );
}
