import { Award, Calendar, CreditCard } from "lucide-react";

import ActionCard from "@/components/dashboard/ActionCard";

const AKSI = [
  { title: "Daftar Event", description: "Jadwal, lokasi, dan biaya", icon: Calendar, to: "/participant/events" },
  { title: "Pembayaran", description: "Tagihan dan bukti transfer", icon: CreditCard, to: "/participant/payments" },
  { title: "Sertifikat", description: "Unduh setelah diterbitkan", icon: Award, to: "/participant/certificates" },
];

export default function QuickAction() {
  return (
    <nav aria-label="Pintasan" className="grid gap-3 md:grid-cols-3">
      {AKSI.map((item) => (
        <ActionCard key={item.to} {...item} />
      ))}
    </nav>
  );
}
