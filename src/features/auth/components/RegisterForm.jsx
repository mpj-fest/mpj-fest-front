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
  "h-14 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 shadow-sm transition-all duration-300 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none";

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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className={labelClass}>Nama Lengkap</label>
        <input {...register("nama")} placeholder="Masukkan nama lengkap" className={inputClass} />
        {errors.nama && <p className="mt-2 text-sm text-red-500">{errors.nama.message}</p>}
      </div>

      <div>
        <label className={labelClass}>Email</label>
        <input type="email" {...register("email")} placeholder="nama@email.com" className={inputClass} />
        {errors.email && <p className="mt-2 text-sm text-red-500">{errors.email.message}</p>}
      </div>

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

      <div>
        <label className={labelClass}>Password</label>
        <input type="password" {...register("password")} placeholder="Minimal 8 karakter" className={inputClass} />
        {errors.password && <p className="mt-2 text-sm text-red-500">{errors.password.message}</p>}
      </div>

      <div>
        <label className={labelClass}>Konfirmasi Password</label>
        <input type="password" {...register("confirmPassword")} placeholder="Ulangi password" className={inputClass} />
        {errors.confirmPassword && <p className="mt-2 text-sm text-red-500">{errors.confirmPassword.message}</p>}
      </div>

      {/* Asal Pondok (opsional, tanpa NIAM) */}
      <div className="rounded-3xl border border-slate-200 bg-slate-50/60 p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <School size={16} className="text-emerald-600" />
          Asal Pondok <span className="font-normal text-slate-400">(opsional)</span>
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
        className="h-14 w-full rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] font-semibold text-white shadow-[0_15px_35px_rgba(42,125,75,.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_45px_rgba(42,125,75,.35)] disabled:cursor-not-allowed disabled:opacity-60"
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
