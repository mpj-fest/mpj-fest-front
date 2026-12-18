import {
useParams,
useNavigate,
Link,
} from "react-router-dom";

import EventForm from "../components/EventForm";
import PosterField from "../components/PosterField";
import EventPanitiaCard from "../components/EventPanitiaCard";
import EventSopirCard from "../components/EventSopirCard";
import EventPricingPanel from "../components/EventPricingPanel";

import { toast } from "sonner";

import { useEvent } from "../hooks/useEvent";
import { useUpdateEvent } from "../hooks/useUpdateEvent";

export default function EditEventPage() {
const { id } =
useParams();

const navigate =
useNavigate();

const {
data,
isLoading,
} = useEvent(id);

const mutation =
useUpdateEvent();

if (isLoading) {
return ( <div className="max-w-5xl mx-auto px-4 py-8"> <div className="animate-pulse rounded-3xl border border-slate-200 bg-white p-8"> <div className="mb-4 h-8 w-48 rounded bg-slate-200" /> <div className="mb-8 h-4 w-72 rounded bg-slate-100" />


      <div className="space-y-4">
        <div className="h-12 rounded-xl bg-slate-100" />
        <div className="h-12 rounded-xl bg-slate-100" />
        <div className="h-12 rounded-xl bg-slate-100" />
        <div className="h-40 rounded-xl bg-slate-100" />
      </div>
    </div>
  </div>
);


}

const handleSubmit = (
payload
) => {
mutation.mutate(
{
id,
payload,
},
{
onSuccess: () => {
toast.success("Event berhasil diperbarui");
navigate(
"/super-admin/events"
);
},
onError: (err) => {
const message =
err?.response?.data?.message ||
err?.message ||
"Event gagal diperbarui";

const errors = err?.response?.data?.errors;
const detail = errors
? Object.values(errors).flat().join(" ")
: "";

toast.error(
detail ? `${message} (${detail})` : message
);
},
}
);
};

return ( <div className="max-w-5xl mx-auto px-4 py-8"> <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white/80 backdrop-blur-xl">


    <div className="border-b border-slate-100 p-8">
      <h1 className="text-3xl font-bold text-slate-900">
        Edit Event
      </h1>

      <p className="mt-2 text-slate-500">
        Perbarui informasi event dan pastikan data tetap akurat.
      </p>
    </div>

    <div className="space-y-6 p-4 sm:p-8">
      <PosterField
        eventId={id}
        posterUrl={data?.data?.poster_url || ""}
      />

      <EventPanitiaCard
        eventId={id}
        festivalId={data?.data?.festival_id}
      />

      <EventSopirCard eventId={id} />

      {data?.data?.jenis === "non_lomba" && (
        <Link to={`/super-admin/events/${id}/halaqah`} className="block rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 hover:bg-emerald-100">
          <span className="font-bold">Pengaturan Pemetaan Halaqah →</span>
          <span className="mt-1 block text-sm">Form dinamis, komisi, dan grup WhatsApp. Fitur baru berlaku setelah diaktifkan dan sebuah versi diterbitkan.</span>
        </Link>
      )}
      {data?.data?.jenis === "non_lomba" && (
        <Link to={`/super-admin/events/${id}/halaqah/accommodation`} className="block rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 hover:bg-emerald-100">
          <span className="font-bold">Penginapan Halaqah →</span>
          <span className="mt-1 block text-sm">Master kamar, sesi check-in pemicu, dan antrean pelayanan. Aktifkan hanya setelah kamar dan sesi siap.</span>
        </Link>
      )}
      {data?.data?.jenis === "non_lomba" && (
        <Link to={`/super-admin/events/${id}/halaqah/evaluation`} className="block rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 hover:bg-emerald-100">
          <span className="font-bold">Kuesioner Evaluasi Halaqah →</span>
          <span className="mt-1 block text-sm">Pertanyaan evaluasi pasca-acara, skala nilai, dan rekap jawaban peserta. Tidak mengunci tiket.</span>
        </Link>
      )}
      <EventPricingPanel
        eventId={id}
        jenisEvent={data?.data?.jenis}
      />

      <EventForm
        mode="edit"
        defaultValues={
          data?.data
        }
        loading={
          mutation.isPending
        }
        onSubmit={
          handleSubmit
        }
      />
    </div>

  </div>
</div>


);
}
