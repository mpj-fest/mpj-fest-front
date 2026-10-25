import { useState } from "react";
import { toast } from "sonner";
import {
  Trash2,
  RotateCcw,
  Sparkles,
  Trophy,
  CalendarDays,
  CalendarClock,
  MessageCircle,
  Building2,
  Users,
  AlertTriangle,
} from "lucide-react";

import LoadingState from "@/components/shared/LoadingState";
import ListEmpty from "@/components/shared/ListEmpty";
import {
  useTrashItems,
  useRestoreTrashItem,
  useForceDeleteTrashItem,
} from "../hooks/useTrash";

const TABS = [
  { key: "", label: "Semua" },
  { key: "festivals", label: "Festival" },
  { key: "events", label: "Event" },
  { key: "timelines", label: "Timeline" },
  { key: "contacts", label: "Kontak" },
  { key: "institutions", label: "Pesantren" },
  { key: "admin_pesantren", label: "Akun Admin Pesantren" },
  { key: "judges", label: "Juri" },
];

// tipe item (dari API) -> segmen URL restore/hapus + tampilan
const TYPE_META = {
  festival: { path: "festivals", label: "Festival", icon: Trophy },
  event: { path: "events", label: "Event", icon: CalendarDays },
  timeline: { path: "timelines", label: "Timeline", icon: CalendarClock },
  contact: { path: "contacts", label: "Kontak", icon: MessageCircle },
  institution: { path: "institutions", label: "Pesantren", icon: Building2 },
  admin_pesantren: { path: "admin_pesantren", label: "Akun Admin Pesantren", icon: Users },
  judge: { path: "judges", label: "Juri", icon: Users },
};

const formatTanggal = (value) =>
  value
    ? new Date(value).toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "-";

const detailText = (item) => {
  const d = item.data || {};
  switch (item.type) {
    case "festival":
      return `${d.event_count ?? 0} event ikut tersimpan di sampah`;
    case "event":
    case "timeline":
      return d.festival ? `Festival: ${d.festival}` : "";
    case "contact":
      return d.number || "";
    case "institution":
      return [d.nip ? `NIP ${d.nip}` : "belum ada NIP", d.kota, d.region].filter(Boolean).join(" · ");
    case "admin_pesantren":
      return [d.pesantren, d.email].filter(Boolean).join(" · ");
    case "judge":
      return d.email || "";
    default:
      return "";
  }
};

export default function TrashPage() {
  const [tab, setTab] = useState("");
  const [busyKey, setBusyKey] = useState(null);

  const { data, isLoading } = useTrashItems(tab);
  const restoreMutation = useRestoreTrashItem();
  const forceDeleteMutation = useForceDeleteTrashItem();

  const items = data?.data || [];

  const handleRestore = async (item) => {
    const meta = TYPE_META[item.type];
    const key = `${item.type}-${item.id}`;
    try {
      setBusyKey(key);
      const res = await restoreMutation.mutateAsync({ type: meta.path, id: item.id });
      toast.success(res?.message || "Data dipulihkan");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal memulihkan data");
    } finally {
      setBusyKey(null);
    }
  };

  const handleForceDelete = async (item) => {
    const meta = TYPE_META[item.type];
    const tambahan =
      item.type === "festival"
        ? "\n\nSeluruh event, pendaftar, riwayat pembayaran, karya, dan nilai di festival ini ikut terhapus."
        : item.type === "event"
          ? "\n\nSeluruh pendaftar, riwayat pembayaran, karya, dan nilai di event ini ikut terhapus."
          : "";

    const yakin = window.confirm(
      `Hapus PERMANEN ${meta.label.toLowerCase()} "${item.nama}"?${tambahan}\n\nTindakan ini tidak bisa dibatalkan.`
    );
    if (!yakin) return;

    const key = `${item.type}-${item.id}`;
    try {
      setBusyKey(key);
      const res = await forceDeleteMutation.mutateAsync({ type: meta.path, id: item.id });
      toast.success(res?.message || "Data dihapus permanen");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus permanen");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={12} />
            Pembersihan Data
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Sampah</h1>
          <p className="mt-2 text-slate-500">
            Data yang dihapus masuk ke sini lebih dulu. Pulihkan bila keliru, atau hapus permanen untuk
            membersihkan data seed/dummy.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <AlertTriangle size={18} className="mt-0.5 shrink-0" />
        <p>
          Hapus permanen tidak bisa dibatalkan. Pendaftar dan riwayat pembayaran tidak masuk Sampah;
          keduanya dihapus permanen langsung dari halaman Pembayaran.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key || "all"}
            onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === t.key
                ? "bg-[#2a7d4b] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState label="Memuat sampah…" />
      ) : items.length === 0 ? (
        <ListEmpty
          icon={Trash2}
          title="Sampah kosong"
          description="Belum ada data yang dihapus untuk kategori ini."
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-100">
            {items.map((item) => {
              const meta = TYPE_META[item.type] || { label: item.type, icon: Trash2 };
              const Icon = meta.icon;
              const key = `${item.type}-${item.id}`;
              const busy = busyKey === key;

              return (
                <li
                  key={key}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">{item.nama}</p>
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-slate-600">{meta.label}</span>
                        {detailText(item) ? ` · ${detailText(item)}` : ""}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Dihapus {formatTanggal(item.deleted_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      disabled={busy}
                      onClick={() => handleRestore(item)}
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                    >
                      <RotateCcw size={12} />
                      Pulihkan
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => handleForceDelete(item)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={12} />
                      Hapus permanen
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
