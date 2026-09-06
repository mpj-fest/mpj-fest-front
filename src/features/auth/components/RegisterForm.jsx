import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Building2, Loader2, MapPin, School, Search, X } from "lucide-react";

import { registerSchema } from "../schemas/registerSchema";
import { useRegister } from "../hooks/useRegister";
import { searchPesantren } from "../api/pesantrenApi";

import { useAuthStore } from "@/app/store/authStore";

const inputClass =
  "h-14 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 shadow-sm transition-all duration-300 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

export default function RegisterForm() {
  const navigate = useNavigate();
  const authStore = useAuthStore();
  const registerMutation = useRegister();

  const [pondokQuery, setPondokQuery] = useState("");
  const [pondokResults, setPondokResults] = useState([]);
  const [pondokLoading, setPondokLoading] = useState(false);
  const [selectedPondok, setSelectedPondok] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [whatsapp, setWhatsapp] = useState("");
  const searchBoxRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  // Cari pondok (debounce 400ms) — tanpa NIAM
  useEffect(() => {
    const term = pondokQuery.trim();
    if (term.length < 3) {
      setPondokResults([]);
      return;
    }

    setPondokLoading(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchPesantren(term);
        setPondokResults(results || []);
      } catch {
        setPondokResults([]);
      } finally {
        setPondokLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [pondokQuery]);

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const onClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const pickPondok = (p) => {
    setSelectedPondok(p);
    setPondokQuery("");
    setShowResults(false);
    setPondokResults([]);
  };

  const onSubmit = async (values) => {
    try {
      const response = await registerMutation.mutateAsync({
        nama: values.nama,
        email: values.email,
        password: values.password,
        whatsapp: whatsapp.trim() || null,
        pesantren: selectedPondok?.name || null,
        pesantren_region: selectedPondok?.region || null,
        alamat_pondok: selectedPondok?.alamat || null,
      });

      authStore.login(response.data, response.token);
      toast.success("Registrasi berhasil");
      navigate("/participant");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registrasi gagal");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* NAMA */}
      <div>
        <label className={labelClass}>Nama Lengkap</label>
        <input {...register("nama")} placeholder="Masukkan nama lengkap" className={inputClass} />
        {errors.nama && <p className="mt-2 text-sm text-red-500">{errors.nama.message}</p>}
      </div>

      {/* EMAIL */}
      <div>
        <label className={labelClass}>Email</label>
        <input type="email" {...register("email")} placeholder="nama@email.com" className={inputClass} />
        {errors.email && <p className="mt-2 text-sm text-red-500">{errors.email.message}</p>}
      </div>

      {/* WHATSAPP (opsional) */}
      <div>
        <label className={labelClass}>
          No. WhatsApp <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <input
          type="tel"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="08xxxxxxxxxx — untuk info pembayaran & acara"
          className={inputClass}
        />
      </div>

      {/* PASSWORD */}
      <div>
        <label className={labelClass}>Password</label>
        <input type="password" {...register("password")} placeholder="Minimal 8 karakter" className={inputClass} />
        {errors.password && <p className="mt-2 text-sm text-red-500">{errors.password.message}</p>}
      </div>

      {/* KONFIRMASI PASSWORD */}
      <div>
        <label className={labelClass}>Konfirmasi Password</label>
        <input type="password" {...register("confirmPassword")} placeholder="Ulangi password" className={inputClass} />
        {errors.confirmPassword && <p className="mt-2 text-sm text-red-500">{errors.confirmPassword.message}</p>}
      </div>

      {/* ── ASAL PONDOK (opsional, tanpa NIAM) ── */}
      <div className="rounded-3xl border border-slate-200 bg-slate-50/60 p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <School size={16} className="text-emerald-600" />
          Asal Pondok <span className="font-normal text-slate-400">(opsional)</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Ketik minimal 3 huruf nama pondokmu, lalu pilih dari daftar — alamat
          & wilayah terisi otomatis.
        </p>

        {selectedPondok ? (
          <div className="mt-4 flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <Building2 size={18} />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900">{selectedPondok.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <MapPin size={11} />
                  {selectedPondok.region || "-"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {selectedPondok.alamat || "-"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPondok(null)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm transition hover:text-red-500"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div ref={searchBoxRef} className="relative mt-3">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={pondokQuery}
              onChange={(e) => {
                setPondokQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              placeholder="Cari nama pondok/pesantren…"
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm shadow-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />

            {showResults && pondokQuery.trim().length >= 3 && (
              <div className="absolute z-20 mt-2 max-h-60 w-full overflow-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
                {pondokLoading ? (
                  <p className="flex items-center justify-center gap-2 py-4 text-sm text-slate-400">
                    <Loader2 size={14} className="animate-spin" />
                    Mencari…
                  </p>
                ) : pondokResults.length === 0 ? (
                  <p className="py-4 text-center text-sm text-slate-400">
                    Pondok tidak ditemukan. Kamu bisa kosongkan atau tulis
                    manual nanti.
                  </p>
                ) : (
                  pondokResults.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => pickPondok(p)}
                      className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-emerald-50"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                        <Building2 size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800">
                          {p.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {p.region || "-"} · {p.alamat || "-"}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* SUBMIT */}
      <button
        type="submit"
        disabled={registerMutation.isPending}
        className="h-14 w-full rounded-2xl bg-gradient-to-r from-green-500 to-green-600 font-semibold text-white shadow-[0_15px_35px_rgba(34,197,94,.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_45px_rgba(34,197,94,.35)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {registerMutation.isPending ? (
          <span className="flex items-center justify-center gap-3">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Memproses...
          </span>
        ) : (
          "Daftar Sekarang"
        )}
      </button>
    </form>
  );
}
