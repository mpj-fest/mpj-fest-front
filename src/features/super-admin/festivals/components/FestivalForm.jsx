import { useState } from "react";
import {
CalendarDays,
MapPin,
FileText,
} from "lucide-react";

export default function FestivalForm({
mode = "create",
defaultValues = {},
onSubmit,
loading,
}) {
const [form, setForm] = useState({
nama: defaultValues.nama || "",
lokasi: defaultValues.lokasi || "",
tanggal_mulai: defaultValues.tanggal_mulai || "",
tanggal_selesai: defaultValues.tanggal_selesai || "",
deskripsi: defaultValues.deskripsi || "",
status: defaultValues.status || "draft",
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

const isEdit = mode === "edit";

return ( <form
   onSubmit={handleSubmit}
   className="space-y-4 sm:space-y-6"
 >
{/* HEADER */} <div className="space-y-3"> <h2 className="text-lg font-bold text-slate-900">
      {isEdit
        ? "Perbarui Informasi Festival"
        : "Informasi Festival"}
    </h2>

    <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
      {isEdit
        ? "Perubahan yang disimpan akan langsung memperbarui data festival yang sudah ada."
        : "Lengkapi seluruh informasi festival dengan jelas agar mudah dipahami peserta dan panitia."}
    </p>
  </div>

  {/* NAMA */}
  <div>
    <label htmlFor="festival-form-nama" className="text-sm font-semibold text-slate-700">
      Nama Festival
    </label>

    <input id="festival-form-nama"
      type="text"
      name="nama"
      value={form.nama}
      onChange={handleChange}
      placeholder="Contoh: MPJ Fest 2027"
      className="
        mt-2
        h-12
        w-full
        rounded-xl
        border
        border-slate-200
        px-4
        transition
        focus:border-emerald-500
        focus:ring-4
        focus:ring-emerald-100
      "
    />
  </div>

  {/* LOKASI */}
  <div>
    <label htmlFor="festival-form-lokasi" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      <MapPin size={16} />
      Lokasi Festival
    </label>

    <input id="festival-form-lokasi"
      type="text"
      name="lokasi"
      value={form.lokasi}
      onChange={handleChange}
      placeholder="PP Bustanul Muta'alimin Kota Blitar"
      className="
        mt-2
        h-12
        w-full
        rounded-xl
        border
        border-slate-200
        px-4
        transition
        focus:border-emerald-500
        focus:ring-4
        focus:ring-emerald-100
      "
    />
  </div>

  {/* TANGGAL */}
  <div className="grid gap-5 md:grid-cols-2">
    <div>
      <label htmlFor="festival-form-tanggal-mulai" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <CalendarDays size={16} />
        Tanggal Mulai
      </label>

      <input id="festival-form-tanggal-mulai"
        type="date"
        name="tanggal_mulai"
        value={form.tanggal_mulai}
        onChange={handleChange}
        className="
          mt-2
          h-12
          w-full
          rounded-xl
          border
          border-slate-200
          px-4
          transition
          focus:border-emerald-500
          focus:ring-4
          focus:ring-emerald-100
        "
      />
    </div>

    <div>
      <label htmlFor="festival-form-tanggal-selesai" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <CalendarDays size={16} />
        Tanggal Selesai
      </label>

      <input id="festival-form-tanggal-selesai"
        type="date"
        name="tanggal_selesai"
        value={form.tanggal_selesai}
        onChange={handleChange}
        className="
          mt-2
          h-12
          w-full
          rounded-xl
          border
          border-slate-200
          px-4
          transition
          focus:border-emerald-500
          focus:ring-4
          focus:ring-emerald-100
        "
      />
    </div>
  </div>

  {/* DESKRIPSI */}
  <div>
    <label htmlFor="festival-form-deskripsi" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      <FileText size={16} />
      Deskripsi Festival
    </label>

    <textarea id="festival-form-deskripsi"
      rows={6}
      name="deskripsi"
      value={form.deskripsi}
      onChange={handleChange}
      placeholder="Jelaskan konsep, tujuan, tema, dan gambaran festival..."
      className="
        mt-2
        w-full
        resize-none
        rounded-xl
        border
        border-slate-200
        p-4
        transition
        focus:border-emerald-500
        focus:ring-4
        focus:ring-emerald-100
      "
    />
  </div>


  {/* FOOTER */}
  <div className="border-t border-slate-100 pt-6">
    <button
      type="submit"
      disabled={loading}
      className="min-h-12 w-full rounded-xl bg-green-700 font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
    >
      {loading
        ? "Menyimpan..."
        : isEdit
        ? "Simpan Perubahan"
        : "Simpan Festival"}
    </button>

    <p className="mt-3 text-center text-xs text-slate-500">
      {isEdit
        ? "Pastikan seluruh perubahan sudah sesuai sebelum disimpan."
        : "Festival yang dibuat masih dapat diperbarui sebelum dipublikasikan."}
    </p>
  </div>
</form>


);
}
