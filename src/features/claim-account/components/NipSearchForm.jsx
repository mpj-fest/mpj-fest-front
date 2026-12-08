import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";

import { nipSchema } from "../schemas/claimPesantrenSchema";

/**
 * Pencarian pesantren berdasarkan NIP (Nomor Induk Pesantren).
 * Hanya menerima angka.
 */
export default function NipSearchForm({ onSearch, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(nipSchema),
    defaultValues: { nip: "" },
  });

  const submit = (values) => onSearch(values.nip.replace(/\D/g, ""));

  return (
    <div>
      <h2 id="nip-search-title" className="text-xl font-extrabold text-green-900">Cari data pesantren</h2>
      <p className="mt-1 text-sm text-slate-600">Masukkan NIP yang terdaftar di MPJ Apps.</p>
      <form aria-labelledby="nip-search-title" onSubmit={handleSubmit(submit)} className="mt-5 space-y-4">
        <div>
          <label htmlFor="claim-nip" className="mb-2 block text-sm font-medium text-slate-700">
            Nomor Induk Pesantren (NIP)
          </label>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
            />

            <input
              id="claim-nip"
              aria-invalid={!!errors.nip}
              aria-describedby={errors.nip ? "claim-nip-error" : undefined}
              inputMode="numeric"
              maxLength={20}
              placeholder="Contoh: 2601008"
              className="h-12 w-full rounded-2xl border border-green-900/15 pl-11 pr-4 text-lg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              {...register("nip", {
                onChange: (e) => {
                  // NIP hanya angka — buang karakter non-digit
                  e.target.value = e.target.value.replace(/\D/g, "");
                },
              })}
            />
          </div>

          {errors.nip && (
            <p id="claim-nip-error" role="alert" className="mt-2 text-sm text-red-700">{errors.nip.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-2xl bg-green-800 hover:bg-green-700 font-semibold text-white transition hover:shadow-md disabled:opacity-60"
        >
          {loading ? "Mencari…" : "Cari Pesantren"}
        </button>
      </form>
    </div>
  );
}
