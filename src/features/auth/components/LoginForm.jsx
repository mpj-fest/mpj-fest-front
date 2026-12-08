import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { loginSchema } from "../schemas/loginSchema";
import { useLogin } from "../hooks/useLogin";

import { useAuthStore } from "@/app/store/authStore";
import { Link, useNavigate } from "react-router-dom";

export default function LoginForm() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const authStore = useAuthStore();

  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const redirectByRole = (role) => {
    switch (role) {
      case "peserta":
        navigate("/participant");
        break;

      case "juri":
        navigate("/judge");
        break;

      case "admin_event":
        navigate("/admin-event");
        break;

      case "super_admin":
        navigate("/super-admin");
        break;

      case "sopir":
        navigate("/sopir");
        break;

      default:
        navigate("/");
    }
  };

  const onSubmit = async (values) => {
    setSubmitError("");
    try {
      const response =
        await loginMutation.mutateAsync(values);

      const user = response?.data;

      if (!user) {
        throw new Error(
          "Respons login tidak valid."
        );
      }

      authStore.login(
        user,
        response.token
      );

      redirectByRole(user.role);
    } catch (error) {
      setSubmitError(error?.response?.data?.message || "Belum bisa masuk. Silakan coba lagi.");
    }
  };

  const fieldClass = "h-12 w-full rounded-xl border border-green-900/15 bg-green-50 px-3 text-base text-green-900 outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 aria-invalid:border-red-600";

  return (
    <div className="min-w-0 rounded-3xl border border-green-900/10 bg-white p-4 text-green-900 shadow-xl sm:p-7 lg:row-span-2">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" aria-label="Formulir masuk">
        {submitError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{submitError}</p>}
        <div>
          <label htmlFor="login-username" className="mb-1.5 block text-sm font-semibold">Email, NIP, atau NIAM</label>
          <input id="login-username" autoComplete="username" autoCapitalize="none" spellCheck={false} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "login-username-error" : undefined} className={fieldClass} {...register("email")} />
          {errors.email && <p id="login-username-error" role="alert" className="mt-1.5 text-sm text-red-700">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold">Sandi</label>
          <div className="relative">
            <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "login-password-error" : undefined} className={`${fieldClass} pr-12`} {...register("password")} />
            <button type="button" aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"} onClick={() => setShowPassword((show) => !show)} className="absolute right-0 top-0 grid size-12 place-items-center rounded-xl text-green-700 hover:text-green-900">
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
          {errors.password && <p id="login-password-error" role="alert" className="mt-1.5 text-sm text-red-700">{errors.password.message}</p>}
          <Link to="/lupa-sandi" className="inline-flex min-h-11 items-center text-sm font-semibold text-green-700 hover:underline">Lupa sandi?</Link>
        </div>
        <button type="submit" disabled={loginMutation.isPending} className="min-h-12 w-full rounded-xl bg-primary px-4 font-semibold text-white transition-colors hover:bg-green-600 disabled:opacity-65">
          {loginMutation.isPending ? "Sedang masuk…" : "Masuk"}
        </button>
      </form>
      <div className="mt-5 border-t border-green-900/10 pt-4">
        <p className="text-sm font-semibold">Belum punya akun?</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <Link to="/register" className="flex min-h-11 items-center justify-center rounded-xl border border-green-900/15 bg-green-50 px-2 py-2 text-center text-sm font-semibold text-green-700 hover:bg-green-100">Daftar peserta umum</Link>
          <Link to="/klaim-akun" className="flex min-h-11 items-center justify-center rounded-xl border border-green-900/15 bg-green-50 px-2 py-2 text-center text-sm font-semibold text-green-700 hover:bg-green-100">Klaim akun pesantren</Link>
        </div>
      </div>
    </div>
  );
}
