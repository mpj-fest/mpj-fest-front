import { toast } from "sonner";
import PageHeader from "@/components/shared/PageHeader";
import { useNavigate } from "react-router-dom";
import FestivalForm from "../components/FestivalForm";
import { useCreateFestival } from "../hooks/useCreateFestival";

export default function CreateFestivalPage() {
  const navigate = useNavigate();
  const mutation = useCreateFestival();

  const handleSubmit = (values) => {
    mutation.mutate(values, {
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
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
      <PageHeader
        title="Tambah Festival"
        description="Buat festival baru dan atur informasi dasar sebelum dipublikasikan."
        backTo="/super-admin/festivals"
        backLabel="Daftar festival"
      />

      <div className="rounded-2xl border border-slate-200 bg-white">
        <div className="p-4 sm:p-6">
          <FestivalForm
  mode="create"
  onSubmit={handleSubmit}
  loading={mutation.isPending}
/>
        </div>
      </div>
    </div>
  );
}