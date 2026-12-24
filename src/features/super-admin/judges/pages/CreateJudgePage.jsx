import PageHeader from "@/components/shared/PageHeader";
import { useNavigate } from "react-router-dom";

import JudgeForm from "../components/JudgeForm";

import { useCreateJudge } from "../hooks/useCreateJudge";

import { toast } from "sonner";


export default function CreateJudgePage() {

  const navigate =
    useNavigate();

  const mutation =
    useCreateJudge();

  const handleSubmit =
    (form) => {

      mutation.mutate(
        form,
        {
          onSuccess: () => {

            toast.success(
              "Juri berhasil dibuat"
            );

            navigate(
              "/super-admin/judges"
            );
          },

          onError: (
            error
          ) => {

            toast.error(
              error.response?.data
                ?.message ||
              "Gagal membuat juri"
            );
          },
        }
      );
    };

return (
  <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
    <PageHeader
      title="Tambah Juri"
      description="Buat akun juri baru untuk penilaian festival."
      backTo="/super-admin/judges"
      backLabel="Daftar juri"
    />

    <JudgeForm
      onSubmit={handleSubmit}
      loading={mutation.isPending}
      submitLabel="Simpan"
      onCancel={() =>
        navigate("/super-admin/judges")
      }
    />
  </div>
);
}