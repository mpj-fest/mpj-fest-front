import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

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
  Eye,
  EyeOff,
  Users,
  Search,
  BarChart3,
} from "lucide-react";
import { toast } from "sonner";

import { useVoting } from "../hooks/useVoting";
import { useSetupVoting } from "../hooks/useSetupVoting";
import { useResetVotes } from "../hooks/useResetVotes";
import { useEventDetail } from "../hooks/useEventDetail";
import { useMe } from "../hooks/useMe";
import { useVoteVoters } from "../hooks/useVoteVoters";
import { publishVoting } from "../api/votingService";
import { publicationState } from "../publicationState";
import { keIso, keWib } from "@/utils/waktuWib";

export default function VotingSetupPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data } = useVoting(eventId);

  const publishVotingMutation = useMutation({
    mutationFn: (isPublished) => publishVoting(eventId, isPublished),
    onSuccess: (result) => {
      toast.success(result?.message || "Status publikasi voting diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["voting", eventId] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["public-voting"] });
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Gagal mengubah publikasi voting."),
  });

  const { data: eventData } = useEventDetail(eventId);

  const { data: meData } = useMe();

  const mutation = useSetupVoting();

  const resetMutation = useResetVotes();

  const { data: votersData, isLoading: votersLoading } = useVoteVoters(eventId);

  const [cariPeserta, setCariPeserta] = useState("");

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
    tampil_hasil: false,
  });
  const publication = publicationState(data?.data, form, mutation.isPending);

  useEffect(() => {
    if (data?.data) {
      setForm({
        // API mengirim ISO UTC; tampilkan & edit dalam WIB.
        waktu_buka: keWib(data.data.waktu_buka) || "",

        waktu_tutup: keWib(data.data.waktu_tutup) || "",

        batas_voting: data.data.batas_voting || 1,
        harga_vote: data.data.harga_vote ?? "",
        tampil_hasil: Boolean(data.data.tampil_hasil),
      });
    }
  }, [data]);

  // Data peserta vote — filter nama/email di sisi klien supaya pencarian instan.
  const pesertaVote = votersData?.data?.peserta || [];
  const ringkasanVote = votersData?.data?.ringkasan || {};

  const kataCari = cariPeserta.trim().toLowerCase();

  const pesertaTampil = kataCari
    ? pesertaVote.filter(
        (p) =>
          String(p.nama || "").toLowerCase().includes(kataCari) ||
          String(p.email || "").toLowerCase().includes(kataCari),
      )
    : pesertaVote;

  const handleSubmit = (e) => {
    e.preventDefault();

    mutation.mutate({
      eventId,
      payload: {
        ...form,
        // Formulir memakai WIB; kirim ISO UTC agar tersimpan dengan zona benar.
        waktu_buka: keIso(form.waktu_buka),
        waktu_tutup: keIso(form.waktu_tutup),
      },
    });
  };

  const handlePublish = () => {
    if (publication.disabled || publishVotingMutation.isPending) return;
    const next = !publication.published;
    const message = next
      ? "Publikasikan voting ini? Pemilih dapat memberi suara jika jadwal sedang berlangsung."
      : "Tarik publikasi voting ini? Pemilih tidak bisa memberi suara atau membuat pembayaran vote baru.";
    if (!window.confirm(message)) return;
    publishVotingMutation.mutate(next);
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
            {publicVotingUrl && publication.published && (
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

            <button
              type="button"
              onClick={() => navigate(`/admin-event/events/${eventId}/voting-detail`)}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
            >
              <BarChart3 size={16} />
              Detail Voting
            </button>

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
              Jatah gratis ini berlaku per akun Google untuk lomba ini saja;
              lomba lain memiliki jatah masing-masing. Vote ke-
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
              Vote tambahan dibayar melalui QRIS online dan dikonfirmasi otomatis
              setelah pembayaran berhasil.
            </p>
          </div>

          {/* Saklar tampil hasil */}
          <div
            className={`rounded-2xl border p-5 ${
              form.tampil_hasil
                ? "border-emerald-200 bg-emerald-50"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-semibold text-slate-700">
                  {form.tampil_hasil ? <Eye size={16} /> : <EyeOff size={16} />}
                  Tampilkan Hasil &amp; Peringkat
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Saat mati, jumlah suara dan papan peringkat disembunyikan dari
                  halaman publik — voter tetap bisa memberi suara. Nyalakan
                  hanya setelah voting ditutup dan pemenang siap diumumkan.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={form.tampil_hasil}
                onClick={() =>
                  setForm({ ...form, tampil_hasil: !form.tampil_hasil })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                  form.tampil_hasil ? "bg-emerald-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    form.tampil_hasil ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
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

      <section className={`rounded-3xl border p-6 ${publication.published ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Publikasi Voting</h2>
            <p className="mt-1 text-sm text-slate-700">
              {publication.published
                ? "Sudah dipublikasikan. Vote tetap mengikuti waktu buka dan tutup yang tersimpan."
                : "Belum dipublikasikan. Lomba tidak muncul di daftar voting publik dan suara baru ditolak."}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Simpan pengaturan jadwal di atas dahulu. Publikasi dilakukan terpisah agar jadwal tidak otomatis membuka vote.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePublish}
            disabled={publication.disabled || publishVotingMutation.isPending}
            className={`rounded-xl px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${publication.published ? "bg-rose-700 hover:bg-rose-800" : "bg-emerald-700 hover:bg-emerald-800"}`}
          >
            {publishVotingMutation.isPending ? "Memproses…" : publication.label}
          </button>
        </div>
      </section>

      {/* Public Link — dibangun dari domain yang sedang dibuka agar tidak pernah localhost */}
      {publicVotingUrl && publication.published && (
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

      {/* Data Peserta Vote */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-1 flex items-center gap-2 font-semibold text-emerald-700">
          <Users size={18} />
          Data Peserta Vote
        </div>

        <p className="text-sm text-slate-500">
          Siapa saja yang sudah memberi suara di event ini, berapa suaranya, dan
          karya yang dipilih. Suara yang direset akan hilang dari daftar ini.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium text-slate-500">Jumlah pemilih</p>
            <p className="text-2xl font-black text-slate-900">
              {ringkasanVote.jumlah_pemilih ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium text-slate-500">Total suara masuk</p>
            <p className="text-2xl font-black text-slate-900">
              {ringkasanVote.total_suara ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium text-slate-500">Suara berbayar (lunas)</p>
            <p className="text-2xl font-black text-slate-900">
              {ringkasanVote.suara_berbayar ?? 0}
            </p>
          </div>
        </div>

        <div className="relative mt-4">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={cariPeserta}
            onChange={(e) => setCariPeserta(e.target.value)}
            placeholder="Cari nama atau email peserta…"
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        {votersLoading ? (
          <p className="mt-6 text-sm text-slate-400">Memuat data peserta…</p>
        ) : pesertaTampil.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            {pesertaVote.length === 0
              ? "Belum ada suara masuk di event ini."
              : "Tidak ada peserta yang cocok dengan pencarian."}
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">Peserta</th>
                  <th className="py-2.5 pr-3 font-semibold">Email</th>
                  <th className="py-2.5 pr-3 font-semibold">Suara</th>
                  <th className="py-2.5 font-semibold">Karya dipilih</th>
                </tr>
              </thead>

              <tbody>
                {pesertaTampil.map((p) => (
                  <tr
                    key={`${p.voter_type}-${p.user_id}`}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="py-3 pr-3">
                      <span className="font-semibold text-slate-900">
                        {p.nama}
                      </span>
                      <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                        {p.voter_type === "google" ? "Google" : "Akun"}
                      </span>
                    </td>

                    <td className="py-3 pr-3 text-slate-600">
                      {p.email || "—"}
                    </td>

                    <td className="py-3 pr-3 font-black text-emerald-700">
                      {p.jumlah_suara}
                    </td>

                    <td className="py-3 text-slate-600">
                      {(p.karya || [])
                        .map((k) => k.judul_karya || `Karya #${k.id}`)
                        .join(", ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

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
