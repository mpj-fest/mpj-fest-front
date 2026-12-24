import PageHeader from "@/components/shared/PageHeader";
import {
  useParams,
  useNavigate,
} from "react-router-dom";

import JudgeForm from "../components/JudgeForm";

import { toast } from "sonner";
import { useJudge } from "../hooks/useJudge";
import { useUpdateJudge } from "../hooks/useUpdateJudge";

import LoadingState from "@/components/shared/LoadingState";

export default function EditJudgePage() {
  const { id } =
    useParams();

  const navigate =
    useNavigate();

  const { data } =
    useJudge(id);

  const updateMutation =
    useUpdateJudge();

  const judge =
    data?.data;

  if (!judge) {
    return <LoadingState bentuk="form" label="Memuat data juri…" />;
  }

  const handleSubmit =
    async (payload) => {
      try {
        await updateMutation.mutateAsync({ id, payload });
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Gagal menyimpan data juri. Coba lagi."
        );
        return;
      }

      toast.success("Data juri disimpan");

      navigate(
        "/super-admin/judges"
      );
    };

return (
  <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
    <PageHeader
      title="Ubah Juri"
      description="Perbarui informasi akun juri."
      backTo="/super-admin/judges"
      backLabel="Daftar juri"
    />

    <JudgeForm
      defaultValues={judge}
      onSubmit={handleSubmit}
      loading={updateMutation.isPending}
      submitLabel="Simpan perubahan"
      onCancel={() =>
        navigate("/super-admin/judges")
      }
    />
  </div>
);
}