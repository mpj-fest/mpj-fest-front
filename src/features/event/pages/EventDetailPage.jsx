import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
  Users,
  Ticket,
  Tag,
  CheckCircle,
  CalendarDays,
  Trophy,
  Building2,
  UserRound,
  Lock,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { tanggalLokalYmd } from "@/lib/format";
import { useQueryClient } from "@tanstack/react-query";

import { useEventDetail } from "../hooks/useEventDetail";
import { useMyRegistrations } from "@/features/registration/hooks/useMyRegistrations";
import { useRegisterEvent } from "@/features/registration/hooks/useRegisterEvent";
import { useMyInstitutions } from "@/features/institution/hooks/useInstitutions";
import { useAuthStore } from "@/app/store/authStore";
import { useActivityQuote } from "@/features/discount/hooks/useActivityQuote";

import LoadingState from "@/components/shared/LoadingState";
import {
  hargaBerlaku,
  hargaCoret,
  judulHarga,
  labelHarga,
} from "@/lib/hargaTiket";

/** Label permission_peserta — samakan dengan EventCard/EventForm. */
const labelPermission = (perm) => {
  switch (perm) {
    case "aktif":
      return "Khusus Anggota Aktif";
    case "umum":
      return "Peserta Umum";
    default:
      return "Terbuka Untuk Semua";
  }
};

/**
 * Kelayakan mengikuti event menurut permission_peserta:
 *  - semua : siapa pun yang sudah masuk
 *  - umum  : hanya akun Peserta Umum (hasil Daftar mandiri)
 *  - aktif : hanya anggota MPJ (akun dibuatkan Admin Pesantren)
 */
const rupiah = (angka) => `Rp ${Number(angka || 0).toLocaleString("id-ID")}`;

const bolehIkutEvent = (perm, statusAnggota, punyaLembaga = false) => {
  if (perm === "umum") return statusAnggota === "umum";
  if (perm === "aktif")
    return (
      statusAnggota === "anggota_mpj" ||
      statusAnggota === "admin_pesantren" ||
      punyaLembaga
    );
  return true;
};

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);
  const registerEvent = useRegisterEvent();

  const { data, isLoading } = useEventDetail(id);

  const {
    data: registrationsData,
    isLoading: isLoadingRegistrations,
  } = useMyRegistrations();


  // Entry personal (non-lomba) milik user; entry lomba tercatat per LEMBAGA.
  const registrations = registrationsData?.data || [];

  const registrationsEvent = registrations.filter(
    (item) => String(item.event_id) === String(id)
  );

  // Hanya pendaftaran MILIK akun ini yang dihitung. Admin Pesantren juga
  // menerima baris anggota lembaganya; memakai `!institution_id` membuat admin
  // melihat "Sudah Terdaftar" padahal yang terdaftar adalah anggotanya.
  const milikSendiri = registrationsEvent.filter(
    (item) =>
      String(item.user_id) === String(user?.id) ||
      String(item.pic_user_id) === String(user?.id)
  );

  const isRegistered = milikSendiri.length > 0;

  // Tagihan yang lewat tenggat tetap bisa dibayar: tampilkan jalan keluarnya,
  // jangan hanya badge "Sudah Terdaftar" yang membuat peserta buntu.
  const tagihanHangus = milikSendiri.find((item) =>
    ["expired", "expire"].includes(item.status_pembayaran)
  );

  const event = data?.data;

  /*
   * Admin Pesantren: pendaftaran anggota lembaganya bukan milik akun ini,
   * tetapi tetap perlu terlihat — termasuk kalau tagihannya hangus — supaya
   * admin tidak mengira belum terdaftar lalu mendaftar ulang.
   */
  const grupLembaga = (() => {
    const peta = new Map();

    registrationsEvent
      .filter((item) => item.institution_id)
      .forEach((item) => {
        const kunci = item.order_id || `reg-${item.id}`;
        const isi = peta.get(kunci) || { order_id: kunci, jumlah: 0, status: [] };

        isi.jumlah += 1;
        isi.status.push(item.status_pembayaran);
        peta.set(kunci, isi);
      });

    return [...peta.values()].map((grup) => ({
      ...grup,
      lunas: grup.status.every((s) => ["settlement", "success"].includes(s)),
      hangus:
        !grup.status.every((s) => ["settlement", "success"].includes(s)) &&
        grup.status.some((s) => ["expired", "expire"].includes(s)),
      menunggu: grup.status.some((s) => s === "menunggu_verifikasi"),
    }));
  })();

  // Rincian harga acara/Multaqo: potongan dibaca server dari aturan panitia.
  const acaraBerbayar =
    event?.jenis !== "lomba" && Number(event?.htm_berlaku ?? event?.htm ?? 0) > 0;

  const { data: quoteData, isLoading: quoteLoading } = useActivityQuote(
    id,
    acaraBerbayar
  );
  const quote = quoteData?.data;

  const getPermissionLabel = (perm) => {
    switch (perm) {
      case "semua":
        return {
          text: "Terbuka Untuk Semua",
          style: "bg-green-100 text-green-700",
        };
      case "aktif":
        return {
          text: "Khusus Anggota Aktif",
          style: "bg-blue-100 text-blue-700",
        };
      case "umum":
        return {
          text: "Peserta Umum",
          style: "bg-emerald-100 text-emerald-700",
        };
      default:
        return {
          text: "Terbatas",
          style: "bg-slate-100 text-slate-600",
        };
    }
  };

  const permission = getPermissionLabel(
    event?.permission_peserta
  );

  const statusAnggota = user?.status_anggota;

  // Siapa yang boleh mendaftarkan LEMBAGA ke lomba: panitia, atau pengurus pesantren
  // (punya lembaga dengan is_admin_lembaga). Sebelumnya tombol ini tampil untuk siapa
  // pun yang lolos permission_peserta, lalu ditolak backend dengan 403.
  const { data: institusiData } = useMyInstitutions();
  const lembagaDiKelola = institusiData?.data || [];
  const bisaDaftarLembaga =
    user?.role === "super_admin" ||
    user?.role === "admin_event" ||
    lembagaDiKelola.some((l) => l?.is_admin_lembaga === true);

  // Server sudah menghitung kelayakan (termasuk Admin Pesantren & akun
  // berlembaga); fallback lokal hanya untuk respons lama tanpa `boleh_daftar`.
  const bolehIkut =
    event?.boleh_daftar ??
    bolehIkutEvent(
      event?.permission_peserta,
      statusAnggota,
      lembagaDiKelola.length > 0 || Boolean(user?.institution_id)
    );

  // Satu user bisa menjadi Admin Pesantren lebih dari satu lembaga. Karena entry
  // lomba tercatat per lembaga, tombol daftar hanya boleh hilang bila SEMUA lembaga
  // yang dikelola sudah terdaftar — bukan begitu salah satunya terdaftar.
  const lembagaTerdaftar = registrationsEvent
    .map((item) => item.institution?.mpjapps_id)
    .filter(Boolean)
    .map(String);

  const lembagaBelumDaftar = lembagaDiKelola.filter(
    (l) => l?.mpjapps_id && !lembagaTerdaftar.includes(String(l.mpjapps_id))
  );

  const semuaLembagaTerdaftar =
    lembagaDiKelola.length > 0 && lembagaBelumDaftar.length === 0;

  // Jendela pendaftaran (opsional). Kosong = selalu terbuka.
  const tanggalIndo = (iso) =>
    new Date(iso).toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const alasanTutup = (() => {
    const kini = new Date();

    if (event?.pendaftaran_mulai && kini < new Date(event.pendaftaran_mulai)) {
      return `Pendaftaran belum dibuka. Dibuka ${tanggalIndo(event.pendaftaran_mulai)}.`;
    }

    if (event?.pendaftaran_tutup && kini > new Date(event.pendaftaran_tutup)) {
      return `Pendaftaran sudah ditutup pada ${tanggalIndo(event.pendaftaran_tutup)}.`;
    }

    return null;
  })();

  const gelombang = event?.gelombang_aktif || null;
  const daftarAddon = event?.addons || [];
  const [addonDipilih, setAddonDipilih] = useState([]);

  // Jadwal transportasi dipilih saat mendaftar: satu slot per arah
  // (PP = jemput + pulang). Slot & kuotanya berasal dari panel panitia.
  const [slotDipilih, setSlotDipilih] = useState({});

  const toggleAddon = (addonId) => {
    setAddonDipilih((prev) =>
      prev.includes(addonId)
        ? prev.filter((x) => x !== addonId)
        : [...prev, addonId]
    );

    setSlotDipilih((prev) => {
      const salinan = { ...prev };

      if (addonDipilih.includes(addonId)) {
        delete salinan[addonId];
      }

      return salinan;
    });
  };

  const pilihSlot = (addonId, arah, slotId) =>
    setSlotDipilih((prev) => ({
      ...prev,
      [addonId]: { ...(prev[addonId] || {}), [arah]: slotId },
    }));

  const slotKurang = daftarAddon
    .filter((a) => addonDipilih.includes(a.id) && a.butuh_jadwal)
    .filter((a) => {
      const arahList = a.arah_list || [];
      const dipilih = slotDipilih[a.id] || {};
      return arahList.some((arah) => !dipilih[arah]);
    });

  const totalAddon = daftarAddon
    .filter((a) => addonDipilih.includes(a.id))
    .reduce((sum, a) => sum + Number(a.harga || 0), 0);

  const handleDaftar = async () => {
    try {
      if (slotKurang.length > 0) {
        toast.error(
          `Pilih jadwal ${slotKurang[0].nama} dulu (tanggal, jam, titik jemput).`
        );
        return;
      }

      await registerEvent.mutateAsync({
        eventId: Number(id),
        addonIds: addonDipilih,
        transportSlots: slotDipilih,
      });
      toast.success("Pendaftaran berhasil");
      queryClient.invalidateQueries({ queryKey: ["my-registrations"] });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Pendaftaran gagal. Coba lagi."
      );
    }
  };

  if (isLoading || isLoadingRegistrations) {
    return <LoadingState bentuk="detail" label="Memuat event…" />;
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-4xl space-y-10">
        Event tidak ditemukan
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-6 md:p-8 border-b border-slate-100">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
              {event?.kategori}
            </span>

            <span
              className={`
                inline-flex items-center rounded-full px-3 py-1 text-xs font-medium
                ${permission.style}
              `}
            >
              {permission.text}
            </span>

            {isRegistered && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                <CheckCircle size={14} />
                Sudah Terdaftar
              </span>
            )}
          </div>

          <h1 className="mt-4 text-2xl md:text-3xl font-bold text-slate-900">
            {event?.nama}
          </h1>

          <p className="mt-3 text-slate-600 leading-relaxed">
            {event?.deskripsi}
          </p>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8">
          <div className="grid md:grid-cols-2 gap-6">
            <Info
              icon={<Tag size={18} />}
              label="Jenis Event"
              value={
                event?.jenis === "lomba"
                  ? "Lomba"
                  : event?.jenis === "non_lomba"
                    ? "Non Lomba"
                    : event?.jenis
              }
            />

            <Info
              icon={
                event?.jenis === "lomba" ? (
                  <Building2 size={18} />
                ) : (
                  <UserRound size={18} />
                )
              }
              label="Peserta"
              value={
                event?.jenis === "lomba"
                  ? "Lembaga / Pesantren"
                  : "Anggota (individu)"
              }
            />

            <Info
              icon={<Users size={18} />}
              label="Kuota"
              value={`${event?.kuota} ${
                event?.jenis === "lomba" ? "Lembaga" : "Peserta"
              }`}
            />

            <Info icon={<MapPin size={18} />} label="Lokasi" value={event?.lokasi} />

            {/* Label & nominal mengikuti harga_info dari server: sama
                persis dengan yang tampil di kartu dan checkout. */}
            <Info
              icon={<Ticket size={18} />}
              label={judulHarga(event?.harga_info, event?.jenis)}
              value={
                <span className="flex flex-wrap items-baseline gap-2">
                  {hargaCoret(event) && (
                    <span className="text-xs font-medium text-slate-500 line-through">
                      {rupiah(hargaCoret(event))}
                    </span>
                  )}
                  <span>{rupiah(hargaBerlaku(event))}</span>
                  <span className="text-xs font-medium text-slate-500">
                    /{event?.jenis === "lomba" ? "entry" : "peserta"}
                  </span>
                </span>
              }
            />

            {event?.jenis === "lomba" && (
              <>
                <Info
                  icon={<Trophy size={18} />}
                  label="Karya per Pesantren"
                  value={
                    event?.keterangan_karya ||
                    "Tidak ada batasan karya tiap pesantren."
                  }
                />

                <Info
                  icon={<CalendarDays size={18} />}
                  label="Pengumpulan Karya"
                  value={`Tutup ${tanggalIndo(event?.waktu_selesai)}`}
                />
              </>
            )}
          </div>

          {event?.jenis === "lomba" && (
            <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
              <strong>Event ini adalah lomba.</strong> Jalur utamanya{" "}
              <strong>lembaga/pesantren</strong>, didaftarkan{" "}
              <strong>Admin Pesantren</strong> (pengurus pesantren) dan karya
              dikirim atas nama lembaga. Bila akun Anda belum terhubung ke
              pesantren mana pun, Anda tetap bisa ikut sebagai{" "}
              <strong>peserta umum (perorangan)</strong>.
            </p>
          )}

          {acaraBerbayar && !isRegistered && (
            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                <Ticket size={16} /> Rincian harga
              </p>

              {quoteLoading ? (
                <p className="mt-3 text-xs text-emerald-800">
                  Menghitung potongan…
                </p>
              ) : (
                <dl className="mt-3 space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-slate-600">
                    <dt>{labelHarga(event?.harga_info, event?.jenis)}</dt>
                    <dd>{rupiah(quote?.gross ?? event?.htm_berlaku ?? event?.htm)}</dd>
                  </div>

                  {gelombang?.sisa !== null && gelombang?.sisa !== undefined && (
                    <p className="text-[11px] text-emerald-700">
                      Sisa kuota harga ini: {gelombang.sisa} pendaftar.
                    </p>
                  )}

                  {(event?.gelombang || []).length > 1 && (
                    <div className="mt-2 rounded-xl bg-white/60 p-2">
                      <p className="text-[11px] font-semibold text-emerald-900">
                        Jadwal gelombang
                      </p>

                      <ul className="mt-1 space-y-0.5">
                        {(event?.gelombang || []).map((t) => (
                          <li
                            key={t.id}
                            className={`flex items-center justify-between rounded-md px-1 py-0.5 text-[11px] ${
                              gelombang?.id === t.id
                                ? "bg-emerald-100 font-semibold text-emerald-900"
                                : "text-slate-600"
                            }`}
                          >
                            <span>
                              {t.nama}
                              {t.mulai && t.selesai
                                ? ` · ${tanggalLokalYmd(t.mulai)} – ${tanggalLokalYmd(t.selesai)}`
                                : t.kuota
                                ? ` · kuota ${t.kuota}`
                                : ""}
                            </span>

                            <span>{rupiah(t.harga)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {daftarAddon.length > 0 && (
                    <div className="mt-3 rounded-xl border border-emerald-200 bg-white/70 p-3">
                      <p className="text-xs font-semibold text-emerald-900">
                        Tambahan pilihan (opsional)
                      </p>

                      <div className="mt-2 space-y-1.5">
                        {daftarAddon.map((addon) => {
                          const arahList = addon.arah_list || [];
                          const dipilih = slotDipilih[addon.id] || {};
                          const habis = addon.tersedia === false;

                          return (
                            <div key={addon.id}>
                              <label
                                className={`flex items-center justify-between gap-3 rounded-lg px-1 py-2 text-xs text-slate-700 ${
                                  habis
                                    ? "cursor-not-allowed opacity-60"
                                    : "cursor-pointer hover:bg-emerald-50"
                                }`}
                              >
                                <span className="flex min-w-0 flex-wrap items-center gap-2">
                                  <input
                                    type="checkbox"
                                    disabled={habis}
                                    checked={addonDipilih.includes(addon.id)}
                                    onChange={() => toggleAddon(addon.id)}
                                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                  />
                                  <span className="font-medium text-slate-800">
                                    {addon.nama}
                                  </span>
                                  {addon.butuh_tiket && (
                                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                      dapat tiket transport
                                    </span>
                                  )}
                                  {habis && (
                                    <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
                                      kursi habis
                                    </span>
                                  )}
                                </span>

                                <span className="shrink-0 font-medium text-slate-900">
                                  + {rupiah(addon.harga)}
                                </span>
                              </label>

                              {addonDipilih.includes(addon.id) &&
                                arahList.length > 0 && (
                                  <div className="mb-2 ml-6 space-y-2 rounded-xl bg-emerald-50/70 p-3">
                                    <p className="text-[11px] font-semibold text-emerald-900">
                                      Pilih jadwal (jam WIB)
                                    </p>

                                    {arahList.map((arah) => {
                                      const opsi =
                                        (addon.jadwal && addon.jadwal[arah]) ||
                                        [];

                                      return (
                                        <label
                                          key={arah}
                                          className="block text-[11px] font-medium text-slate-600"
                                        >
                                          {arah === "pulang"
                                            ? "Pulang"
                                            : "Jemput"}

                                          <select
                                            value={dipilih[arah] || ""}
                                            onChange={(e) =>
                                              pilihSlot(
                                                addon.id,
                                                arah,
                                                Number(e.target.value)
                                              )
                                            }
                                            className="mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                                          >
                                            <option value="">
                                              Pilih jadwal {arah}
                                            </option>

                                            {opsi.map((slot) => (
                                              <option
                                                key={slot.id}
                                                value={slot.id}
                                                disabled={slot.sisa === 0}
                                              >
                                                {slot.tanggal_label} ·{" "}
                                                {slot.jam} WIB ·{" "}
                                                {slot.titik_jemput}
                                                {slot.gelombang
                                                  ? ` · ${slot.gelombang}`
                                                  : ""}
                                                {slot.sisa === null
                                                  ? ""
                                                  : ` · sisa ${slot.sisa}`}
                                              </option>
                                            ))}
                                          </select>
                                        </label>
                                      );
                                    })}
                                  </div>
                                )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {quote?.berlaku && (
                    <div className="flex items-center justify-between font-medium text-emerald-700">
                      <dt>{quote.rule?.nama || "Potongan peserta lomba"}</dt>
                      <dd>− {rupiah(quote.discount)}</dd>
                    </div>
                  )}

                  {totalAddon > 0 && (
                    <div className="flex items-center justify-between border-t border-emerald-200 pt-2 text-slate-700">
                      <dt>Tambahan dipilih</dt>
                      <dd>+ {rupiah(totalAddon)}</dd>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-emerald-200 pt-2 text-base font-bold text-slate-900">
                    <dt>Total dibayar</dt>
                    <dd>
                      {rupiah(
                        Number(
                          quote?.total ?? event?.htm_berlaku ?? event?.htm ?? 0
                        ) + totalAddon
                      )}
                    </dd>
                  </div>
                </dl>
              )}

              <p className="mt-3 text-[11px] leading-relaxed text-emerald-800">
                {quote?.berlaku
                  ? `Potongan otomatis karena Anda sudah terdaftar di ${quote.lomba_lunas} cabang lomba dengan pembayaran terverifikasi.`
                  : quote?.alasan ||
                    "Potongan dihitung otomatis bila Anda sudah melunasi cabang lomba. Tanpa kode promo."}
              </p>

              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                {quote?.catatan ||
                  "Bila pendaftaran lomba dibatalkan setelah potongan dipakai, dana tidak ditarik kembali. Status keikutsertaan tetap dicatat panitia untuk evaluasi."}
              </p>
            </div>
          )}

          {event?.jenis !== "lomba" && grupLembaga.length > 0 && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">
                Pendaftaran anggota lembaga Anda
              </p>

              <div className="mt-2 space-y-2">
                {grupLembaga.map((grup) => (
                  <div
                    key={grup.order_id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs text-slate-700">
                        {grup.order_id}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {grup.jumlah} anggota ·{" "}
                        {grup.lunas
                          ? "Lunas"
                          : grup.menunggu
                            ? "Menunggu verifikasi"
                            : grup.hangus
                              ? "Hangus: belum dibayar"
                              : "Menunggu pembayaran"}
                      </p>
                    </div>

                    <Link
                      to={`/participant/payments/${grup.order_id}`}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold ${
                        grup.hangus
                          ? "bg-rose-600 text-white hover:bg-rose-700"
                          : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {grup.hangus ? "Aktifkan & bayar" : "Lihat tagihan"}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-100">
            {(event?.jenis === "lomba"
              ? semuaLembagaTerdaftar || isRegistered
              : isRegistered) && !tagihanHangus ? (
              <div className="h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center gap-2 text-emerald-700 font-semibold">
                <CheckCircle size={18} />
                {event?.jenis === "lomba"
                  ? semuaLembagaTerdaftar
                    ? "Lembaga Anda Sudah Terdaftar"
                    : "Sudah Terdaftar sebagai Peserta Umum"
                  : "Sudah Terdaftar"}
              </div>
            ) : tagihanHangus && event?.jenis !== "lomba" ? (
              <Link
                to={`/participant/payments/${tagihanHangus.order_id}`}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-rose-600 font-semibold text-white hover:bg-rose-700"
              >
                Tagihan hangus, aktifkan &amp; bayar
              </Link>
            ) : alasanTutup ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                <p className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-800">
                  <Lock size={16} className="text-slate-500" />
                  Pendaftaran sedang ditutup
                </p>

                <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                  {alasanTutup} Hubungi panitia bila Anda tetap perlu mendaftar.
                </p>
              </div>
            ) : event?.jenis === "lomba" ? (
              bolehIkut ? (
                bisaDaftarLembaga ? (
                  <>
                    <button
                      onClick={() => navigate(`/participant/daftar-lomba/${id}`)}
                      className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition-colors"
                    >
                      Daftar Lembaga
                    </button>

                    <p className="mt-3 text-center text-xs text-slate-500">
                      Hanya Admin Pesantren yang dapat mendaftarkan lembaganya.
                      Pastikan akun Admin Pesantren sudah diklaim dengan NIP.
                    </p>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleDaftar}
                      disabled={registerEvent.isPending}
                      className="w-full h-12 rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-white font-semibold transition-colors hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {registerEvent.isPending
                        ? "Memproses…"
                        : "Daftar sebagai Peserta Umum"}
                    </button>

                    <p className="mt-3 text-center text-xs text-slate-500">
                      Akun Anda belum terhubung ke lembaga mana pun, jadi
                      pendaftaran tercatat atas nama Anda sendiri (peserta umum).
                      Karya lomba dikirim atas nama pribadi.
                    </p>

                    <Link
                      to="/klaim-akun"
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Building2 size={16} />
                      Punya NIP pesantren? Klaim Akun
                    </Link>
                  </>
                )
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                  <p className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-800">
                    <Lock size={16} className="text-slate-500" />
                    Pendaftaran lembaga tidak berlaku
                  </p>

                  <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                    Event ini bertanda{" "}
                    <strong>{labelPermission(event?.permission_peserta)}</strong>,
                    jadi hanya dibuka untuk peserta umum secara perorangan,
                    bukan pendaftaran lembaga/pesantren.
                  </p>
                </div>
              )
            ) : bolehIkut ? (
              <>
                <button
                  onClick={handleDaftar}
                  disabled={registerEvent.isPending}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-white font-semibold transition-colors hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {registerEvent.isPending ? "Memproses…" : "Daftar Sekarang"}
                </button>

                <p className="mt-3 text-center text-xs text-slate-500">
                  {statusAnggota === "umum"
                    ? "Anda terdaftar sebagai peserta umum, keikutsertaan dibatasi pada event yang dibuka untuk umum."
                    : "Pendaftaran atas nama Anda sendiri sebagai peserta."}
                </p>

                {event?.permission_peserta === "umum" && (
                  <Link
                    to={`/participant/paket-sarasehan?event=${event.id}`}
                    className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left transition hover:bg-emerald-100"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-emerald-900">
                        Paket Sarasehan: ikut 2 sarasehan Rp150.000
                      </span>
                      <span className="block text-xs text-emerald-700">
                        1 sarasehan Rp100.000 · 2 sarasehan Rp150.000 · bisa
                        bayar di tempat
                      </span>
                    </span>
                    <ChevronRight
                      size={18}
                      className="shrink-0 text-emerald-700"
                    />
                  </Link>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                <p className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-800">
                  <Lock size={16} className="text-slate-500" />
                  Belum memenuhi syarat
                </p>

                <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                  Event ini bertanda{" "}
                  <strong>{labelPermission(event?.permission_peserta)}</strong>.{" "}
                  {event?.permission_peserta === "aktif"
                    ? "Hanya anggota MPJ Akun yang dibuatkan Admin Pesantren yang dapat mengikutinya."
                    : "Hanya akun Peserta Umum yang dapat mengikutinya."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
        {icon}
      </div>

      <div>
        <p className="text-xs uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-1 font-medium text-slate-800">{value || "-"}</p>
      </div>
    </div>
  );
}