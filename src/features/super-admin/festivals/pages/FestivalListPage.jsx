import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";

import { useFestivals } from "../hooks/useFestivals";
import { useDeleteFestival } from "../hooks/useDeleteFestival";
import FestivalList from "../components/FestivalList";
import LoadingState from "@/components/shared/LoadingState";
import PageHeader from "@/components/shared/PageHeader";

export default function FestivalListPage() {
  const { data, isLoading } = useFestivals();
  const deleteMutation = useDeleteFestival();

  const festivals = data?.data || [];

  const handleDelete = (id) => {
    if (window.confirm("Hapus festival?")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <LoadingState bentuk="kartu" label="Memuat festival…" />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">

      <PageHeader
        title="Festival"
        description="Kelola seluruh festival yang tersedia"
        actions={<>
<Link
            to="/super-admin/festivals/create"
            className="
              inline-flex items-center gap-2
              rounded-xl
              bg-gradient-to-r
              from-[#2a7d4b]
              to-[#2a7d4bcc]
              px-5 py-3
              text-sm font-semibold
              text-white
              
              transition-all
             
              hover:from-[#2a7d4b]
              hover:to-[#2a7d4bcc]
            "
          >
            <CalendarDays size={18} />
            Tambah Festival
          </Link>
        </>}
      />

      <FestivalList
        festivals={festivals}
        onDelete={handleDelete}
      />

    </div>
  );
}