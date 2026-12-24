import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";

import { nipSchema } from "../schemas/claimPesantrenSchema";

// Jeda setelah ketikan terakhir, supaya satu NIP tidak menjadi banyak permintaan.
const JEDA_CARI = 700;
const PANJANG_NIP = 7;

/**
 * Pencarian pesantren berdasarkan NIP (Nomor Induk Pesantren).
 * Hanya menerima angka. NIP lengkap (7 digit) dicari otomatis; tombol tetap ada
 * untuk pencarian ulang atau NIP dengan panjang lain.
 */
export default function NipSearchForm({ onSearch, onUbah, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(nipSchema),
    defaultValues: { nip: "" },
  });

  const jeda = useRef(null);

  useEffect(() => () => clearTimeout(jeda.current), []);

  const submit = (values) => {
    clearTimeout(jeda.current);
    onSearch(values.nip.replace(/\D/g, ""));
  };

  const saatDiketik = (nip) => {
    clearTimeout(jeda.current);
    onUbah?.();

    if (nip.length === PANJANG_NIP) {
      jeda.current = setTimeout(() => onSearch(nip), JEDA_CARI);
    }
  };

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
                  // NIP hanya angka: buang karakter non-digit
                  e.target.value = e.target.value.replace(/\D/g, "");
                  saatDiketik(e.target.value);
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
          className="h-12 w-full rounded-2xl bg-green-800 hover:bg-green-700 font-semibold text-white transition disabled:opacity-60"
        >
          {loading ? "Mencari…" : "Cari Pesantren"}
        </button>
      </form>
    </div>
  );
}
