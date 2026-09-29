import StatCard from "@/components/dashboard/StatCard";
import { Calendar, CreditCard, Award } from "lucide-react";

export default function ParticipantStats({
  totalEvents = 0,
  paidCount = 0,
  certificateCount = 0,
}) {
  // Bar progres = rasio ASLI terhadap jumlah event yang diikuti.
  const persen = (bagian) =>
    totalEvents ? Math.round((bagian / totalEvents) * 100) : 0;

  const stats = [
    {
      title: "Event Saya",
      value: totalEvents,
      icon: Calendar,
      tone: "emerald",
    },
    {
      title: "Pembayaran",
      value: paidCount,
      icon: CreditCard,
      tone: "amber",
      progress: persen(paidCount),
      progressLabel: `${paidCount}/${totalEvents}`,
    },
    {
      title: "Sertifikat",
      value: certificateCount,
      icon: Award,
      tone: "sky",
      progress: persen(certificateCount),
      progressLabel: `${certificateCount}/${totalEvents}`,
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {stats.map((item) => (
        <StatCard
          key={item.title}
          title={item.title}
          value={item.value}
          icon={item.icon}
          tone={item.tone}
          description={`Total ${item.title.toLowerCase()}`}
          progress={item.progress}
          progressLabel={item.progressLabel}
        />
      ))}
    </div>
  );
}
