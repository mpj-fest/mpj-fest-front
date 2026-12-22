import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useNavigate, useParams } from "react-router-dom";

import { ArrowLeft, Check, Lock, LockOpen, Loader2, Sparkles } from "lucide-react";

import api from "@/lib/axios";

import { toast } from "sonner";

import { useJudgeSubmissionDetail } from "../hooks/useJudgeSubmissions";

/**
 * Formulir penilaian juri — SATU kolom nilai akhir (0–100).
 *
 * Dipakai juga oleh panitia yang memasukkan nilai hasil rekap Excel lewat
 * akun juri: cukup satu angka per karya. Nilai tersimpan otomatis saat
 * keluar dari kolom isian (blur), tanpa tombol simpan.
 * Rincian per kriteria tetap tersedia di bagian lipat bila diperlukan.
 */
export default function JudgeAssessmentPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, refetch } = useJudgeSubmissionDetail(submissionId);
  const submission = data?.data;
  const terkunci = Boolean(submission?.terkunci);

  const [nilai, setNilai] = useState("");
  const [catatan, setCatatan] = useState("");
  const [statusSimpan, setStatusSimpan] = useState(""); // "" | "menyimpan" | "tersimpan"
  const [locking, setLocking] = useState(false);

  // Rincian per kriteria (opsional, lipat)
  const [criteria, setCriteria] = useState([]);
  const [menyimpanRincian, setMenyimpanRincian] = useState(false);

  const tersimpanRef = useRef({ nilai: "", catatan: "" });
  const statusTimer = useRef(null);

  useEffect(() => {
    if (!submission?.id) return;

    const nilaiAwal =
      submission.nilai_total === null || submission.nilai_total === undefined
        ? ""
        : String(submission.nilai_total);
    const catatanAwal = submission.catatan || "";

    setNilai(nilaiAwal);
    setCatatan(catatanAwal);
    setCriteria(submission.criteria || []);
    setStatusSimpan("");
    tersimpanRef.current = { nilai: nilaiAwal, catatan: catatanAwal };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submission?.id]);

  useEffect(() => () => clearTimeout(statusTimer.current), []);

  const tandaiTersimpan = () => {
    setStatusSimpan("tersimpan");
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatusSimpan(""), 2500);
  };

  /** Simpan nilai akhir (dipakai autosave saat keluar kolom isian). */
  const simpanNilai = useCallback(async () => {
    if (!submission?.id || terkunci) return;

    if (nilai === "" || nilai === null || nilai === undefined) return;

    const angka = Number(nilai);
    if (Number.isNaN(angka) || angka < 0 || angka > 100) {
      toast.error("Nilai harus angka 0–100.");
      return;
    }

    if (String(angka) === String(tersimpanRef.current.nilai)) return;

    setStatusSimpan("menyimpan");
    try {
      await api.post("/judge/assessment-total", {
        submission_id: submission.id,
        nilai: angka,
        catatan,
      });
      tersimpanRef.current = { nilai: String(angka), catatan };
      tandaiTersimpan();
      refetch();
    } catch (err) {
      setStatusSimpan("");
      toast.error(err?.response?.data?.message || "Gagal menyimpan nilai");
    }
  }, [submission?.id, terkunci, nilai, catatan, refetch]);

  /** Simpan catatan (autosave saat keluar dari kolom catatan). */
  const simpanCatatan = useCallback(async () => {
    if (!submission?.id || terkunci) return;
    if (catatan === tersimpanRef.current.catatan) return;
    if (nilai === "") return; // nilai belum ada → belum ada yang bisa disimpan

    const angka = Number(nilai);
    if (Number.isNaN(angka) || angka < 0 || angka > 100) return;

    setStatusSimpan("menyimpan");
    try {
      await api.post("/judge/assessment-total", {
        submission_id: submission.id,
        nilai: angka,
        catatan,
      });
      tersimpanRef.current = { nilai: String(angka), catatan };
      tandaiTersimpan();
      refetch();
    } catch (err) {
      setStatusSimpan("");
      toast.error(err?.response?.data?.message || "Gagal menyimpan catatan");
    }
  }, [submission?.id, terkunci, nilai, catatan, refetch]);

  // Jaga-jaga: bila pengguna langsung menutup halaman tanpa blur, kirim nilai terakhir.
  useEffect(() => {
    const kirimSaatTinggal = () => {
      if (document.activeElement?.dataset?.autoScore !== undefined) {
        simpanNilai();
      }
    };
    window.addEventListener("pagehide", kirimSaatTinggal);
    return () => window.removeEventListener("pagehide", kirimSaatTinggal);
  }, [simpanNilai]);

  const totalRincian = useMemo(
    () =>
      criteria
        .reduce((sum, item) => sum + ((Number(item.nilai) || 0) * item.bobot) / 100, 0)
        .toFixed(2),
    [criteria],
  );

  const simpanRincian = async () => {
    if (!submission?.id) return;

    if (criteria.length === 0) {
      toast.error("Kriteria penilaian belum tersedia untuk event ini");
      return;
    }

    const belumLengkap = criteria.some(
      (item) => item.nilai === "" || item.nilai === null || item.nilai === undefined || Number.isNaN(Number(item.nilai)),
    );

    if (belumLengkap) {
      toast.error("Lengkapi semua nilai kriteria (0–100) sebelum menyimpan rincian");
      return;
    }

    setMenyimpanRincian(true);
    try {
      await api.post("/judge/assessment", {
        submission_id: submission.id,
        catatan,
        criteria: criteria.map((item) => ({ criterion_id: item.id, nilai: Number(item.nilai) })),
      });
      toast.success("Rincian penilaian tersimpan");
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menyimpan rincian");
    } finally {
      setMenyimpanRincian(false);
    }
  };

  const handleLock = async () => {
    try {
      setLocking(true);
      const res = await api.post(`/judge/assessment/${submission.id}/lock`);
      toast.success(res?.data?.message || "Penilaian terkunci");
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal mengunci nilai");
    } finally {
      setLocking(false);
    }
  };

  if (isLoading || !submission) {
    return null;
  }

  return (
    <div className="space-y-8">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-slate-600">
        <ArrowLeft size={18} />
        Kembali
      </button>

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={12} />
            Assessment Form
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{submission.judul_karya}</h1>

          <p className="mt-2 text-slate-500">{submission.participant}</p>
        </div>
      </div>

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

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        {/* ── Formulir utama: satu kolom nilai akhir ── */}
        <label htmlFor="nilai-akhir" className="block text-sm font-semibold text-slate-800">
          Nilai Akhir (0–100)
        </label>

        <p className="mt-1 text-xs text-slate-500">
          Cukup isi satu angka. Nilai tersimpan otomatis saat Anda keluar dari kolom isian.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            id="nilai-akhir"
            data-auto-score="1"
            type="number"
            min="0"
            max="100"
            step="0.01"
            inputMode="decimal"
            disabled={terkunci}
            value={nilai}
            onChange={(e) => setNilai(e.target.value)}
            onBlur={() => simpanNilai()}
            placeholder="cth: 87.5"
            className="w-44 rounded-xl border border-slate-200 px-4 py-3 text-2xl font-bold text-slate-900 focus:border-emerald-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
          />

          <div className="inline-flex min-h-[24px] items-center gap-1.5 text-xs font-medium">
            {statusSimpan === "menyimpan" && (
              <>
                <Loader2 size={14} className="animate-spin text-slate-400" />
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

        <textarea
          rows={3}
          disabled={terkunci}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          onBlur={() => simpanCatatan()}
          placeholder="Catatan (opsional)"
          className="mt-6 w-full rounded-xl border border-slate-200 px-4 py-3"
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

        {/* ── Rincian per kriteria (opsional) ── */}
        {criteria.length > 0 && (
          <details className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-slate-700">
              Isi rincian per kriteria (opsional)
            </summary>

            <div className="mt-4 space-y-4">
              {criteria.map((item) => (
                <div key={item.id}>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    {item.nama}
                    <span className="ml-2 text-slate-400">({item.bobot}%)</span>
                  </label>

                  <input
                    type="number"
                    min="0"
                    max="100"
                    disabled={terkunci}
                    value={item.nilai ?? ""}
                    onChange={(e) =>
                      setCriteria((prev) =>
                        prev.map((c) => (c.id === item.id ? { ...c, nilai: e.target.value } : c)),
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-2"
                  />
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-sm text-slate-500">
                  Total tertimbang: <span className="font-bold text-emerald-700">{totalRincian}</span>
                </p>

                <button
                  type="button"
                  onClick={simpanRincian}
                  disabled={terkunci || menyimpanRincian}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 px-4 py-2 text-sm font-semibold text-emerald-700 disabled:opacity-60"
                >
                  {menyimpanRincian ? "Menyimpan…" : "Simpan rincian"}
                </button>
              </div>

              <p className="text-xs text-slate-400">
                Menyimpan rincian akan menghitung ulang nilai akhir dari bobot kriteria dan menggantikan angka di atas.
              </p>
            </div>
          </details>
        )}
      </div>
    </div>
  );
}
