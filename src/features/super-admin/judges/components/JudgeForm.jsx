import { useState } from "react";
import { User, Mail, Lock } from "lucide-react";

import { useFestivals } from "../../festivals/hooks/useFestivals";

export default function JudgeForm({
  defaultValues = {},
  onSubmit,
  loading,
  submitLabel = "Simpan",
  onCancel,
}) {
  const { data: festivalData } = useFestivals();

  const festivals = festivalData?.data || [];

  // Saat mengubah juri, sandi boleh dikosongkan: backend mempertahankan sandi lama.
  const sedangUbah = Boolean(defaultValues.id);

  const [form, setForm] = useState({
    nama: defaultValues.nama || "",
    email: defaultValues.email || "",
    password: "",
    festival_id: defaultValues.festival_id
      ? String(defaultValues.festival_id)
      : "",
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
   <form
  onSubmit={handleSubmit}
  className="
    rounded-2xl
    border border-slate-200
    bg-white
    p-4 sm:p-6
    shadow-sm
  "
>
  <div className="grid gap-6 md:grid-cols-2">
    {/* NAMA */}
    <div>
      <label htmlFor="judge-form-nama" className="mb-2 block text-sm font-medium text-slate-700">
        Nama Juri
      </label>

      <div className="relative">
        <User
          size={18}
          className="
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            text-slate-500
          "
        />

        <input id="judge-form-nama"
          type="text"
          name="nama"
          value={form.nama}
          onChange={handleChange}
          placeholder="Masukkan nama juri"
          required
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

    {/* EMAIL */}
    <div>
      <label htmlFor="judge-form-email" className="mb-2 block text-sm font-medium text-slate-700">
        Email
      </label>

      <div className="relative">
        <Mail
          size={18}
          className="
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            text-slate-500
          "
        />

        <input id="judge-form-email"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="juri@email.com"
          required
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
      <label htmlFor="judge-form-festival-id" className="mb-2 block text-sm font-medium text-slate-700">
        Festival
      </label>

      <select id="judge-form-festival-id"
        name="festival_id"
        value={form.festival_id}
        onChange={handleChange}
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
    <div className="md:col-span-2">
      <label htmlFor="judge-form-password" className="mb-2 block text-sm font-medium text-slate-700">
        Password
      </label>

      <div className="relative">
        <Lock
          size={18}
          className="
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            text-slate-500
          "
        />

        <input id="judge-form-password"
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder={sedangUbah ? "Kosongkan bila tidak diganti" : "Minimal 6 karakter"}
          minLength={6}
          autoComplete="new-password"
          required={!sedangUbah}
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

  <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
    {onCancel ? (
      <button
        type="button"
        onClick={onCancel}
        className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        Batal
      </button>
    ) : null}

    <button
      type="submit"
      disabled={loading}
      className="min-h-11 rounded-xl bg-green-700 px-6 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
    >
      {loading ? "Menyimpan…" : submitLabel}
    </button>
  </div>
</form>
  );
}