const STATUS = {
  settlement: ["Lunas", "bg-green-100 text-green-800 ring-green-300"],
  pending: ["Menunggu Pembayaran", "bg-amber-50 text-amber-800 ring-amber-200"],
  menunggu_verifikasi: ["Menunggu Verifikasi", "bg-indigo-50 text-indigo-800 ring-indigo-200"],
  expired: ["Hangus", "bg-red-50 text-red-700 ring-red-200"],
  cancel: ["Dibatalkan", "bg-slate-100 text-slate-700 ring-slate-200"],
};

const SAMA = { success: "settlement", expire: "expired" };

export default function StatusBadge({ status }) {
  const [label, warna] = STATUS[SAMA[status] || status] || [
    status || "Belum diketahui",
    "bg-slate-100 text-slate-700 ring-slate-200",
  ];

  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${warna}`}
    >
      {label}
    </span>
  );
}
