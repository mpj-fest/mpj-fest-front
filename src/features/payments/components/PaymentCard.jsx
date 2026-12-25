import { Link } from "react-router-dom";
import { Banknote, Check, Receipt, Trash2, UserCog, X } from "lucide-react";

import RowActionsMenu from "@/components/shared/RowActionsMenu";
import { namaPendaftar } from "../namaPendaftar";
import StatusBadge from "./StatusBadge";

/**
 * Satu kartu = satu tagihan. Tagihan massal menampilkan setiap pendaftar di
 * dalamnya, sehingga batal/hapus selalu mengenai orang yang ditunjuk.
 */
export default function PaymentCard({
  payment,
  invoiceUrl,
  isAdminView,
  isSuperAdmin,
  baseUrl,
  sibuk,
  sibukId,
  onVerify,
  onCancel,
  onDelete,
  onWakil,
}) {
  const { anggota } = payment;
  // Bukti berlaku untuk seluruh tagihan; ambil baris yang memang menunggu.
  const menunggu = anggota.find((a) => a.status_pembayaran === "menunggu_verifikasi");
  const berbukti = menunggu?.proof_path ? menunggu : anggota.find((a) => a.proof_path);
  // Bayar tunai di meja panitia: tagihan belum dibayar atau sempat hangus.
  const belumBayar = menunggu
    ? null
    : anggota.find((a) => ["pending", "expired"].includes(a.status_pembayaran));

  const aksi = (baris) => [
    {
      label: "Ganti perwakilan",
      icon: UserCog,
      onClick: () => onWakil(baris),
      hidden: !baris.institution?.nama || baris.event?.jenis !== "lomba",
    },
    {
      label: "Batalkan pendaftaran",
      icon: X,
      onClick: () => onCancel(baris),
    },
    {
      label: "Hapus permanen",
      icon: Trash2,
      tone: "danger",
      divider: true,
      onClick: () => onDelete(baris),
      hidden: !isSuperAdmin,
    },
  ];

  const pendaftar = payment.institution?.nama
    ? [payment.institution.nama, payment.pic?.nama].filter(Boolean).join(" · ")
    : payment.user?.nama;

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold leading-snug text-slate-900">
            {payment.event?.nama || "Event"}
          </h2>
          {isAdminView && pendaftar && (
            <p className="mt-0.5 text-sm font-medium text-slate-700">{pendaftar}</p>
          )}
          <p className="mt-0.5 text-sm text-slate-600 wrap-anywhere">
            {payment.order_id}
            {anggota.length > 1 ? ` · ${anggota.length} pendaftar` : ""}
          </p>
          {isAdminView && payment.user?.whatsapp && (
            <p className="mt-0.5 text-sm text-slate-600">WA {payment.user.whatsapp}</p>
          )}
        </div>

        <StatusBadge status={payment.status_pembayaran} />
      </div>

      {anggota.length > 1 && (
        <details className="mt-3 rounded-xl border border-slate-200">
          <summary className="min-h-11 px-3 py-2.5 text-sm font-semibold text-slate-700">
            Lihat {anggota.length} pendaftar
          </summary>
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {anggota.map((baris) => (
              <li key={baris.id} className="flex flex-wrap items-center gap-2 px-3 py-2">
                <div className="min-w-0 flex-1 basis-40">
                  <p className="text-sm font-medium text-slate-900">{namaPendaftar(baris)}</p>
                  <p className="text-xs text-slate-600">{baris.event?.nama}</p>
                </div>
                <StatusBadge status={baris.status_pembayaran} />
                {isAdminView && (
                  <RowActionsMenu items={aksi(baris)} disabled={sibukId === baris.id} />
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      {isAdminView && berbukti && (
        <div className="mt-3 flex items-start gap-3 rounded-xl bg-slate-50 p-3">
          <a
            href={berbukti.proof_url || `${baseUrl}/storage/${berbukti.proof_path}`}
            target="_blank"
            rel="noreferrer"
            className="shrink-0"
          >
            <img
              src={berbukti.proof_url || `${baseUrl}/storage/${berbukti.proof_path}`}
              alt="Bukti transfer, buka ukuran penuh"
              width={88}
              height={88}
              loading="lazy"
              className="h-22 w-22 rounded-lg border border-slate-200 bg-white object-cover"
            />
          </a>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900">
              {menunggu
                ? "Bukti menunggu verifikasi"
                : ["settlement", "success"].includes(berbukti.status_pembayaran)
                  ? "Bukti sudah disetujui"
                  : "Bukti transfer"}
            </p>
            <p className="text-xs text-slate-600">Ketuk gambar untuk memperbesar.</p>

            {menunggu && (
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onVerify(menunggu.id, "accept")}
                  disabled={sibuk}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-green-600 px-4 text-sm font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
                >
                  <Check size={16} aria-hidden="true" /> Setujui
                </button>
                <button
                  type="button"
                  onClick={() => onVerify(menunggu.id, "reject")}
                  disabled={sibuk}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <X size={16} aria-hidden="true" /> Tolak
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {isAdminView && belumBayar && (
        <div className="mt-3 rounded-xl bg-slate-50 p-3">
          <p className="text-sm font-semibold text-slate-900">Belum ada bukti transfer</p>
          <p className="text-xs text-slate-600">
            Peserta membayar tunai di tempat? Tandai lunas setelah uang diterima.
          </p>
          <button
            type="button"
            onClick={() => onVerify(belumBayar.id, "accept", { tunai: true, jumlah: anggota.length })}
            disabled={sibuk}
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-green-600 px-4 text-sm font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
          >
            <Banknote size={16} aria-hidden="true" /> Terima tunai
          </button>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <Link
          to={invoiceUrl}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-green-300 bg-green-50 px-4 text-sm font-semibold text-green-700 transition hover:bg-green-100"
        >
          <Receipt size={16} aria-hidden="true" /> Lihat tagihan
        </Link>

        {isAdminView && anggota.length === 1 && (
          <RowActionsMenu items={aksi(anggota[0])} disabled={sibukId === payment.id} />
        )}
      </div>
    </article>
  );
}
