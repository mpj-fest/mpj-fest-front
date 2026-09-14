import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  Save,
  Percent,
  Sparkles,
  Lock,
  LockOpen,
} from "lucide-react";

import api from "@/lib/axios";

import { toast } from "sonner";

import {
  useJudgeSubmissionDetail,
} from "../hooks/useJudgeSubmissions";

export default function JudgeAssessmentPage() {
  const { submissionId } =
    useParams();

  const navigate =
    useNavigate();

  const {
    data,
    isLoading,
    refetch,
  } =
    useJudgeSubmissionDetail(
      submissionId
    );

  const submission =
    data?.data;

  const terkunci =
    submission?.terkunci;

  const [locking, setLocking] =
    useState(false);

  const [catatan, setCatatan] =
    useState(
      submission?.catatan || ""
    );

  const [criteria, setCriteria] =
    useState(
      submission?.criteria || []
    );

  /**
   * PENTING: `useState` hanya berjalan sekali (saat data masih loading),
   * sehingga kriteria tidak muncul pada kunjungan pertama. Sinkronkan
   * ketika detail karya selesai dimuat / berganti karya.
   * Dependensi sengaja memakai `submission?.id` saja agar penyegaran
   * latar belakang tidak menimpa nilai yang sedang diisi juri.
   */
  useEffect(() => {
    if (!submission?.id) return;

    setCriteria(submission.criteria || []);
    setCatatan(submission.catatan || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submission?.id]);

  const totalNilai =
    useMemo(() => {
      return criteria
        .reduce(
          (sum, item) =>
            sum +
            ((Number(
              item.nilai
            ) || 0) *
              item.bobot) /
              100,
          0
        )
        .toFixed(2);
    }, [criteria]);

  const handleSave =
    async () => {
      if (!submission?.id) return;

      if (criteria.length === 0) {
        toast.error(
          "Kriteria penilaian belum tersedia untuk event ini"
        );
        return;
      }

      const belumLengkap = criteria.some(
        (item) =>
          item.nilai === "" ||
          item.nilai === null ||
          item.nilai === undefined ||
          Number.isNaN(Number(item.nilai))
      );

      if (belumLengkap) {
        toast.error("Lengkapi semua nilai kriteria (0–100) sebelum menyimpan");
        return;
      }

      try {
        await api.post(
          "/judge/assessment",
          {
            submission_id:
              submission.id,
            catatan,
            criteria:
              criteria.map(
                (
                  item
                ) => ({
                  criterion_id:
                    item.id,
                  nilai:
                    Number(
                      item.nilai
                    ),
                })
              ),
          }
        );

        toast.success(
          "Penilaian berhasil disimpan"
        );

        refetch();
      } catch (err) {
        toast.error(
          err.response?.data
            ?.message ||
            "Gagal menyimpan"
        );
      }
    };

  const handleLock =
    async () => {
      try {
        setLocking(true);

        const res = await api.post(
          `/judge/assessment/${submission.id}/lock`
        );

        toast.success(
          res?.data?.message ||
            "Penilaian terkunci"
        );

        refetch();
      } catch (err) {
        toast.error(
          err.response?.data
            ?.message ||
            "Gagal mengunci nilai"
        );
      } finally {
        setLocking(false);
      }
    };

  if (
    isLoading ||
    !submission
  ) {
    return null;
  }

  return (
    <div className="space-y-8">

      <button
        onClick={() =>
          navigate(-1)
        }
        className="
          inline-flex
          items-center
          gap-2
          text-slate-600
        "
      >
        <ArrowLeft size={18} />
        Kembali
      </button>

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span
            className="
              inline-flex
              items-center
              gap-2
              rounded-full
              bg-emerald-50
              px-3 py-1
              text-xs
              font-semibold
              text-emerald-700
              ring-1
              ring-emerald-200
            "
          >
            <Sparkles size={12} />
           Assessment Form
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {
            submission.judul_karya
          }
          </h1>

          <p className="mt-2 text-slate-500">
            {
            submission.participant
          }
          </p>
        </div>
      </div>

      {/* Banner nilai terkunci */}
      {terkunci && (
        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-amber-200
            bg-amber-50
            p-4
            text-sm
            text-amber-800
          "
        >
          <Lock
            size={18}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="font-semibold">
              Nilai terkunci
            </p>

            <p className="mt-0.5 text-amber-700">
              Penilaian sudah di-submit final dan tidak dapat diubah. Jika
              perlu revisi, hubungi Admin Pusat untuk membuka kunci.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        {criteria.length === 0 && (
          <div className="mb-2 rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
            <p className="font-semibold text-slate-700">
              Kriteria penilaian belum tersedia
            </p>

            <p className="mt-1 leading-relaxed">
              Panitia/Admin Event belum menetapkan kriteria untuk event ini.
              Kriteria disusun di menu <strong>Pengaturan Lomba → Kriteria
              Penilaian</strong>. Muat ulang halaman ini setelah kriteria dibuat.
            </p>
          </div>
        )}

        <div className="space-y-5">
          {criteria.map(
            (item) => (
              <div
                key={item.id}
              >
                <label className="mb-2 block text-sm font-medium">
                  {item.nama}
                  <span className="ml-2 text-slate-400">
                    (
                    {
                      item.bobot
                    }
                    %)
                  </span>
                </label>

                <input
                  type="number"
                  min="0"
                  max="100"
                  disabled={terkunci}
                  value={
                    item.nilai ??
                    ""
                  }
                  onChange={(
                    e
                  ) =>
                    setCriteria(
                      (
                        prev
                      ) =>
                        prev.map(
                          (
                            c
                          ) =>
                            c.id ===
                            item.id
                              ? {
                                  ...c,
                                  nilai:
                                    e
                                      .target
                                      .value,
                                }
                              : c
                        )
                    )
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-slate-200
                    px-4
                    py-3
                  "
                />
              </div>
            )
          )}
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4">
          <div className="text-sm text-slate-500">
            Total Nilai
          </div>

          <div className="text-3xl font-bold text-emerald-600">
            {totalNilai}
          </div>
        </div>

        <textarea
          rows={4}
          disabled={terkunci}
          value={catatan}
          onChange={(e) =>
            setCatatan(
              e.target.value
            )
          }
          placeholder="Catatan"
          className="
            mt-6
            w-full
            rounded-xl
            border
            border-slate-200
            px-4
            py-3
          "
        />

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {terkunci ? (
            <button
              disabled
              className="
                inline-flex
                items-center
                gap-2
                rounded-xl
                bg-slate-100
                px-5
                py-3
                font-semibold
                text-slate-500
              "
            >
              <Lock size={18} />
              Nilai Terkunci
            </button>
          ) : (
            <>
              {submission.sudah_dinilai && (
                <button
                  onClick={handleLock}
                  disabled={locking}
                  className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    border
                    border-amber-300
                    bg-white
                    px-5
                    py-3
                    font-semibold
                    text-amber-700
                    transition
                    hover:bg-amber-50
                    disabled:opacity-60
                  "
                >
                  <LockOpen size={18} />
                  {locking
                    ? "Mengunci..."
                    : "Kunci Nilai"}
                </button>
              )}

              <button
                onClick={
                  handleSave
                }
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
                  text-white
                  font-semibold
                "
              >
                <Save size={18} />
                Simpan Penilaian
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}