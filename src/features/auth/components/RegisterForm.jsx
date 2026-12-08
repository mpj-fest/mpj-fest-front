import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { School } from "lucide-react";

import { registerSchema } from "../schemas/registerSchema";
import { useRegister } from "../hooks/useRegister";
import PondokPicker from "@/components/shared/PondokPicker";

import { useAuthStore } from "@/app/store/authStore";

const inputClass =
  "min-h-12 w-full rounded-2xl border border-green-900/15 bg-white/90 px-4 shadow-sm transition-all duration-300 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none";

const labelClass = "mb-2 block text-sm font-medium text-slate-700";

export default function RegisterForm() {
  const navigate = useNavigate();
  const authStore = useAuthStore();
  const registerMutation = useRegister();

  const [whatsapp, setWhatsapp] = useState("");
  const [pondok, setPondok] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values) => {
    try {
      const response = await registerMutation.mutateAsync({
        nama: values.nama,
        email: values.email,
        password: values.password,
        password_confirmation: values.confirmPassword,
        whatsapp: whatsapp.trim() || null,
        pesantren: pondok?.name || null,
        pesantren_region: pondok?.region || null,
        alamat_pondok: pondok?.alamat || null,
      });

      authStore.login(response.data, response.token);
      toast.success("Registrasi berhasil");
      navigate("/participant");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registrasi gagal");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} aria-labelledby="register-heading" className="space-y-4">
      <div>
        <label htmlFor="register-nama" className={labelClass}>Nama Lengkap</label>
        <input id="register-nama" autoComplete="name" aria-invalid={!!errors.nama} aria-describedby={errors.nama ? "register-nama-error" : undefined} {...register("nama")} placeholder="Masukkan nama lengkap" className={inputClass} />
        {errors.nama && <p id="register-nama-error" role="alert" className="mt-2 text-sm text-red-700">{errors.nama.message}</p>}
      </div>

      <div>
        <label htmlFor="register-email" className={labelClass}>Email</label>
        <input id="register-email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "register-email-error" : undefined} type="email" {...register("email")} placeholder="nama@email.com" className={inputClass} />
        {errors.email && <p id="register-email-error" role="alert" className="mt-2 text-sm text-red-700">{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="register-whatsapp" className={labelClass}>WhatsApp (opsional)</label>
        <input id="register-whatsapp" autoComplete="tel"
          type="tel"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="08xxxxxxxxxx"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="register-password" className={labelClass}>Sandi</label>
        <input id="register-password" autoComplete="new-password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "register-password-error" : undefined} type="password" {...register("password")} placeholder="Minimal 8 karakter" className={inputClass} />
        {errors.password && <p id="register-password-error" role="alert" className="mt-2 text-sm text-red-700">{errors.password.message}</p>}
      </div>

      <div>
        <label htmlFor="register-confirmPassword" className={labelClass}>Ulangi Sandi</label>
        <input id="register-confirmPassword" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} aria-describedby={errors.confirmPassword ? "register-confirmPassword-error" : undefined} type="password" {...register("confirmPassword")} placeholder="Ulangi password" className={inputClass} />
        {errors.confirmPassword && <p id="register-confirmPassword-error" role="alert" className="mt-2 text-sm text-red-700">{errors.confirmPassword.message}</p>}
      </div>

      {/* Asal Pondok (opsional, tanpa NIAM) */}
      <div className="rounded-2xl border border-green-900/15 bg-slate-50/60 p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <School size={16} className="text-emerald-600" />
          Asal Pondok (opsional)
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Ketik minimal 3 huruf nama pondokmu, lalu pilih dari daftar — alamat
          & wilayah terisi otomatis.
        </p>

        <PondokPicker value={pondok} onChange={setPondok} />
      </div>

      <button
        type="submit"
        disabled={registerMutation.isPending}
        className="min-h-12 w-full rounded-2xl bg-green-800 hover:bg-green-700 font-semibold text-white shadow-[0_15px_35px_rgba(42,125,75,.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_45px_rgba(42,125,75,.35)] disabled:cursor-not-allowed disabled:opacity-60"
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
