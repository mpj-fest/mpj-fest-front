import LoadingState from "@/components/shared/LoadingState";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useNavigate, useParams } from "react-router-dom";

import { ArrowLeft, Check, Lock, LockOpen, Loader2 } from "lucide-react";

import api from "@/lib/axios";

import { toast } from "sonner";

import { useJudgeSubmissionDetail } from "../hooks/useJudgeSubmissions";
import PageHeader from "@/components/shared/PageHeader";

/**
 * Formulir penilaian juri — nilai diisi PER KRITERIA.
 *
 * Setiap kali keluar dari kolom isian (blur), nilai yang sudah diisi langsung
 * disimpan otomatis tanpa tombol simpan. Nilai akhir tertimbang dihitung
 * server begitu semua kriteria terisi.
 */
export default function JudgeAssessmentPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, refetch } = useJudgeSubmissionDetail(submissionId);
  const submission = data?.data;
  const terkunci = Boolean(submission?.terkunci);

  const [criteria, setCriteria] = useState([]);
  const [catatan, setCatatan] = useState("");
  const [statusSimpan, setStatusSimpan] = useState(""); // "" | "menyimpan" | "tersimpan"
  const [locking, setLocking] = useState(false);

  const tersimpanRef = useRef({ criteria: "[]", catatan: "" });
  const statusTimer = useRef(null);

  useEffect(() => {
    if (!submission?.id) return;

    const daftar = (submission.criteria || []).map((item) => ({
      ...item,
      nilai: item.nilai === null || item.nilai === undefined ? "" : String(item.nilai),
    }));

    setCriteria(daftar);
    setCatatan(submission.catatan || "");
    setStatusSimpan("");
    tersimpanRef.current = {
      criteria: JSON.stringify(daftar.map((c) => [c.id, c.nilai])),
      catatan: submission.catatan || "",
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submission?.id]);

  useEffect(() => () => clearTimeout(statusTimer.current), []);

  const tandaiTersimpan = () => {
    setStatusSimpan("tersimpan");
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatusSimpan(""), 2500);
  };

  const adaTerisi = criteria.some((c) => c.nilai !== "" && c.nilai !== null && c.nilai !== undefined);

  const totalNilai = useMemo(() => {
    if (criteria.length === 0) return null;
    const semuaTerisi = criteria.every((c) => c.nilai !== "" && c.nilai !== null && c.nilai !== undefined && !Number.isNaN(Number(c.nilai)));
    if (!semuaTerisi) return null;

    return criteria.reduce((sum, item) => sum + ((Number(item.nilai) || 0) * item.bobot) / 100, 0).toFixed(2);
  }, [criteria]);

  /** Simpan nilai yang sudah terisi. Hasil false = ada nilai yang belum aman di server. */
  const simpanKriteria = useCallback(async () => {
    if (!submission?.id || terkunci) return false;
    if (criteria.length === 0) return true;

    // Tolak angka di luar 0–100 sebelum dikirim.
    const tidakValid = criteria.find((c) => {
      if (c.nilai === "" || c.nilai === null || c.nilai === undefined) return false;
      const angka = Number(c.nilai);
      return Number.isNaN(angka) || angka < 0 || angka > 100;
    });
    if (tidakValid) {
      toast.error(`Nilai "${tidakValid.nama}" harus angka 0–100.`);
      return false;
    }

    if (!adaTerisi) return true;

    const snapshot = JSON.stringify(criteria.map((c) => [c.id, c.nilai]));
    if (snapshot === tersimpanRef.current.criteria && catatan === tersimpanRef.current.catatan) return true;

    setStatusSimpan("menyimpan");
    try {
      await api.post("/judge/assessment-criteria", {
        submission_id: submission.id,
        catatan,
        criteria: criteria.map((c) => ({
          criterion_id: c.id,
          nilai: c.nilai === "" || c.nilai === null || c.nilai === undefined ? null : Number(c.nilai),
        })),
      });
      tersimpanRef.current = { criteria: snapshot, catatan };
      tandaiTersimpan();
      refetch();
      return true;
    } catch (err) {
      setStatusSimpan("");
      toast.error(err?.response?.data?.message || "Gagal menyimpan nilai");
      return false;
    }
  }, [submission?.id, terkunci, criteria, catatan, adaTerisi, refetch]);

  // Jaga-jaga bila halaman ditinggalkan saat kursor masih di kolom isian.
  useEffect(() => {
    const kirimSaatTinggal = () => {
      if (document.activeElement?.dataset?.autoScore !== undefined) {
        simpanKriteria();
      }
    };
    window.addEventListener("pagehide", kirimSaatTinggal);
    return () => window.removeEventListener("pagehide", kirimSaatTinggal);
  }, [simpanKriteria]);

  const handleLock = async () => {
    if (totalNilai === null) {
      toast.error("Isi semua kriteria sebelum mengunci nilai.");
      return;
    }

    if (
      !window.confirm(
        `Kunci nilai karya ini dengan total ${totalNilai}? Setelah dikunci, nilai hanya bisa diubah lewat admin.`,
      )
    ) {
      return;
    }

    try {
      setLocking(true);

      // Nilai yang baru diketik harus tersimpan dulu; kalau gagal, jangan dikunci.
      if (!(await simpanKriteria())) return;

      const res = await api.post(`/judge/assessment/${submission.id}/lock`);
      toast.success(res?.data?.message || "Penilaian terkunci");
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal mengunci nilai");
    } finally {
      setLocking(false);
    }
  };

  if (isLoading) {
    return <LoadingState bentuk="form" label="Memuat penilaian…" />;
  }

  if (!submission) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Karya tidak bisa dibuka"
          description="Karya ini tidak ditemukan atau tidak ditugaskan kepada Anda. Periksa koneksi, lalu coba lagi."
          onBack={() => navigate(-1)}
          actions={
            <button
              type="button"
              onClick={() => refetch()}
              className="min-h-11 rounded-xl bg-green-700 px-4 text-sm font-semibold text-white transition hover:bg-green-800"
            >
              Coba lagi
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title={submission.judul_karya}
        description={submission.participant}
        onBack={() => navigate(-1)}
      />

      {/* Banner nilai terkunci */}
      {terkunci && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <Lock size={18} className="mt-0.5 shrink-0" />

          <div>
            <p className="font-semibold">Nilai terkunci</p>

            <p className="mt-0.5 text-amber-700">
              Penilaian sudah di-submit final dan tidak dapat diubah. Jika perlu revisi, hubungi Admin Pusat / Admin
              Event untuk membuka kunci.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        {criteria.length === 0 && (
          <div className="mb-2 rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
            <p className="font-semibold text-slate-700">Kriteria penilaian belum tersedia</p>

            <p className="mt-1 leading-relaxed">
              Panitia/Admin Event belum menetapkan kriteria untuk event ini. Kriteria disusun di menu{" "}
              <strong>Pengaturan Lomba → Kriteria Penilaian</strong>. Muat ulang halaman ini setelah kriteria dibuat.
            </p>
          </div>
        )}

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-600">
            Nilai per kriteria (0–100). Nilai tersimpan otomatis saat Anda keluar dari kolom isian.
          </p>

          <div className="inline-flex min-h-[24px] items-center gap-1.5 text-xs font-medium">
            {statusSimpan === "menyimpan" && (
              <>
                <Loader2 size={14} className="animate-spin text-slate-500" />
                <span className="text-slate-500">Menyimpan…</span>
              </>
            )}
            {statusSimpan === "tersimpan" && (
              <>
                <Check size={14} className="text-emerald-600" />
                <span className="text-emerald-700">Tersimpan otomatis</span>
              </>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {criteria.map((item) => (
            <div key={item.id}>
              <label htmlFor={`kriteria-${item.id}`} className="mb-2 block text-sm font-medium">
                {item.nama}
                <span className="ml-2 text-slate-500">({item.bobot}%)</span>
              </label>

              <input id={`kriteria-${item.id}`}
                type="number"
                min="0"
                max="100"
                step="0.01"
                inputMode="decimal"
                data-auto-score="1"
                disabled={terkunci}
                value={item.nilai ?? ""}
                onChange={(e) => setCriteria((prev) => prev.map((c) => (c.id === item.id ? { ...c, nilai: e.target.value } : c)))}
                onBlur={() => simpanKriteria()}
                placeholder="0–100"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-emerald-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4">
          <div className="text-sm text-slate-500">Total Nilai</div>

          <div className="text-3xl font-bold text-emerald-600">{totalNilai ?? "Belum lengkap"}</div>

          {criteria.length > 0 && totalNilai === null && (
            <p className="mt-1 text-xs text-slate-500">Isi semua kriteria untuk menghitung nilai akhir.</p>
          )}
        </div>

        <label htmlFor="catatan-juri" className="mt-6 block text-sm font-medium text-slate-800">
          Catatan untuk peserta (opsional)
        </label>

        <textarea
          id="catatan-juri"
          rows={4}
          disabled={terkunci}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          onBlur={() => simpanKriteria()}
          placeholder="Tulis masukan untuk karya ini"
          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 disabled:bg-slate-50"
        />

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {terkunci ? (
            <button
              disabled
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-5 py-3 font-semibold text-slate-500"
            >
              <Lock size={18} />
              Nilai Terkunci
            </button>
          ) : (
            submission.sudah_dinilai && (
              <button
                onClick={handleLock}
                disabled={locking}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-3 font-semibold text-amber-700 transition hover:bg-amber-50 disabled:opacity-60"
              >
                <LockOpen size={18} />
                {locking ? "Mengunci..." : "Kunci Nilai"}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
