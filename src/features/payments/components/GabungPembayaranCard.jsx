import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Layers, Loader2 } from "lucide-react";

import api from "@/lib/axios";
import { getRoleBasePath } from "@/utils/rolePath";
import { useAuthStore } from "@/app/store/authStore";

const rupiah = (nilai) => `Rp ${Number(nilai || 0).toLocaleString("id-ID")}`;

export default function GabungPembayaranCard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const basePath = getRoleBasePath(user?.role);

  const [dipilih, setDipilih] = useState([]);
  const [loading, setLoading] = useState(false);

  const { data } = useQuery({
    queryKey: ["payments-pending"],
    queryFn: async () => {
      const { data } = await api.get("/payments/pending");
      return data?.data ?? [];
    },
  });

  const tagihan = (data ?? []).filter((row) => row.htm > 0);
  const unikOrder = new Set(tagihan.map((row) => row.order_id));

  // Bila semua tagihan sudah satu order, tidak perlu digabung lagi.
  if (tagihan.length < 2 || unikOrder.size < 2) return null;

  const toggle = (id) => {
    setDipilih((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const total =
    tagihan
      .filter((row) => dipilih.includes(row.registration_id))
      .reduce((sum, row) => sum + Number(row.htm || 0), 0) || 0;

  const gabung = async () => {
    if (dipilih.length < 2) {
      toast.error("Pilih minimal dua tagihan.");
      return;
    }

    setLoading(true);
    try {
      const { data: res } = await api.post("/payments/combine", {
        registration_ids: dipilih,
      });

      toast.success(res?.message || "Tagihan digabung menjadi satu invoice.");
      setDipilih([]);
      queryClient.invalidateQueries();
      navigate(`${basePath}/payments/invoice/${res?.data?.order_id}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menggabungkan tagihan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-6">
      <div className="flex items-center gap-2">
        <Layers size={18} className="text-emerald-700" />
        <h3 className="font-semibold text-emerald-900">
          Bayar Beberapa Lomba Sekaligus
        </h3>
      </div>

      <p className="mt-2 text-sm text-emerald-800/80">
        Pilih tagihan yang ingin digabung. Semua tagihan terpilih akan memakai
        SATU invoice dan cukup satu kali transfer.
      </p>

      <div className="mt-4 space-y-2">
        {tagihan.map((row) => (
          <label
            key={row.registration_id}
            className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-white px-4 py-3"
          >
            <span className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={dipilih.includes(row.registration_id)}
                onChange={() => toggle(row.registration_id)}
                className="h-4 w-4 accent-emerald-600"
              />
              <span className="text-sm font-medium text-slate-700">
                {row.event_name}
              </span>
            </span>

            <span className="text-sm text-slate-600">{rupiah(row.htm)}</span>
          </label>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-emerald-900">
          Dipilih {dipilih.length} • {rupiah(total)}
        </span>

        <button
          type="button"
          onClick={gabung}
          disabled={loading || dipilih.length < 2}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Layers size={16} />
          )}
          Gabung jadi 1 Invoice
        </button>
      </div>
    </div>
  );
}
