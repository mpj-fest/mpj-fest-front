import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  User,
  Mail,
  Lock,
  ShieldCheck,
  ArrowLeft,
  CalendarCheck,
  KeyRound,
} from "lucide-react";

import { useAdminEvent } from "../hooks/useAdminEvent";
import { useUpdateAdminEvent } from "../hooks/useUpdateAdminEvent";
import LoadingState from "@/components/shared/LoadingState";

/**
 * Ubah data Admin Event.
 * Sandi OPSIONAL — biarkan kosong bila tidak ingin menggantinya.
 * Bila sandi diganti, sesi admin tersebut dicabut (wajib login ulang).
 */
export default function EditAdminEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useAdminEvent(id);
  const mutation = useUpdateAdminEvent();

  const admin = data?.data;

  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  useEffect(() => {
    if (!admin) return;

    setForm((prev) => ({
      ...prev,
      nama: admin.nama || "",
      email: admin.email || "",
    }));
  }, [admin?.id]);

  const handleChange = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const gantiSandi = form.password.length > 0;

  const submit = async (e) => {
    e.preventDefault();

    if (!form.nama.trim()) return toast.error("Nama lengkap wajib diisi");
    if (!form.email.trim()) return toast.error("Email wajib diisi");
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      return toast.error("Format email tidak valid");

    if (gantiSandi) {
      if (form.password.length < 6)
        return toast.error("Sandi minimal 6 karakter");
      if (form.password !== form.password_confirmation)
        return toast.error("Konfirmasi sandi tidak sama");
    }

    try {
      const payload = {
        nama: form.nama,
        email: form.email,
      };

      if (gantiSandi) {
        payload.password = form.password;
        payload.password_confirmation = form.password_confirmation;
      }

      const res = await mutation.mutateAsync({ id, payload });

      toast.success(res?.message || "Data admin diperbarui", {
        duration: 6000,
      });

      navigate("/super-admin/admin-events");
    } catch (error) {
      const errors = error.response?.data?.errors;
      const firstError = errors ? Object.values(errors)[0]?.[0] : null;

      toast.error(
        firstError ||
          error.response?.data?.message ||
          "Gagal memperbarui data admin. Periksa kembali isian Anda.",
      );
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

  if (isLoading) {
    return <LoadingState label="Memuat data admin…" />;
  }

  if (!admin) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Data admin tidak ditemukan.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* HEADER */}
      <div className="rounded-3xl border border-slate-200 bg-white p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <ShieldCheck size={12} />
              Admin Event
            </span>

            <h1 className="mt-4 text-3xl font-bold text-slate-900">
              Ubah Data Admin
            </h1>

            <p className="mt-2 text-slate-500">
              Perbarui nama atau email admin. Sandi hanya berubah bila Anda
              mengisinya.
            </p>
          </div>

          <Link
            to="/super-admin/admin-events"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={15} />
            Kembali
          </Link>
        </div>
      </div>

      {/* INFO PENUGASAN */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <CalendarCheck size={16} className="text-[#2a7d4b]" />
          <span>
            Mengelola{" "}
            <strong className="text-slate-900">
              {(admin.managed_events || []).length}
            </strong>{" "}
            event
          </span>
        </div>

        <Link
          to={`/super-admin/admin-events/${admin.id}/assign`}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Atur Penugasan Event
        </Link>
      </div>

      {/* FORM */}
      <form
        onSubmit={submit}
        className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8"
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Nama Lengkap
            </label>

            <div className="relative">
              <User
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={form.nama}
                onChange={(e) => handleChange("nama", e.target.value)}
                placeholder="Masukkan nama admin"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="admin@email.com"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* GANTI SANDI */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center gap-2">
            <KeyRound size={15} className="text-slate-500" />
            <p className="text-sm font-semibold text-slate-700">
              Ganti sandi{" "}
              <span className="font-normal text-slate-400">(opsional)</span>
            </p>
          </div>

          <p className="mt-1 text-xs text-slate-500">
            Biarkan kosong bila tidak diubah. Bila diisi, admin tersebut akan
            keluar otomatis dari semua perangkat dan harus login ulang.
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="password"
                value={form.password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder="Sandi baru (min. 6 karakter)"
                className={inputClass}
              />
            </div>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="password"
                value={form.password_confirmation}
                onChange={(e) =>
                  handleChange("password_confirmation", e.target.value)
                }
                placeholder="Ulangi sandi baru"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 font-semibold text-white transition hover:shadow-md disabled:opacity-60"
          >
            <ShieldCheck size={16} />
            {mutation.isPending ? "Menyimpan…" : "Simpan Perubahan"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/super-admin/admin-events")}
            className="rounded-2xl border border-slate-200 px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}
