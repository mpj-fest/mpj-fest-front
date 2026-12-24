import {
useEffect,
useState,
} from "react";

import {
Trophy,
CalendarDays,
MapPin,
FileText,
Users,
Ticket,
Landmark,
MessageCircle,
BadgePercent,
} from "lucide-react";

import { useFestivals }
from "../../festivals/hooks/useFestivals";

export default function EventForm({
mode = "create",
defaultValues = {},
onSubmit,
loading,
}) {
const {
data: festivalsData,
} = useFestivals();

const festivals =
festivalsData?.data || [];

const [form, setForm] =
useState({
festival_id: "",
nama: "",
kategori: "",
jenis: "lomba",
kuota: "",
htm: 0,
htm_umum: "",
htm_anggota: "",
htm_panitia: "",
waktu_mulai: "",
waktu_selesai: "",
lokasi: "",
deskripsi: "",
wa_group_url: "",
permission_peserta:
"aktif",
pendaftaran_mulai: "",
pendaftaran_tutup: "",
status: "draft",
});

/**
 * ISO dari API -> nilai untuk <input type="datetime-local"> (YYYY-MM-DDTHH:mm).
 * Kosong bila tidak diisi — jendela pendaftaran memang opsional.
 */
const keInputLokal = (iso) => {
if (!iso) return "";
const d = new Date(iso);
if (Number.isNaN(d.getTime())) return "";
const pad = (n) => String(n).padStart(2, "0");
return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

useEffect(() => {
if (
Object.keys(
defaultValues
).length
) {
setForm({
festival_id:
defaultValues.festival_id ||
"",
nama:
defaultValues.nama ||
"",
kategori:
defaultValues.kategori ||
"",
jenis:
defaultValues.jenis ||
"lomba",
kuota:
defaultValues.kuota ||
"",
htm:
defaultValues.htm ||
0,
htm_umum:
defaultValues.htm_umum ??
(defaultValues.htm || ""),
htm_anggota:
defaultValues.htm_anggota ??
"",
htm_panitia:
defaultValues.htm_panitia ??
"",
waktu_mulai:
defaultValues.waktu_mulai ||
"",
waktu_selesai:
defaultValues.waktu_selesai ||
"",
lokasi:
defaultValues.lokasi ||
"",
wa_group_url:
defaultValues.wa_group_url ||
"",
wa_group_url_putra:
defaultValues.wa_group_url_putra ||
"",
wa_group_url_putri:
defaultValues.wa_group_url_putri ||
"",
deskripsi:
defaultValues.deskripsi ||
"",
permission_peserta:
defaultValues.permission_peserta ||
"aktif",
pendaftaran_mulai:
keInputLokal(
defaultValues.pendaftaran_mulai
),
pendaftaran_tutup:
keInputLokal(
defaultValues.pendaftaran_tutup
),
status:
defaultValues.status || "published",
});
}
}, [defaultValues]);

const handleChange = (
e
) => {
setForm((prev) => ({
...prev,
[e.target.name]:
e.target.value,
}));
};

const handleSubmit = (
e
) => {
e.preventDefault();

// `htm` tetap dikirim sebagai harga dasar (dipakai laporan lama dan API
// yang belum mengenal dua tarif). Nilainya = HTM Umum.
onSubmit({
...form,
htm: form.htm_umum === "" ? 0 : Number(form.htm_umum),
});
};

const isEdit =
mode === "edit";

return ( <form
   onSubmit={handleSubmit}
   className="space-y-4 sm:space-y-6"
 > <div> <h2 className="text-lg font-bold text-slate-900">
      Informasi Event
    </h2>

    <p className="mt-2 text-sm text-slate-500">
      Lengkapi seluruh informasi event sebelum dipublikasikan.
    </p>
  </div>

  <div className="grid gap-5 md:grid-cols-2">

    <div>
      <label htmlFor="event-form-festival-id" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Landmark size={16} />
        Festival
      </label>

      <select id="event-form-festival-id"
        name="festival_id"
        value={
          form.festival_id
        }
        onChange={
          handleChange
        }
        className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      >
        <option value="">
          Pilih Festival
        </option>

        {festivals.map(
          (festival) => (
            <option
              key={
                festival.id
              }
              value={
                festival.id
              }
            >
              {festival.nama}
            </option>
          )
        )}
      </select>
    </div>

    <div>
      <label htmlFor="event-form-nama" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Trophy size={16} />
        Nama Event
      </label>

      <input id="event-form-nama"
        name="nama"
        value={form.nama}
        onChange={
          handleChange
        }
        className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />
    </div>

  </div>

  <div className="grid gap-5 md:grid-cols-2">

    <input aria-label="Contoh : Fotografi, Sinematografi, Jurnal"
      name="kategori"
      value={
        form.kategori
      }
      onChange={
        handleChange
      }
      placeholder="Contoh : Fotografi, Sinematografi, Jurnal"
      className="h-12 rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
    />

    <select aria-label="Jenis event"
      name="jenis"
      value={form.jenis}
      onChange={
        handleChange
      }
      className="h-12 rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
    >
      <option value="lomba">
        Lomba
      </option>

      <option value="non_lomba">
        Non Lomba
      </option>
    </select>

  </div>

  <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
    <label htmlFor="event-form-status" className="text-sm font-semibold text-slate-700">
      Status Tayang
    </label>

    <p className="mt-1 text-xs text-slate-500">
      Draft = belum muncul di halaman peserta. Publish = langsung tampil.
      Berlaku untuk lomba maupun acara.
    </p>

    <select id="event-form-status"
      name="status"
      value={form.status}
      onChange={handleChange}
      className="mt-3 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
    >
      <option value="draft">Draft (belum tayang)</option>
      <option value="published">Publish (tayang)</option>
    </select>
  </div>

  <div className="grid gap-5 md:grid-cols-2">

    <div>
      <label htmlFor="event-form-kuota" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Users size={16} />
        Kuota
      </label>

      <input id="event-form-kuota"
        type="number"
        name="kuota"
        value={form.kuota}
        onChange={
          handleChange
        }
        className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />
    </div>

    <div>
      <label htmlFor="event-form-htm-umum" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Ticket size={16} />
        HTM Umum
      </label>

      <input id="event-form-htm-umum"
        type="number"
        name="htm_umum"
        value={form.htm_umum}
        onChange={
          handleChange
        }
        placeholder="Tarif untuk peserta umum"
        className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />
      <p className="mt-1 text-xs text-slate-500">
        Dipakai peserta yang tidak terhubung ke pesantren/lembaga.
      </p>
    </div>

    <div>
      <label htmlFor="event-form-htm-anggota" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Ticket size={16} />
        HTM Anggota
      </label>

      <input id="event-form-htm-anggota"
        type="number"
        name="htm_anggota"
        value={form.htm_anggota}
        onChange={
          handleChange
        }
        placeholder="Kosongkan bila sama dengan HTM Umum"
        className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />
      <p className="mt-1 text-xs text-slate-500">
        Tarif khusus peserta dari pesantren/lembaga anggota MPJ.
      </p>
    </div>

    <div>
      <label htmlFor="event-form-htm-panitia" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <BadgePercent size={16} />
        Tarif Panitia
      </label>

      <input id="event-form-htm-panitia"
        type="number"
        name="htm_panitia"
        value={form.htm_panitia}
        onChange={
          handleChange
        }
        placeholder="Kosongkan bila panitia membayar tarif biasa"
        className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />
      <p className="mt-1 text-xs text-slate-500">
        Dipakai otomatis untuk akun yang ditugaskan sebagai panitia event ini.
        Tarif ini final, tidak ditambah potongan acara.
      </p>
    </div>

  </div>

  <div className="grid gap-5 md:grid-cols-2">

    <input aria-label="Waktu mulai"
      type="datetime-local"
      name="waktu_mulai"
      value={
        form.waktu_mulai
      }
      onChange={
        handleChange
      }
      className="h-12 rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
    />

    <input aria-label="Waktu selesai"
      type="datetime-local"
      name="waktu_selesai"
      value={
        form.waktu_selesai
      }
      onChange={
        handleChange
      }
      className="h-12 rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
    />

  </div>

  <div>
    <label htmlFor="event-form-lokasi" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      <MapPin size={16} />
      Lokasi
    </label>

    <input id="event-form-lokasi"
      name="lokasi"
      value={form.lokasi}
      onChange={
        handleChange
      }
      className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
    />
  </div>

  <div>
    <label htmlFor="event-form-deskripsi" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      <FileText size={16} />
      Deskripsi
    </label>

    <textarea id="event-form-deskripsi"
      rows={6}
      name="deskripsi"
      value={
        form.deskripsi
      }
      onChange={
        handleChange
      }
      className="mt-2 w-full rounded-xl border border-slate-200 p-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
    />
  </div>

  <div>
    <label htmlFor="event-form-wa-group-url" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      <MessageCircle size={16} />
      Grup WhatsApp Peserta (setelah lunas)
    </label>

    <input id="event-form-wa-group-url"
      name="wa_group_url"
      value={form.wa_group_url}
      onChange={handleChange}
      placeholder="https://chat.whatsapp.com/..."
      className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
    />

    <p className="mt-2 text-xs text-slate-500">
      Tautan ini baru muncul di akun peserta setelah pembayarannya lunas.
      Kosongkan bila lomba belum punya grup.
    </p>

    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <label className="text-xs font-semibold text-slate-600">
        Grup Putra (opsional)
        <input
          name="wa_group_url_putra"
          value={form.wa_group_url_putra}
          onChange={handleChange}
          placeholder="https://chat.whatsapp.com/..."
          className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
        />
      </label>

      <label className="text-xs font-semibold text-slate-600">
        Grup Putri (opsional)
        <input
          name="wa_group_url_putri"
          value={form.wa_group_url_putri}
          onChange={handleChange}
          placeholder="https://chat.whatsapp.com/..."
          className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
        />
      </label>
    </div>

    <p className="mt-2 text-xs text-slate-500">
      Bila diisi, peserta lunas diarahkan ke grup sesuai jenis kelaminnya.
      Grup tunggal di atas tetap dipakai untuk peserta yang datanya belum lengkap.
    </p>
  </div>

  <div>
    <label htmlFor="event-form-permission-peserta" className="text-sm font-semibold text-slate-700">
      Permission Peserta
    </label>

    <select id="event-form-permission-peserta"
      name="permission_peserta"
      value={
        form.permission_peserta
      }
      onChange={
        handleChange
      }
      className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
    >
      <option value="aktif">
        Anggota Aktif
      </option>

      <option value="umum">
        Peserta Umum
      </option>
      <option value="semua">
        Semua
      </option>
    </select>
  </div>

  <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
    <p className="text-sm font-semibold text-slate-700">
      Jendela Pendaftaran{" "}
    </p>

    <p className="mt-1 text-xs leading-relaxed text-slate-500">
      Kosongkan bila pendaftaran dibuka sepanjang waktu. Kolom ini{" "}
      <strong>terpisah</strong> dari waktu kegiatan, kegiatan yang baru
      berlangsung bulan depan tetap bisa didaftari sekarang.
    </p>

    <div className="mt-3 grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="event-form-pendaftaran-mulai" className="text-xs font-semibold text-slate-600">
          Dibuka mulai
        </label>
        <input id="event-form-pendaftaran-mulai"
          type="datetime-local"
          name="pendaftaran_mulai"
          value={form.pendaftaran_mulai}
          onChange={handleChange}
          className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
        />
      </div>

      <div>
        <label htmlFor="event-form-pendaftaran-tutup" className="text-xs font-semibold text-slate-600">
          Ditutup pada
        </label>
        <input id="event-form-pendaftaran-tutup"
          type="datetime-local"
          name="pendaftaran_tutup"
          value={form.pendaftaran_tutup}
          onChange={handleChange}
          className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
        />
      </div>
    </div>
  </div>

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
        : "Simpan Event"}
    </button>
  </div>

</form>


);
}
