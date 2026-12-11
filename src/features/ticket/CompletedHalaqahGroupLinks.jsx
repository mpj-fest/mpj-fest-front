import { useQuery } from "@tanstack/react-query";
import { ticketApi } from "./api/ticketApi";
import { completedGroupLinksEnabled } from "./completedGroupLinks";
import HalaqahGroupLinks from "./HalaqahGroupLinks";

export default function CompletedHalaqahGroupLinks({ registrationId, form }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["ticket", registrationId],
    queryFn: () => ticketApi.getTicket(registrationId),
    enabled: completedGroupLinksEnabled(form),
    retry: false,
  });
  if (isPending) return <p className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">Menyiapkan tautan grup WhatsApp…</p>;
  if (isError || !data?.data?.halaqah) return <p role="alert" className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">Tautan grup belum bisa dimuat. Buka tiket untuk mencoba kembali atau hubungi panitia.</p>;
  return <HalaqahGroupLinks ticket={data.data} registrationId={registrationId} />;
}
