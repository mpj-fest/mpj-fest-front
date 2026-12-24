import PageHeader from "@/components/shared/PageHeader";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  User,
  Mail,
  Lock,
  ArrowLeft
} from "lucide-react";

import { useCreateAdminEvent } from "../hooks/useCreateAdminEvent";
import { useFestivals } from "../../festivals/hooks/useFestivals";


export default function CreateAdminEventPage() {
  const navigate = useNavigate();
  const mutation = useCreateAdminEvent();

  const { data: festivalData } = useFestivals();
  
    const festivals = festivalData?.data || [];

const [form, setForm] = useState({
  nama: "",
  email: "",
  password: "",
  password_confirmation: "",
  festival_id: "",
});

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

const submit = async (e) => {
  e.preventDefault();

  // Validasi sederhana di sisi klien agar kesalahan terlihat jelas
  if (!form.nama.trim()) return toast.error("Nama lengkap wajib diisi");
  if (!form.email.trim()) return toast.error("Email wajib diisi");
  if (!/^\S+@\S+\.\S+$/.test(form.email)) return toast.error("Format email tidak valid");
  if (form.password.length < 6) return toast.error("Password minimal 6 karakter");
  if (form.password !== form.password_confirmation)
    return toast.error("Konfirmasi password tidak sama");
  if (!form.festival_id) return toast.error("Pilih festival terlebih dahulu");

  try {
    await mutation.mutateAsync(form);

    toast.success("Admin event berhasil dibuat");

    navigate("/super-admin/admin-events");
  } catch (error) {
    const errors = error.response?.data?.errors;
    const firstError = errors ? Object.values(errors)[0]?.[0] : null;

    toast.error(
      firstError ||
        error.response?.data?.message ||
        "Gagal membuat admin event. Periksa kembali data yang diisi."
    );
  }
};

  return (
    <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
    <PageHeader
      title="Tambah Admin Event"
      description="Buat akun admin untuk mengelola event festival."
      backTo="/super-admin/admin-events"
      backLabel="Admin Event"
    />

      {/* FORM */}
      <form
  onSubmit={submit}
  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm"
>
  <div className="grid gap-6 md:grid-cols-2">
    {/* NAME */}
    <div>
      <label htmlFor="create-admin-event-nama" className="mb-2 block text-sm font-medium text-slate-700">
        Nama Lengkap
      </label>

      <div className="relative">
        <User
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />

        <input id="create-admin-event-nama"
          value={form.nama}
          onChange={(e) =>
            handleChange("nama", e.target.value)
          }
          placeholder="Masukkan nama admin"
          className="
            w-full
            rounded-2xl
            border border-slate-200
            bg-white
            py-3 pl-12 pr-4
            text-slate-900
            outline-none
            transition-all
            placeholder:text-slate-400
            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-100
          "
        />
      </div>
    </div>

    {/* EMAIL */}
    <div>
      <label htmlFor="create-admin-event-email" className="mb-2 block text-sm font-medium text-slate-700">
        Email
      </label>

      <div className="relative">
        <Mail
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />

        <input id="create-admin-event-email"
          type="email"
          value={form.email}
          onChange={(e) =>
            handleChange("email", e.target.value)
          }
          placeholder="admin@email.com"
          className="
            w-full
            rounded-2xl
            border border-slate-200
            bg-white
            py-3 pl-12 pr-4
            outline-none
            transition-all
            placeholder:text-slate-400
            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-100
          "
        />
      </div>
    </div>

    {/* FESTIVAL */}
    <div className="md:col-span-2">
      <label htmlFor="create-admin-event-festival-id" className="mb-2 block text-sm font-medium text-slate-700">
        Festival
      </label>

      <select id="create-admin-event-festival-id"
        value={form.festival_id}
        onChange={(e) =>
          handleChange("festival_id", e.target.value)
        }
        required
        className="
          w-full
          rounded-2xl
          border border-slate-200
          bg-white
          px-4 py-3
          outline-none
          transition-all
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-100
        "
      >
        <option value="">Pilih Festival</option>

        {festivals.map((festival) => (
          <option
            key={festival.id}
            value={String(festival.id)}
          >
            {festival.nama}
          </option>
        ))}
      </select>
    </div>

    {/* PASSWORD */}
    <div>
      <label htmlFor="create-admin-event-password" className="mb-2 block text-sm font-medium text-slate-700">
        Password
      </label>

      <div className="relative">
        <Lock
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />

        <input id="create-admin-event-password"
          type="password"
          value={form.password}
          onChange={(e) =>
            handleChange("password", e.target.value)
          }
          placeholder="••••••••"
          className="
            w-full
            rounded-2xl
            border border-slate-200
            bg-white
            py-3 pl-12 pr-4
            outline-none
            transition-all
            placeholder:text-slate-400
            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-100
          "
        />
      </div>
    </div>

    {/* CONFIRM PASSWORD */}
    <div>
      <label htmlFor="create-admin-event-password-confirmation" className="mb-2 block text-sm font-medium text-slate-700">
        Konfirmasi Password
      </label>

      <div className="relative">
        <Lock
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />

        <input id="create-admin-event-password-confirmation"
          type="password"
          value={form.password_confirmation}
          onChange={(e) =>
            handleChange(
              "password_confirmation",
              e.target.value
            )
          }
          placeholder="••••••••"
          className="
            w-full
            rounded-2xl
            border border-slate-200
            bg-white
            py-3 pl-12 pr-4
            outline-none
            transition-all
            placeholder:text-slate-400
            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-100
          "
        />
      </div>
    </div>
  </div>

  {/* FOOTER */}
  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
    <button
      type="button"
      onClick={() =>
        navigate("/super-admin/admin-events")
      }
      className="
        flex items-center gap-2
        rounded-2xl border border-slate-200
        px-5 py-3
        text-slate-700
        transition
        hover:bg-slate-50
      "
    >
      <ArrowLeft size={16} />
      Kembali
    </button>

    <button
      type="submit"
      disabled={mutation.isPending}
      className="
        rounded-2xl
        bg-gradient-to-r
        from-[#2a7d4b]
        to-[#2a7d4bcc]
        px-8 py-3
        font-semibold
        text-white
        shadow-lg
        transition-all
       
        disabled:opacity-60
      "
    >
      {mutation.isPending
        ? "Menyimpan..."
        : "Simpan"}
    </button>
  </div>
</form>
    </div>
  );
}