import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { User, Mail, Phone, Lock, ShieldCheck } from "lucide-react";

import { claimPesantrenSchema } from "../schemas/claimPesantrenSchema";
import { useClaimPesantren } from "../hooks/useCheckNip";

/**
 * Form pembuatan akun Admin Pesantren (NIP sudah ditemukan).
 * Satu pesantren hanya boleh punya satu akun admin — pesan 409 ditangani ramah.
 */
export default function PesantrenClaimForm({ pesantren }) {
  const claim = useClaimPesantren();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(claimPesantrenSchema),
    defaultValues: {
      nama: "",
      email: "",
      whatsapp: "",
      password: "",
      password_confirmation: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      const result = await claim.mutateAsync({
        nip: pesantren.nip,
        nama: values.nama,
        email: values.email,
        whatsapp: values.whatsapp || null,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });

      toast.success(
        result.message ||
          "Permohonan diterima. Akun akan aktif setelah disetujui panitia.",
        { duration: 8000 },
      );

      navigate("/login");
    } catch (error) {
      const status = error.response?.status;
      const info = error.response?.data?.data;

      if (status === 429) {
        toast.error(
          "Terlalu banyak percobaan. Tunggu beberapa saat, lalu coba lagi.",
          { duration: 6000 },
        );
        return;
      }

      if (status === 409) {
        toast.error(
          error.response?.data?.message ||
            "Pesantren ini sudah memiliki akun Admin Pesantren.",
          { duration: 8000 },
        );

        if (info?.nama_admin) {
          toast.info(
            `Pemegang akun saat ini: ${info.nama_admin} (${
              info.whatsapp_masked || "-"
            })`,
            { duration: 8000 },
          );
        }

        return;
      }

      const fieldError = error.response?.data?.errors
        ? Object.values(error.response.data.errors)[0]?.[0]
        : null;

      toast.error(
        fieldError ||
          error.response?.data?.message ||
          "Gagal membuat akun. Periksa kembali data yang diisi.",
      );
    }
  };

  const field =
    "h-12 w-full rounded-2xl border border-green-900/15 pl-11 pr-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <div className="mt-6 rounded-2xl border border-green-900/15 bg-white p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <ShieldCheck size={18} className="text-green-700" />
        <h2 id="claim-details" className="text-lg font-bold text-green-900">
          Data Admin Pesantren
        </h2>
      </div>

      <p className="mt-1 text-sm text-slate-500">
        Akun ini akan menjadi pengelola peserta untuk{" "}
        <strong className="text-slate-700">{pesantren.nama}</strong>. Login
        memakai <strong>email</strong> atau <strong>NIP {pesantren.nip}</strong>.
      </p>

      <form aria-labelledby="claim-details" onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label htmlFor="claim-nama" className="mb-2 block text-sm font-medium text-slate-700">Nama Lengkap Pengurus</label>

          <div className="relative">
            <User
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
            />
            <input id="claim-nama" autoComplete="name" aria-invalid={!!errors.nama} aria-describedby={errors.nama ? "claim-nama-error" : undefined}
              placeholder="Nama pengurus pesantren"
              className={field}
              {...register("nama")}
            />
          </div>

          {errors.nama && (
            <p id="claim-nama-error" role="alert" className="mt-1.5 text-sm text-red-700">{errors.nama.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="claim-email" className="mb-2 block text-sm font-medium text-slate-700">Email</label>

          <div className="relative">
            <Mail
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
            />
            <input id="claim-email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "claim-email-error" : undefined}
              type="email"
              placeholder="nama@email.com"
              className={field}
              {...register("email")}
            />
          </div>

          {errors.email && (
            <p id="claim-email-error" role="alert" className="mt-1.5 text-sm text-red-700">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="claim-whatsapp" className="mb-2 block text-sm font-medium text-slate-700">WhatsApp</label>

          <div className="relative">
            <Phone
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
            />
            <input id="claim-whatsapp" autoComplete="tel" aria-invalid={!!errors.whatsapp} aria-describedby={errors.whatsapp ? "claim-whatsapp-error" : undefined}
              inputMode="tel"
              placeholder="08xxxxxxxxxx"
              className={field}
              {...register("whatsapp")}
            />
          </div>

          {errors.whatsapp && (
            <p id="claim-whatsapp-error" role="alert" className="mt-1.5 text-sm text-red-700">
              {errors.whatsapp.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="claim-password" className="mb-2 block text-sm font-medium text-slate-700">Sandi</label>

            <div className="relative">
              <Lock
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
              />
              <input id="claim-password" autoComplete="new-password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "claim-password-error" : undefined}
                type="password"
                placeholder="Minimal 8 karakter"
                className={field}
                {...register("password")}
              />
            </div>

            {errors.password && (
              <p id="claim-password-error" role="alert" className="mt-1.5 text-sm text-red-700">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="claim-password_confirmation" className="mb-2 block text-sm font-medium text-slate-700">Ulangi Sandi</label>

            <div className="relative">
              <Lock
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
              />
              <input id="claim-password_confirmation" autoComplete="new-password" aria-invalid={!!errors.password_confirmation} aria-describedby={errors.password_confirmation ? "claim-password_confirmation-error" : undefined}
                type="password"
                placeholder="Ulangi sandi"
                className={field}
                {...register("password_confirmation")}
              />
            </div>

            {errors.password_confirmation && (
              <p id="claim-password_confirmation-error" role="alert" className="mt-1.5 text-sm text-red-700">
                {errors.password_confirmation.message}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={claim.isPending}
          className="h-12 w-full rounded-2xl bg-green-800 hover:bg-green-700 font-semibold text-white transition hover:shadow-md disabled:opacity-60"
        >
          {claim.isPending ? "Membuat akun…" : "Buat Akun Admin Pesantren"}
        </button>

        <p className="text-xs text-slate-600">
          Dengan klaim ini, akun Anda menjadi satu-satunya pengelola peserta
          pesantren tersebut. Bila sandi hilang atau pengurus berganti, hubungi
          panitia MPJ.
        </p>
      </form>
    </div>
  );
}
