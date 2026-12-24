import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import PageHeader from "@/components/shared/PageHeader";
import EventForm from "../components/EventForm";
import { useCreateEvent } from "../hooks/useCreateEvent";

export default function CreateEventPage() {
  const navigate = useNavigate();
  const mutation = useCreateEvent();

  const handleSubmit = (values) => {
    mutation.mutate(values, {
      onSuccess: (res) => {
        // Arahkan ke halaman ubah agar poster bisa langsung diunggah.
        const baru = res?.data?.id;
        toast.success("Event dibuat");
        navigate(baru ? `/super-admin/events/${baru}/edit` : "/super-admin/events");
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
    <div className="mx-auto max-w-5xl space-y-4 sm:space-y-6">
      <PageHeader
        title="Tambah Event"
        description="Buat event baru dan hubungkan ke festival yang sesuai."
        backTo="/super-admin/events"
        backLabel="Daftar event"
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <EventForm mode="create" loading={mutation.isPending} onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
