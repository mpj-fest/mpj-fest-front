import { Link } from "react-router-dom";
import { Check, CreditCard, FileUp, QrCode } from "lucide-react";

import { REGISTRATION_STEPS } from "@/features/registration/registrationSteps";
import { namaPeserta } from "@/features/registration/namaPeserta";

/**
 * Status per registrasi event (mendukung peserta dengan BANYAK event).
 *
 * Penting: status KARYA tidak boleh disimpulkan dari "ada karya atau belum".
 * Dulu hanya `submissions_count` yang tersedia, sehingga begitu karya diunggah
 * labelnya terkunci di "Karya menunggu verifikasi" (dengan spinner) walaupun
 * panitia sudah memverifikasinya — itulah bug yang dilaporkan Admin Pesantren.
 * Sekarang backend mengirim `submissions_verified_count` / `submissions_pending_count`.
 */
function statusRegistrasi(r) {
  const paid = r.status_pembayaran === "settlement";
  const isLomba = (r.event?.jenis || "").toLowerCase() === "lomba";
  const jumlahKarya = Number(r.submissions_count || 0);
  const karyaTerverifikasi = Number(r.submissions_verified_count || 0) > 0;
  const cert = r.nomor_sertifikat != null;
  const scanned = Number(r.is_scanned || 0) === 1;

  if (cert) return { key: "done", label: "Sertifikat terbit", done: true };
  if (r.status_pembayaran === "menunggu_verifikasi")
    return { key: "proses", label: "Bukti sedang diperiksa panitia", done: false };
  if (["expired", "expire"].includes(r.status_pembayaran))
    return { key: "hangus", label: "Tagihan hangus", done: false };
  if (!paid)
    return {
      key: "bayar",
      label: isLomba
        ? "Menunggu pembayaran biaya lomba"
        : "Menunggu pembayaran HTM",
      done: false,
    };
  if (isLomba && jumlahKarya === 0)
    return { key: "karya", label: "Belum unggah karya", done: false };
  if (isLomba && karyaTerverifikasi)
    return { key: "terverifikasi", label: "Karya terverifikasi", done: true };
  if (isLomba && jumlahKarya > 0)
    return { key: "proses", label: "Karya menunggu verifikasi", done: false };
  if (!isLomba && !scanned)
    return { key: "hadir", label: "Tiket siap dipakai", done: false };
  return { key: "proses", label: "Menunggu penerbitan sertifikat", done: false };
}

const STATUS_STYLE = {
  done: "bg-green-100 text-green-700 ring-green-200",
  terverifikasi: "bg-green-100 text-green-700 ring-green-200",
  bayar: "bg-amber-50 text-amber-700 ring-amber-200",
  karya: "bg-amber-50 text-amber-700 ring-amber-200",
  hadir: "bg-sky-50 text-sky-700 ring-sky-200",
  hangus: "bg-red-50 text-red-700 ring-red-200",
  proses: "bg-slate-100 text-slate-700 ring-slate-200",
};

const AKSI = {
  bayar: { label: "Bayar sekarang", icon: CreditCard, to: tagihan },
  hangus: { label: "Aktifkan tagihan", icon: CreditCard, to: tagihan },
  karya: {
    label: "Unggah karya",
    icon: FileUp,
    to: (reg) => `/participant/registrations/${reg.id}`,
  },
  hadir: {
    label: (jumlah) => (jumlah > 1 ? "Buka QR rombongan" : "Buka QR tiket"),
    icon: QrCode,
    // Pendaftaran massal: halaman tagihan menampilkan QR tiap anggota beserta namanya.
    to: (reg, jumlah) =>
      jumlah > 1
        ? reg.order_id ? `/participant/payments/${reg.order_id}` : "/participant/my-events"
        : `/participant/tickets/${reg.id}`,
  },
};

function tagihan(reg) {
  return reg.order_id
    ? `/participant/payments/${reg.order_id}`
    : "/participant/payments";
}

export default function RegistrationProgress({
  registrations = [],
  isAdminPesantren = false,
}) {
  // Satu kartu per EVENT, bukan per baris pendaftaran: kegiatan non-lomba
  // membuat satu baris per anggota dengan `order_id` yang sama, sehingga
  // dashboard menampilkan event yang sama berulang-ulang (terbaca sebagai
  // pendaftaran ganda padahal anggotanya berbeda).
  const rows = (() => {
    const peta = new Map();

    registrations.forEach((r) => {
      const isLomba = (r.event?.jenis || "").toLowerCase() === "lomba";
      const kunci = isLomba
        ? `reg:${r.id}`
        : `ev:${r.event_id ?? r.event?.id ?? r.id}:${r.order_id || r.id}`;
      const ada = peta.get(kunci);

      if (!ada) {
        peta.set(kunci, { reg: r, jumlah: 1 });
        return;
      }

      ada.jumlah += 1;
      // wakil kartu: baris yang sudah punya sertifikat / sudah lunas lebih dulu
      const skor = (x) =>
        (x.nomor_sertifikat != null ? 2 : 0) +
        (x.status_pembayaran === "settlement" ? 1 : 0);
      if (skor(r) > skor(ada.reg)) ada.reg = r;
    });

    return [...peta.values()].map(({ reg, jumlah }) => ({
      reg,
      jumlah,
      status: statusRegistrasi(reg),
    }));
  })();

  const totalEvents = rows.length;

  const paidCount = rows.filter((x) => x.reg.status_pembayaran === "settlement")
    .length;
  const allPaid = totalEvents > 0 && paidCount === totalEvents;

  const lombaTotal = rows.filter((x) =>
    (x.reg.event?.jenis || "").toLowerCase() === "lomba",
  ).length;
  const lombaSubmitted = rows.filter(
    (x) =>
      (x.reg.event?.jenis || "").toLowerCase() === "lomba" &&
      Number(x.reg.submissions_count || 0) > 0,
  ).length;

  const certCount = rows.filter((x) => x.reg.nomor_sertifikat != null).length;
  const allCert = totalEvents > 0 && certCount === totalEvents;

  const karyaDone = lombaTotal === 0 || lombaSubmitted === lombaTotal;
  const stepDone = [true, totalEvents > 0, allPaid, karyaDone, allCert];

  const langkah = [
    null,
    totalEvents > 0 ? `${totalEvents} event` : "Belum ada",
    totalEvents > 0 ? `${paidCount}/${totalEvents} lunas` : "Menunggu",
    lombaTotal > 0 ? `${lombaSubmitted}/${lombaTotal} karya` : "Tidak ada lomba",
    totalEvents > 0 ? `${certCount}/${totalEvents} terbit` : "Menunggu",
  ];

  const perluAksi = rows.filter((x) => AKSI[x.status.key]).length;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="text-base font-bold text-slate-900">Pendaftaran saya</h2>
      <p className="text-sm text-slate-600">
        {totalEvents === 0
          ? "Belum ada event terdaftar."
          : perluAksi > 0
            ? `${perluAksi} dari ${totalEvents} pendaftaran menunggu tindakan Anda.`
            : "Semua langkah Anda sudah lengkap. Panitia memproses sisanya."}
      </p>

      {totalEvents === 0 ? (
        <div className="mt-4 rounded-xl bg-green-50 p-4">
          <p className="text-sm text-slate-700">
            {isAdminPesantren
              ? "Mulai dari memilih lomba untuk pesantren Anda: satu kali daftar, satu kali bayar."
              : "Lihat kegiatan yang tersedia. Pendaftaran peserta pesantren dikelola Admin Pesantren."}
          </p>
          <Link
            to={isAdminPesantren ? "/participant/bundling" : "/participant/events"}
            className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            {isAdminPesantren ? "Daftarkan pesantren" : "Lihat kegiatan"}
          </Link>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {rows.map(({ reg, status, jumlah }) => {
            const aksi = AKSI[status.key];
            const IkonAksi = aksi?.icon;
            // Kartu grup mewakili banyak anggota: jangan tampilkan satu nama saja.
            const anggota = jumlah > 1 ? "" : namaPeserta(reg);

            return (
              <li
                key={reg.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-slate-900">
                    {reg.event?.nama || "Event"}
                  </p>
                  <p className="text-sm text-slate-600">
                    {reg.institution?.nama
                      ? [reg.institution.nama, anggota].filter(Boolean).join(" · ")
                      : reg.event?.lokasi}
                    {jumlah > 1 ? ` · ${jumlah} anggota` : ""}
                  </p>
                  <span
                    className={`mt-1.5 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLE[status.key]}`}
                  >
                    {status.label}
                  </span>
                </div>

                {aksi && (
                  <Link
                    to={aksi.to(reg, jumlah)}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700"
                  >
                    <IkonAksi size={16} aria-hidden="true" />{" "}
                    {typeof aksi.label === "function" ? aksi.label(jumlah) : aksi.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {allCert && (
        <Link
          to="/participant/certificates"
          className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          Buka sertifikat
        </Link>
      )}

      {/* Lima langkah pendaftaran sebagai ringkasan, bukan daftar tugas. */}
      <ol className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-4 sm:grid-cols-5">
        {REGISTRATION_STEPS.map((step, index) => (
          <li key={step.title} className="flex items-start gap-2 text-sm">
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                stepDone[index] ? "bg-green-600 text-white" : "bg-slate-200 text-slate-700"
              }`}
            >
              {stepDone[index] ? <Check size={12} /> : index + 1}
            </span>
            <span className="min-w-0">
              <span className="block font-medium leading-snug text-slate-800">{step.title}</span>
              {langkah[index] && (
                <span className="block text-xs text-slate-600">{langkah[index]}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
