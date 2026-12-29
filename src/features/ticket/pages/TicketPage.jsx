import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import QrGambar from "../components/QrGambar";
import JsBarcode from "jsbarcode";
import { Ticket, Check, Bus, Users, MessageCircle } from "lucide-react";
import HalaqahGroupLinks from "../HalaqahGroupLinks";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { labelTitikTransport, namaTitikTransport } from "@/lib/transport";

import { roomDisplay, roomPendingMessage } from "@/features/halaqah/roomView";
import { evaluationApi } from "@/features/halaqah/api";
import { ticketApi } from "../api/ticketApi";
import { useTicket } from "../hooks/useTicket";
import StatusBadge from "@/features/payments/components/StatusBadge";
import LoadingState from "@/components/shared/LoadingState";

export default function TicketPage() {
  const { registrationId } = useParams();
  const { data, isLoading, error } = useTicket(registrationId);
  const queryClient = useQueryClient();

  const simpanGender = useMutation({
    mutationFn: (jenisKelamin) =>
      ticketApi.simpanJenisKelamin(registrationId, jenisKelamin),
    onSuccess: () => {
      toast.success("Jenis kelamin tersimpan.");
      queryClient.invalidateQueries({ queryKey: ["ticket", registrationId] });
    },
    onError: (err) =>
      toast.error(
        err?.response?.data?.message || "Gagal menyimpan. Coba lagi."
      ),
  });

  const ticket = data?.data;

  // Kuesioner evaluasi Halaqah (pasca-acara) — tidak mengunci tiket.
  const { data: evaluation } = useQuery({
    queryKey: ["halaqah-evaluation-form", registrationId],
    queryFn: () => evaluationApi.participant(registrationId),
    enabled: Boolean(registrationId) && ticket?.status_pembayaran !== undefined,
    retry: false,
  });
  const evaluationData = evaluation;
  const evaluationPending = evaluationData?.open && !evaluationData?.completed;

const isUsed = ticket?.is_scanned === true || ticket?.is_scanned === 1 || ticket?.is_scanned === "1";
// Acara bersesi: QR yang sama dipindai lagi di sesi berikutnya, jangan ditutup.
const tutupQr = isUsed && !ticket?.multi_sesi;

const isSettled =
  ticket?.status_pembayaran === "settlement" ||
  ticket?.status_pembayaran === "success";

  // Server menolak tiket utk event LOMBA (400: "khusus event non-lomba")
  const isLombaEvent =
    error?.response?.status === 400 &&
    String(error?.response?.data?.message || "").includes("non-lomba");

  if (isLoading) {
    return <LoadingState bentuk="tiket" label="Memuat tiket…" />;
  }

  if (isLombaEvent) {
    return (
      <div className="mx-auto max-w-4xl space-y-10">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-200">
            <Ticket className="text-emerald-600" />
          </div>

          <h1 className="text-xl font-bold text-slate-900">
            Event ini tidak menggunakan tiket QR
          </h1>

          <p className="text-sm text-slate-500">
            Tiket QR khusus event non-lomba. Untuk lomba, cukup unggah karya
            dan ikuti ketentuan yang diumumkan panitia.
          </p>
        </div>
      </div>
    );
  }

  if (error) return <div role="alert" className="mx-auto max-w-2xl rounded-xl border border-red-200 bg-white p-4 sm:p-6 text-red-700"><h1 className="mb-1 text-lg font-bold text-slate-900">Tiket belum bisa dibuka</h1>{error.response?.data?.message || "Tiket tidak dapat dimuat. Periksa koneksi lalu muat ulang halaman."}</div>;

  if (!isSettled) {
    return (
      <div className="mx-auto max-w-4xl space-y-10">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 ring-1 ring-red-200">
            <Ticket className="text-red-500" />
          </div>

          <h1 className="text-xl font-bold text-slate-900">
            Tiket belum tersedia
          </h1>

          <p className="text-sm text-slate-500">
            QR tiket akses akan muncul setelah pembayaran Anda lunas
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
      {/* Form Pemetaan belum diisi: pengingat saja, QR tetap bisa dipakai masuk. */}
      {ticket?.halaqah_required === true && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:p-5">
          <p className="min-w-0 flex-1 text-sm text-amber-900">
            <span className="font-semibold">Form Pemetaan Halaqah belum diisi.</span>{" "}
            QR di bawah tetap bisa dipakai masuk. Isi form (sekitar 3 menit) agar
            Anda mendapat komisi, kamar, dan grup WhatsApp yang sesuai.
          </p>
          <Link
            to={`/participant/registrations/${registrationId}/halaqah`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 active:bg-emerald-900"
          >
            Isi Form Pemetaan
          </Link>
        </div>
      )}

      {/* TIKET MASUK: QR paling atas, dipakai saat antre di pintu */}
      {ticket?.transport_only ? (
        <div>
          <h1 className="text-xl font-bold text-slate-900">{ticket.nama_acara}</h1>
          <p className="mt-1 text-sm text-slate-700">
            Atas nama {ticket.nama_peserta}. Tiket ini hanya untuk naik
            kendaraan, bukan tiket masuk acara.
          </p>
        </div>
      ) : (
      <section
        aria-label="Tiket masuk"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white md:flex"
      >
        <div className="flex flex-col items-center justify-center gap-3 border-b border-dashed border-slate-300 bg-green-50 p-5 md:w-[320px] md:border-b-0 md:border-r">
          <div className="relative rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            {ticket?.qr_code_content ? (
              <QrGambar
                value={ticket.qr_code_content}
                size={240}
                className={tutupQr ? "opacity-20" : ""}
              />
            ) : (
              <div className="flex h-[220px] w-[220px] items-center justify-center p-4 text-center text-sm text-slate-600">
                Kode tiket belum tersedia. Muat ulang halaman ini. Bila tetap
                kosong, hubungi panitia.
              </div>
            )}

            {tutupQr && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-white">
                  <Check size={26} aria-hidden="true" />
                </span>
                <p className="font-bold text-slate-900">Sudah masuk</p>
              </div>
            )}
          </div>

          <p className="text-center text-sm font-medium text-slate-700">
            {tutupQr
              ? "Tiket ini sudah dipakai"
              : isUsed
                ? "Sudah hadir. Tunjukkan QR ini lagi di sesi berikutnya"
                : "Tunjukkan QR ini ke petugas"}
          </p>
          {!tutupQr && ticket?.qr_code_content && (
            <p className="max-w-[16rem] text-center text-xs text-slate-600">
              Sulit terbaca? Naikkan kecerahan layar dan matikan mode gelap di
              pengaturan browser.
            </p>
          )}
        </div>

        <div className="min-w-0 flex-1 p-5 sm:p-6">
          <StatusBadge status={ticket?.status_pembayaran} />

          <h1 className="mt-2 text-xl font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl">
            {ticket?.nama_acara}
          </h1>

          <dl className="mt-4 divide-y divide-slate-100">
            <Info label="Peserta" value={ticket?.nama_peserta} />
            {/* Petugas bisa check-in manual dengan NIAM bila QR tidak terbaca. */}
            {ticket?.niam && <Info label="NIAM" value={ticket.niam} />}
            {ticket?.halaqah && (
              <>
                <Info
                  label="Komisi"
                  value={ticket.halaqah.commission?.name || ticket.halaqah.commission}
                />
                <Info
                  label="Ruangan komisi"
                  value={ticket.halaqah.location || "Menunggu pengaturan panitia"}
                />
                {roomDisplay(ticket.halaqah) && (
                  <Info label="Penginapan" value={roomDisplay(ticket.halaqah)} />
                )}
              </>
            )}
            {isUsed && <Info label="Waktu masuk" value={ticket?.scanned_at} />}
            <Info label="No. tiket" value={`#${ticket?.ticket_id}`} />
            <Info label="No. pesanan" value={ticket?.order_id} />
          </dl>

          {ticket?.halaqah && !roomDisplay(ticket.halaqah) && (
            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              {roomPendingMessage(ticket.halaqah)}
            </p>
          )}
        </div>
      </section>
      )}

      {/* LENGKAPI JENIS KELAMIN + GRUP WA */}
      {ticket?.halaqah ? <HalaqahGroupLinks ticket={ticket} registrationId={registrationId} /> : ticket?.transport_only ? null : !ticket?.jenis_kelamin ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <Users size={16} /> Lengkapi jenis kelamin
          </p>
          <p className="mt-1 text-sm text-amber-800">
            Dibutuhkan untuk mengarahkan Anda ke grup WhatsApp putra atau putri.
            Tidak perlu daftar atau bayar ulang.
          </p>

          <div className="mt-3 flex gap-2">
            {["putra", "putri"].map((jk) => (
              <button
                key={jk}
                type="button"
                onClick={() => simpanGender.mutate(jk)}
                disabled={simpanGender.isPending}
                className="h-11 flex-1 rounded-xl bg-white text-sm font-semibold capitalize text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100 disabled:opacity-60"
              >
                {jk}
              </button>
            ))}
          </div>
        </div>
      ) : ticket?.grup_wa_url ? (
        <a
          href={ticket.grup_wa_url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
        >
          <span className="flex items-center gap-2">
            <MessageCircle size={16} /> Gabung grup WhatsApp{" "}
            {ticket.jenis_kelamin === "putri" ? "Putri" : "Putra"}
          </span>
          <span className="text-xs font-medium text-emerald-700">Buka →</span>
        </a>
      ) : null}

      {/* KUESIONER EVALUASI HALAQAH (pasca-acara) */}
      {evaluationPending && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <p className="text-sm font-semibold text-emerald-800">Evaluasi Halaqah</p>
          <h3 className="mt-1 text-lg font-bold text-slate-900">Bagaimana Halaqah tahun ini?</h3>
          <p className="mt-2 text-sm text-slate-700">
            Isi kuesioner singkat agar panitia bisa memperbaiki Halaqah berikutnya. Jawaban tidak memengaruhi tiket Anda.
          </p>
          <Link
            to={`/participant/registrations/${registrationId}/halaqah/evaluation`}
            className="mt-4 inline-flex rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Isi Kuesioner Evaluasi
          </Link>
        </div>
      )}

      {evaluationData?.completed && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
          Terima kasih. Jawaban evaluasi Halaqah Anda sudah tersimpan.
        </div>
      )}

      {/* TIKET TRANSPORTASI — satu QR per arah (PP = dua QR) */}
      {ticket?.transport?.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-200">
              <Bus size={18} className="text-emerald-600" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Tiket Transportasi
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Barcode ini terpisah dari tiket masuk. Tunjukkan ke petugas
                transportasi saat naik kendaraan.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {ticket.transport.map((tiket) => (
              <TransportTicket
                key={tiket.id}
                addon={tiket}
                peserta={ticket?.nama_peserta}
                acara={ticket?.nama_acara}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Tiket transportasi satu arah.
 *
 * Kode `TRP-<registrasi>-<addon>-J|P` dibaca petugas di titik jemput;
 * status "Sudah Naik" diambil dari `naik_at`, bukan dari tiket masuk.
 */
/** Tanggal slot (YYYY-MM-DD) -> "25 Des 2026". */
const tanggalPendek = (iso) => {
  if (!iso) return "";

  const bulan = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  const [tahun, bulanKe, hari] = String(iso).slice(0, 10).split("-");

  if (!tahun || !bulanKe || !hari) return iso;

  return `${Number(hari)} ${bulan[Number(bulanKe) - 1]} ${tahun}`;
};

function TransportTicket({ addon, peserta, acara }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current || !addon?.kode) return;

    try {
      JsBarcode(svgRef.current, String(addon.kode), {
        format: "CODE128",
        displayValue: true,
        fontSize: 13,
        height: 64,
        margin: 6,
        lineColor: "#0f172a",
        background: "#ffffff",
      });
    } catch {
      // Barcode gagal digambar (kode aneh) — kode teks tetap tampil di bawah.
    }
  }, [addon?.kode]);

  const dipakai = Boolean(addon?.sudah_naik);
  const slot = addon?.slot;
  const jadwal = slot
    ? `${tanggalPendek(slot.tanggal)} · ${slot.jam} WIB · ${labelTitikTransport(addon?.arah)}: ${namaTitikTransport(slot)}`
    : null;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-emerald-700">
            Tiket Transportasi
          </p>
          <p className="mt-1 text-base font-bold text-slate-900">
            {addon?.addon} · {addon?.arah_label}
          </p>
          <p className="truncate text-xs text-slate-500">{peserta}</p>
          <p className="truncate text-xs text-slate-500">{acara}</p>
          {jadwal ? (
            <p className="mt-1 text-xs font-medium text-emerald-700">
              {jadwal}
            </p>
          ) : (
            <p className="mt-1 text-xs font-medium text-amber-700">
              Jadwal belum dipilih. Pilih di Portal Peserta.
            </p>
          )}
          {slot?.gelombang ? (
            <p className="text-[11px] text-slate-500">{slot.gelombang}</p>
          ) : null}
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
            dipakai
              ? "bg-slate-100 text-slate-600 ring-slate-200"
              : "bg-emerald-50 text-emerald-700 ring-emerald-200"
          }`}
        >
          {dipakai ? "Sudah dipakai" : "Aktif"}
        </span>
      </div>

      <div className={`mt-4 rounded-xl bg-white p-2 ring-1 ring-slate-100 ${dipakai ? "opacity-40" : ""}`}>
        <svg ref={svgRef} className="mx-auto block h-auto w-full max-w-[300px]" role="img" aria-label={`Barcode tiket transportasi ${addon?.kode}`} />
      </div>

      <p className="mt-2 break-all text-center font-mono text-[11px] text-slate-500">
        {addon?.kode}
      </p>

      {dipakai && (
        <p className="mt-1 text-center text-[11px] text-slate-500">
          Sudah Naik
          {addon?.naik_at ? ` · ${addon.naik_at}` : ""}
        </p>
      )}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-sm text-slate-600">{label}</dt>
      <dd className="min-w-0 text-right text-sm font-semibold text-slate-900 wrap-anywhere">
        {value || "-"}
      </dd>
    </div>
  );
}
