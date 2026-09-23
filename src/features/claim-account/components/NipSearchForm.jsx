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
      <h3 className="text-xl font-bold text-slate-900">Pencarian NIP</h3>

      <p className="mt-2 text-slate-500">
        Masukkan <strong>Nomor Induk Pesantren (NIP)</strong> untuk mencari data
        pesantren Anda.
      </p>

      <p className="mt-1 text-xs text-slate-400">
        NIP = Nomor Induk Pesantren · NIAM = Nomor Induk Anggota Media (untuk
        login anggota)
      </p>

      <form onSubmit={handleSubmit(submit)} className="mt-8 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Nomor NIP
            <span className="block text-xs font-normal text-slate-400">
              Nomor Induk Pesantren
            </span>
          </label>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              inputMode="numeric"
              maxLength={20}
              placeholder="Contoh: 2601008"
              className="h-12 w-full rounded-2xl border border-slate-200 pl-11 pr-4 text-lg outline-none transition focus:border-emerald-500"
              {...register("nip", {
                onChange: (e) => {
                  // NIP hanya angka — buang karakter non-digit
                  e.target.value = e.target.value.replace(/\D/g, "");
                },
              })}
            />
          </div>

          {errors.nip && (
            <p className="mt-2 text-sm text-red-500">{errors.nip.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] font-semibold text-white transition hover:shadow-md disabled:opacity-60"
        >
          {loading ? "Mencari…" : "Cari Pesantren"}
        </button>
      </form>
    </div>
  );
}
