import { toast } from "sonner";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import { useParams, useNavigate } from "react-router-dom";

import FestivalForm from "../components/FestivalForm";

import { useFestival } from "../hooks/useFestival";
import { useUpdateFestival } from "../hooks/useUpdateFestival";

export default function EditFestivalPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useFestival(id);

  const mutation = useUpdateFestival();

  if (isLoading) {
    return <LoadingState bentuk="form" label="Memuat festival…" />;
  }

  const festival = data?.data;

  const handleSubmit = (values) => {
    mutation.mutate(
      {
        id,
        payload: values,
      },
      {
        onSuccess: () => {
        toast.success("Festival disimpan");
          navigate("/super-admin/festivals");
        },
        onError: (error) => {
          const detail = Object.values(error.response?.data?.errors || {})[0]?.[0];
          toast.error(
            detail || error.response?.data?.message || "Gagal menyimpan. Periksa koneksi lalu coba lagi."
          );
        },
      }
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
      <PageHeader
        title="Ubah Festival"
        description="Perbarui informasi festival. Perubahan langsung tampil untuk peserta."
        backTo="/super-admin/festivals"
        backLabel="Daftar festival"
      />

      <div className="rounded-2xl border border-slate-200 bg-white">
        <div className="p-4 sm:p-6">
          <FestivalForm
  mode="edit"
  defaultValues={festival}
  onSubmit={handleSubmit}
  loading={mutation.isPending}
/>
        </div>
      </div>
    </div>
  );
}