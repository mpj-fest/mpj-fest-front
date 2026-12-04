import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";

import {
  Sparkles,
  Save,
  Link,
  Calendar,
  Vote,
  CreditCard,
  RotateCcw,
  Copy,
  Check,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

import { useVoting } from "../hooks/useVoting";
import { useSetupVoting } from "../hooks/useSetupVoting";
import { useResetVotes } from "../hooks/useResetVotes";
import { useEventDetail } from "../hooks/useEventDetail";
import { useMe } from "../hooks/useMe";

export default function VotingSetupPage() {
  const { eventId } = useParams();

  const { data } = useVoting(eventId);

  const { data: eventData } = useEventDetail(eventId);

  const { data: meData } = useMe();

  const mutation = useSetupVoting();

  const resetMutation = useResetVotes();

  const [resetEmail, setResetEmail] = useState("");
  const [copied, setCopied] = useState(false);

  const role = meData?.role || meData?.data?.role;

  // Reset suara boleh untuk Super Admin dan Admin Event (panitia lomba).
  // Server tetap membatasi Admin Event hanya pada lomba yang dia kelola.
  const isSuperAdmin = role === "super_admin" || role === "admin_event";

  // Tautan publik dibangun dari domain yang sedang dibuka (bukan localhost)
  // dan tetap tampil walau pengaturan belum pernah disimpan di sesi ini.
  const slug = eventData?.data?.slug || eventData?.slug;
  const savedPath = mutation.data?.data?.public_path;
  const savedLink = mutation.data?.data?.public_link;
  const publicVotingUrl = savedPath
    ? `${window.location.origin}${savedPath}`
    : slug
      ? `${window.location.origin}/v/${slug}`
      : savedLink && /^https?:\/\//.test(savedLink) && !savedLink.includes("localhost")
        ? savedLink
        : null;

  const salinLink = async () => {
    try {
      await navigator.clipboard.writeText(publicVotingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Gagal menyalin — salin manual ya.");
    }
  };

  const handleReset = () => {
    const pakaiEmail = resetEmail.trim();
    const pesan = pakaiEmail
      ? `Hapus SEMUA suara milik ${pakaiEmail} di event ini? Tindakan ini tidak bisa dibatalkan.`
      : "Hapus SELURUH suara di event ini? Tindakan ini tidak bisa dibatalkan.";

    if (!window.confirm(pesan)) return;

    resetMutation.mutate(
      { eventId, payload: pakaiEmail ? { email: pakaiEmail } : {} },
      {
        onSuccess: (res) => {
          toast.success(res?.message || "Suara direset.");
          setResetEmail("");
        },
        onError: (err) =>
          toast.error(err?.response?.data?.message || "Gagal mereset suara."),
      },
    );
  };

  const [form, setForm] = useState({
    waktu_buka: "",
    waktu_tutup: "",
    batas_voting: 1,
    harga_vote: "",
  });

  useEffect(() => {
    if (data?.data) {
      setForm({
        waktu_buka: data.data.waktu_buka?.slice(0, 16) || "",

        waktu_tutup: data.data.waktu_tutup?.slice(0, 16) || "",

        batas_voting: data.data.batas_voting || 1,
        harga_vote: data.data.harga_vote ?? "",
      });
    }
  }, [data]);

  const handleSubmit = (e) => {
    e.preventDefault();

    mutation.mutate({
      eventId,
      payload: form,
    });
  };

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={12} />
            Voting Configuration
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            Pengaturan Voting
          </h1>

          <p className="mt-2 text-slate-500">
            Atur periode voting dan jumlah suara yang dapat diberikan peserta.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {publicVotingUrl && (
              <a
                href={publicVotingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <ExternalLink size={16} />
                Buka Halaman Voting
              </a>
            )}

            {isSuperAdmin && (
              <a
                href="#reset-suara"
                className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
              >
                <RotateCcw size={16} />
                Reset Suara
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white p-6"
      >
        <div className="space-y-5">
          {/* Waktu Buka */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Calendar size={16} />
              Waktu Buka
            </label>

            <input
              type="datetime-local"
              value={form.waktu_buka}
              onChange={(e) =>
                setForm({
                  ...form,
                  waktu_buka: e.target.value,
                })
              }
              className="
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              "
            />
          </div>

          {/* Waktu Tutup */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Calendar size={16} />
              Waktu Tutup
            </label>

            <input
              type="datetime-local"
              value={form.waktu_tutup}
              onChange={(e) =>
                setForm({
                  ...form,
                  waktu_tutup: e.target.value,
                })
              }
              className="
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              "
            />
          </div>

          {/* Batas Voting */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Vote size={16} />
              Batas Voting
            </label>

            <input
              type="number"
              min="1"
              value={form.batas_voting}
              onChange={(e) =>
                setForm({
                  ...form,
                  batas_voting: Number(e.target.value),
                })
              }
              className="
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              "
            />
          </div>

          {/* Summary */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-600">
                Kuota GRATIS per peserta
              </span>

              <span className="font-bold text-emerald-600">
                {form.batas_voting} suara
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-400">
              Jatah ini SATU kantong untuk seluruh lomba dalam festival — voter
              tidak mendapat jatah baru saat membuka lomba lain. Vote ke-
              {Number(form.batas_voting) + 1} dan seterusnya berbayar (jika
              harga diisi).
            </p>
          </div>

          {/* Harga Vote Tambahan */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <CreditCard size={16} />
              Harga Vote Tambahan (Rp)
            </label>

            <input
              type="number"
              min="0"
              step="500"
              placeholder="cth: 5000 — kosongkan untuk menonaktifkan vote berbayar"
              value={form.harga_vote}
              onChange={(e) =>
                setForm({
                  ...form,
                  harga_vote: e.target.value,
                })
              }
              className="
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              "
            />

            <p className="mt-2 text-xs text-slate-400">
              Voter membayar manual (QRIS/rekening) lalu mengunggah bukti —
              admin menyetujui di halaman Pembayaran sebelum kuota tambahan
              aktif.
            </p>
          </div>

          {/* Save */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={mutation.isPending}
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
                hover:shadow-md
                hover:from-[#2a7d4b]
                hover:to-[#2a7d4bcc]
              "
            >
              <Save size={18} />

              {mutation.isPending ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </div>
        </div>
      </form>

      {/* Public Link — dibangun dari domain yang sedang dibuka agar tidak pernah localhost */}
      {publicVotingUrl && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2 text-emerald-600 font-semibold">
            <Link size={18} />
            Public Voting Link
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <a
              href={publicVotingUrl}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 flex-1 break-all text-blue-600 hover:underline"
            >
              {publicVotingUrl}
            </a>

            <button
              type="button"
              onClick={salinLink}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:text-emerald-700"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Bagikan tautan ini ke peserta. Halaman voting bisa dibuka tanpa
            login; login Google hanya diperlukan saat memberi suara.
          </p>
        </div>
      )}

      {/* Reset suara — khusus Super Admin */}
      {isSuperAdmin && (
        <div id="reset-suara" className="scroll-mt-24 rounded-3xl border border-rose-200 bg-white p-6">
          <div className="mb-1 flex items-center gap-2 font-semibold text-rose-600">
            <RotateCcw size={18} />
            Reset Suara
          </div>

          <p className="text-sm text-slate-500">
            Hapus suara untuk uji coba atau membatalkan hasil sebelum diumumkan.
            Kosongkan email untuk menghapus seluruh suara di event ini.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="email voter (opsional)"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-rose-400"
            />

            <button
              type="button"
              onClick={handleReset}
              disabled={resetMutation.isPending}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
            >
              <RotateCcw size={16} />
              {resetMutation.isPending ? "Menghapus…" : "Reset Suara"}
            </button>
          </div>

          <p className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            Suara yang dihapus tidak bisa dikembalikan. Riwayat pembelian vote
            berbayar tidak ikut terhapus.
          </p>
        </div>
      )}
    </div>
  );
}
