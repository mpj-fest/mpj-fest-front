import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CheckCircle2, Layers, Loader2, ReceiptText } from "lucide-react";

import api from "@/lib/axios";
import { getRoleBasePath } from "@/utils/rolePath";
import { useAuthStore } from "@/app/store/authStore";
import { rencanaBayar } from "../rencanaBayar";

const rupiah = (nilai) => `Rp ${Number(nilai || 0).toLocaleString("id-ID")}`;

/**
 * Total tagihan peserta: semua lomba yang belum lunas dijumlah menjadi satu
 * nominal transfer. Tagihan yang dicentang saja yang masuk ke invoice; bawaan
 * semua tercentang sehingga peserta cukup menekan tombol bayar.
 */
export default function TotalTagihanCard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const basePath = getRoleBasePath(user?.role);

  const [dipilih, setDipilih] = useState(null);
  const [loading, setLoading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["payments-pending"],
    queryFn: async () => {
      const { data } = await api.get("/payments/pending");
      return data ?? { data: [], summary: null };
    },
  });

  const tagihan = data?.data ?? [];
  const ringkasan = data?.summary ?? null;
  const idSemua = useMemo(
    () => tagihan.map((row) => row.registration_id),
    [tagihan],
  );
  const dipilihIds = dipilih ?? idSemua;

  const total = tagihan
    .filter((row) => dipilihIds.includes(row.registration_id))
    .reduce((sum, row) => sum + Number(row.harga || 0), 0);

  const kodeUnik = useMemo(() => {
    if (!dipilihIds.length) return 0;
    const terkecil = Math.min(...dipilihIds);
    return 100 + (terkecil % 900);
  }, [dipilihIds]);

  const subtotal = tagihan
    .filter((row) => dipilihIds.includes(row.registration_id))
    .reduce((sum, row) => sum + Number(row.gross || 0), 0);
  const potongan = subtotal - total;

  if (isLoading || !ringkasan || tagihan.length === 0) return null;

  const rencana = rencanaBayar(tagihan, dipilihIds);
  const sudahSatuInvoice =
    rencana.aksi === "semua" && (ringkasan.invoice ?? []).length === 1;

  const bayar = async () => {
    setLoading(true);
    try {
      let orderId = rencana.orderId;

      if (rencana.aksi === "semua" || rencana.aksi === "gabung") {
        const { data: res } = await api.post(
          "/payments/combine",
          rencana.aksi === "semua"
            ? { semua: true }
            : { registration_ids: rencana.ids },
        );
        orderId = res?.data?.order_id;
      } else if (rencana.aksi === "pisah") {
        const { data: res } = await api.post(
          `/payments/invoice/${rencana.orderId}/pisah`,
          { registration_id: rencana.ids[0] },
        );
        orderId = res?.data?.order_id;
      }

      queryClient.invalidateQueries();
      navigate(`${basePath}/payments/${orderId}`);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Gagal menyiapkan tagihan gabungan.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white">
      <div className="flex items-start justify-between gap-4 border-b border-emerald-100 bg-emerald-50/60 p-5">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-emerald-600 p-2 text-white">
            <ReceiptText size={18} />
          </span>
          <div>
            <h3 className="font-semibold text-emerald-900">Total Tagihan</h3>
            <p className="mt-1 text-sm text-emerald-800/80">
              {tagihan.length} tagihan belum lunas, cukup satu kali transfer.
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-emerald-700/70">
            Total transfer
          </p>
          <p className="text-xl font-black text-emerald-900">
            {rupiah(total + kodeUnik)}
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {tagihan.map((row) => (
          <label
            key={row.registration_id}
            className="flex cursor-pointer items-center justify-between gap-4 px-5 py-3"
          >
            <span className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={dipilihIds.includes(row.registration_id)}
                onChange={() =>
                  setDipilih(
                    dipilihIds.includes(row.registration_id)
                      ? dipilihIds.filter((id) => id !== row.registration_id)
                      : [...dipilihIds, row.registration_id],
                  )
                }
                className="h-4 w-4 accent-emerald-600"
              />
              <span>
                {row.peserta_nama && (
                  <span className="block text-sm font-semibold text-slate-800">
                    {row.peserta_nama}
                  </span>
                )}
                <span
                  className={
                    row.peserta_nama
                      ? "block text-xs text-slate-500"
                      : "block text-sm font-medium text-slate-700"
                  }
                >
                  {row.event_name}
                </span>
                {Number(row.discount || 0) > 0 && (
                  <span className="text-xs text-emerald-700">
                    {row.discount_label || "Potongan"} −
                    {rupiah(row.discount)}
                  </span>
                )}
              </span>
            </span>

            <span className="text-sm font-semibold text-slate-700">
              {rupiah(row.harga)}
            </span>
          </label>
        ))}
      </div>

      <div className="space-y-1 border-t border-slate-100 px-5 py-4 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span>{rupiah(subtotal)}</span>
        </div>
        {potongan > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>Potongan</span>
            <span>−{rupiah(potongan)}</span>
          </div>
        )}
        <div className="flex justify-between text-slate-600">
          <span>Kode unik</span>
          <span>{rupiah(kodeUnik)}</span>
        </div>
        <div className="flex justify-between border-t border-dashed border-slate-200 pt-1 text-base font-bold text-slate-900">
          <span>Satu kali transfer</span>
          <span>{rupiah(total + kodeUnik)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-slate-500">
          <CheckCircle2 size={14} className="text-emerald-600" />
          {rencana.aksi === "kosong"
            ? "Centang minimal satu tagihan untuk membayar."
            : sudahSatuInvoice
              ? "Semua tagihan sudah dalam satu invoice."
              : dipilihIds.length === 1
                ? "Hanya tagihan yang dicentang yang dibayar."
                : `${dipilihIds.length} tagihan dibayar dalam satu invoice.`}
        </p>

        <button
          type="button"
          onClick={bayar}
          disabled={loading || rencana.aksi === "kosong"}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Layers size={16} />
          )}
          {sudahSatuInvoice || dipilihIds.length <= 1
            ? "Bayar tagihan"
            : "Gabung dan bayar"}
        </button>
      </div>
    </div>
  );
}
