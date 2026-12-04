const LABELS = {
  settlement: "Lunas",
  pending: "Menunggu Pembayaran",
  menunggu_verifikasi: "Menunggu Verifikasi",
  expire: "Kadaluarsa",
  expired: "Hangus",
  success: "Lunas",
  cancel: "Dibatalkan",
};

const STYLES = {
  settlement: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  menunggu_verifikasi: "bg-indigo-100 text-indigo-700",
  expire: "bg-red-100 text-red-600",
  expired: "bg-red-100 text-red-600",
  success: "bg-green-100 text-green-700",
  cancel: "bg-red-100 text-red-600",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
        STYLES[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {LABELS[status] || status}
    </span>
  );
}
