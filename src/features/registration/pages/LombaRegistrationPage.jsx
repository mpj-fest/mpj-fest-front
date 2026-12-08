import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Check,
  ChevronRight,
  Info,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  UserCheck,
  Layers,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { useEventDetail } from "@/features/event/hooks/useEventDetail";
import { useMyInstitutions, useInstitutionMembers } from "@/features/institution/hooks/useInstitutions";
import { useRegisterLembaga } from "@/features/registration/hooks/useRegisterLembaga";
import { useMyRegistrations } from "@/features/registration/hooks/useMyRegistrations";
import { useAuthStore } from "@/app/store/authStore";
import LoadingState from "@/components/shared/LoadingState";
import RegistrationSuccessDialog from "@/components/shared/RegistrationSuccessDialog";
import {
  hargaBerlaku,
  hargaCoret,
  labelHarga,
} from "@/lib/hargaTiket";

/**
 * Fase C revisi major: pendaftaran LOMBA.
 *
 * Peserta lomba = LEMBAGA (1 lembaga = 1 entry per lomba).
 * Anggota hanya dipilih sebagai anggota perwakilan bila diperlukan.
 */

const rupiah = (nilai) =>
  nilai > 0 ? `Rp ${Number(nilai).toLocaleString("id-ID")}` : "Gratis";

const namaAnggota = (member) =>
  (member?.nama || "").trim() ||
  (member?.niam ? `Anggota NIAM ${member.niam}` : "Anggota tanpa nama");

const inisial = (teks) =>
  teks.replace(/^Anggota\s+/i, "").trim().charAt(0).toUpperCase() || "?";

export default function LombaRegistrationPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const { data: eventData, isLoading: eventLoading } = useEventDetail(eventId);
  const event = eventData?.data;

  const { data: myData, isLoading: myLoading } = useMyInstitutions();
  const myInstitutions = myData?.data || [];

  const role = useAuthStore((s) => s.user?.role);
  const isPanitia = role === "super_admin" || role === "admin_event";

  // Entry lomba tercatat per LEMBAGA: tandai lembaga yang sudah terdaftar pada event ini
  // supaya dropdown tidak menawarkan (dan gagal 400 pada) lembaga yang sudah masuk.
  const { data: registrationsData } = useMyRegistrations();
  const lembagaTerdaftar = (registrationsData?.data || [])
    .filter(
      (item) =>
        String(item.event_id) === String(eventId) &&
        item.institution?.mpjapps_id
    )
    .map((item) => String(item.institution.mpjapps_id));

  const [institutionId, setInstitutionId] = useState("");
  const [picUserId, setPicUserId] = useState("");

  // Tandai body: tombol bantuan (WA/back-to-top) digeser naik agar tidak
  // menutupi tombol "Daftar" pada bar aksi bawah di HP.
  useEffect(() => {
    document.body.classList.add("cta-bar-open");
    return () => document.body.classList.remove("cta-bar-open");
  }, []);

  useEffect(() => {
    if (institutionId || myInstitutions.length === 0) return;

    const tersedia = myInstitutions.find(
      (item) => !lembagaTerdaftar.includes(String(item.mpjapps_id))
    );

    setInstitutionId((tersedia || myInstitutions[0]).mpjapps_id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myInstitutions, institutionId]);

  const selected = useMemo(
    () => myInstitutions.find((i) => i.mpjapps_id === institutionId),
    [myInstitutions, institutionId]
  );

  const { data: memberData, isLoading: memberLoading } = useInstitutionMembers(
    institutionId
  );

  // Fase G: anggota perwakilan cukup dipilih dari daftar anggota — akunnya dibuatkan otomatis
  const picOptions = memberData?.data || [];
  const perwakilan = picOptions.find((m) => m.mpjapps_id === picUserId);

  const registerLembaga = useRegisterLembaga();
  const [hasilDaftar, setHasilDaftar] = useState(null);

  // Nominal checkout mengikuti harga_info server (sama dengan kartu & detail).
  const htm = hargaBerlaku(event);

  const handleSubmit = async () => {
    if (!institutionId) {
      toast.error("Pilih lembaga terlebih dahulu");
      return;
    }

    if (lembagaTerdaftar.includes(String(institutionId))) {
      toast.error("Lembaga ini sudah terdaftar pada lomba tersebut.");
      return;
    }

    try {
      const res = await registerLembaga.mutateAsync({
        eventId: Number(eventId),
        institutionId,
        picMpjappsId: picUserId || null,
      });

      setHasilDaftar({
        status: res?.data?.status_pembayaran || "pending",
        // Tombol utama membuka tagihan langsung agar peserta tak mencari-cari.
        detailUrl: res?.data?.order_id
          ? `/participant/payments/${res.data.order_id}`
          : res?.data?.id
            ? `/participant/registrations/${res.data.id}`
            : null,
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Gagal mendaftarkan lembaga"
      );
    }
  };

  if (eventLoading || myLoading) {
    return <LoadingState label="Memuat data lomba…" />;
  }

  const langkah = [
    { nomor: 1, label: "Pilih lembaga", selesai: !!institutionId },
    { nomor: 2, label: "Anggota perwakilan", selesai: !!picUserId },
    { nomor: 3, label: "Konfirmasi & bayar", selesai: false },
  ];

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-800"
      >
        <ArrowLeft size={16} />
        Kembali
      </button>

      {/* ── HERO ── */}
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#2a7d4b] via-[#256a4a] to-[#1c5039] px-6 py-9 text-white shadow-[0_24px_60px_rgba(42,125,75,0.28)] sm:px-10 sm:py-11">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-10 h-64 w-64 rounded-full bg-[#e4b93a]/15 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-100 backdrop-blur">
              <Trophy size={12} />
              Pendaftaran lomba · peserta lembaga
            </span>

            <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight sm:text-[2.6rem]">
              {event?.nama || "Pendaftaran Lomba"}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-50/80">
              Satu lembaga mendaftar satu kali untuk lomba ini. Anggota cukup
              ditunjuk sebagai perwakilan yang mengunggah karya dan berkoordinasi
              dengan panitia.{" "}
              <strong className="text-emerald-50">
                {event?.max_karya_per_lembaga
                  ? `Karya yang boleh diunggah: ${event.max_karya_per_lembaga} per pesantren.`
                  : "Jumlah karya tidak dibatasi."}
              </strong>
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-semibold text-emerald-50">
                <Wallet size={13} className="text-[#e4b93a]" />
                {rupiah(htm)} / entry
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-semibold text-emerald-50">
                <Users size={13} className="text-[#e4b93a]" />
                Kuota {event?.kuota || 0} lembaga
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-semibold text-emerald-50">
                <ShieldCheck size={13} className="text-[#e4b93a]" />
                Akun perwakilan dibuat otomatis
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-semibold text-emerald-50">
                <Layers size={13} className="text-[#e4b93a]" />
                Pendaftaran 1× · karya{" "}
                {event?.max_karya_per_lembaga
                  ? `maks ${event.max_karya_per_lembaga}`
                  : "bebas"}
              </span>
            </div>
          </div>

          {/* Langkah */}
          <div className="w-full shrink-0 rounded-2xl border border-white/12 bg-white/[0.07] p-4 backdrop-blur lg:w-64">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-200/80">
              Alur pendaftaran
            </p>

            <ol className="mt-3 space-y-2.5">
              {langkah.map((l) => (
                <li key={l.nomor} className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-black ${
                      l.selesai
                        ? "bg-[#e4b93a] text-[#1c5039]"
                        : "bg-white/12 text-emerald-100"
                    }`}
                  >
                    {l.selesai ? <Check size={13} /> : l.nomor}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      l.selesai ? "text-white" : "text-emerald-100/70"
                    }`}
                  >
                    {l.label}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Belum tertaut lembaga / bukan admin */}
      {myInstitutions.length === 0 ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-start gap-3">
            <Building2 size={20} className="mt-0.5 shrink-0 text-amber-600" />

            <div className="text-sm text-amber-800">
              <p className="font-semibold">Anda belum tertaut dengan lembaga</p>

              <p className="mt-1 text-amber-700">
                Pendaftaran lomba hanya dapat dilakukan oleh <strong>Admin Pesantren</strong>
                (pengurus pesantren yang ditunjuk di MPJApps). Jika Anda Admin Pesantren,
                pastikan akun sudah diklaim dengan NIP pesantren. Bila perlu, hubungi
                panitia MPJ Fest.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          {/* ── KIRI: pilihan ── */}
          <div className="space-y-5">
            {/* 1. Lembaga */}
            <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/40">
              <header className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#2a7d4b]">
                  <Building2 size={17} />
                </span>

                <div>
                  <h2 className="text-sm font-black uppercase tracking-[0.1em] text-slate-900">
                    Lembaga peserta
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pilih lembaga yang mewakili pesantren Anda.
                  </p>
                </div>
              </header>

              <div className="space-y-2.5 p-5">
                {myInstitutions.map((item) => {
                  const sudah = lembagaTerdaftar.includes(String(item.mpjapps_id));
                  const aktif = item.mpjapps_id === institutionId;

                  return (
                    <button
                      type="button"
                      key={item.mpjapps_id}
                      disabled={sudah}
                      onClick={() => {
                        setInstitutionId(item.mpjapps_id);
                        setPicUserId("");
                      }}
                      className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition ${
                        sudah
                          ? "cursor-not-allowed border-slate-200 bg-slate-50/70 opacity-70"
                          : aktif
                            ? "border-[#2a7d4b] bg-emerald-50/60 ring-1 ring-[#2a7d4b]/20"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                          aktif
                            ? "bg-gradient-to-br from-[#2a7d4b] to-emerald-600 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {inisial(item.nama || "P")}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block wrap-anywhere text-sm font-bold text-slate-900">
                          {item.nama}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {item.kota || "Kota belum diisi"}
                          {sudah ? " · sudah terdaftar di lomba ini" : ""}
                        </span>
                      </span>

                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                          aktif
                            ? "border-[#2a7d4b] bg-[#2a7d4b] text-white"
                            : "border-slate-300 text-transparent"
                        }`}
                      >
                        <Check size={13} />
                      </span>
                    </button>
                  );
                })}

                {selected && !selected.is_admin_lembaga && (
                  <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
                    <Info size={14} className="mt-0.5 shrink-0" />
                    Anda terdaftar di lembaga ini, tetapi bukan Admin Pesantren-nya.
                    Pendaftaran mungkin ditolak oleh sistem.
                  </p>
                )}
              </div>
            </section>

            {/* 2. Anggota perwakilan */}
            <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/40">
              <header className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#2a7d4b]">
                  <UserCheck size={17} />
                </span>

                <div>
                  <h2 className="text-sm font-black uppercase tracking-[0.1em] text-slate-900">
                    Anggota perwakilan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Penanggung jawab unggah karya. Peserta tetap lembaga.
                  </p>
                </div>
              </header>

              <div className="p-5">
                {memberLoading ? (
                  <LoadingState compact label="Memuat anggota lembaga…" />
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPicUserId("")}
                      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                        picUserId === ""
                          ? "border-[#2a7d4b] bg-emerald-50/60 ring-1 ring-[#2a7d4b]/20"
                          : "border-dashed border-slate-300 hover:border-slate-400 hover:bg-slate-50/60"
                      }`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                        <Ticket size={15} />
                      </span>

                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-slate-800">
                          Tanpa perwakilan
                        </span>
                        <span className="block text-xs text-slate-500">
                          Lembaga mengurus sendiri
                        </span>
                      </span>
                    </button>

                    {picOptions.map((member, idx) => {
                      const nama = namaAnggota(member);
                      const aktif = member.mpjapps_id === picUserId;

                      return (
                        <button
                          type="button"
                          key={member.mpjapps_id || member.niam || `anggota-${idx}`}
                          onClick={() => setPicUserId(member.mpjapps_id || "")}
                          className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                            aktif
                              ? "border-[#2a7d4b] bg-emerald-50/60 ring-1 ring-[#2a7d4b]/20"
                              : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                              aktif
                                ? "bg-gradient-to-br from-[#2a7d4b] to-emerald-600 text-white"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {inisial(nama)}
                          </span>

                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-slate-800">
                              {nama}
                            </span>
                            <span className="block truncate text-xs text-slate-500">
                              {member.jabatan || (member.niam ? `NIAM ${member.niam}` : "Anggota")}
                            </span>
                          </span>

                          {aktif && (
                            <Check size={15} className="ml-auto shrink-0 text-[#2a7d4b]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {picOptions.length === 0 && !memberLoading && (
                  <p className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                    <Info size={14} className="mt-0.5 shrink-0" />
                    Belum ada anggota terdaftar pada lembaga ini di MPJApps.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* ── KANAN: ringkasan ── */}
          <aside className="lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lg shadow-slate-200/50">
              <div className="bg-gradient-to-br from-[#2a7d4b] via-[#256a4a] to-[#1c5039] px-6 py-5 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-200/80">
                  Ringkasan pendaftaran
                </p>
                <p className="mt-1 truncate text-lg font-black">
                  {event?.nama || "Lomba"}
                </p>
              </div>

              <div className="space-y-3 px-6 py-5 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-500">Peserta</span>
                  <span className="text-right font-semibold text-slate-800">
                    Lembaga / pesantren
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-500">Lembaga</span>
                  <span className="max-w-[60%] text-right font-semibold text-slate-800">
                    {selected?.nama || "—"}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-500">Perwakilan</span>
                  <span className="max-w-[60%] text-right font-semibold text-slate-800">
                    {perwakilan ? (
                      namaAnggota(perwakilan)
                    ) : (
                      <span className="font-medium text-slate-500">
                        Dikelola lembaga
                      </span>
                    )}
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-3">
                  <div className="flex items-end justify-between gap-3">
                    <span className="text-slate-500">Total bayar</span>
                    <span className="text-2xl font-black tracking-tight text-slate-900">
                      {rupiah(htm)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {labelHarga(event?.harga_info, event?.jenis)}
                    {hargaCoret(event) ? (
                      <>
                        {" "}
                        · tarif normal{" "}
                        <span className="line-through">
                          {rupiah(hargaCoret(event))}
                        </span>
                      </>
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Biaya per entry, dibayar setelah pendaftaran tercatat.
                  </p>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={
                    registerLembaga.isPending ||
                    !institutionId ||
                    (!isPanitia && !selected?.is_admin_lembaga)
                  }
                  className="group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#1f6139] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:opacity-60"
                >
                  <Sparkles size={16} />
                  {registerLembaga.isPending ? "Memproses…" : "Daftar sebagai lembaga"}
                  <ChevronRight
                    size={16}
                    className="transition group-hover:translate-x-0.5"
                  />
                </button>

                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
                  <ShieldCheck size={13} className="mt-0.5 shrink-0 text-[#2a7d4b]" />
                  Akun anggota perwakilan dibuat otomatis. Sandi dikirim lewat
                  halaman pendaftaran setelah pembayaran diverifikasi.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Bar aksi HP: total + tombol daftar selalu terlihat tanpa scroll panjang */}
        <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+80px)] z-40 px-4 lg:hidden">
          <div className="mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-white/70 bg-white/95 p-2.5 pl-4 shadow-[0_18px_45px_rgba(15,23,42,0.18)] backdrop-blur">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium text-slate-500">Total bayar</p>
              <p className="wrap-anywhere text-base font-black text-slate-900">
                {rupiah(htm)}
              </p>
            </div>
            <button
              onClick={handleSubmit}
              disabled={
                registerLembaga.isPending ||
                !institutionId ||
                (!isPanitia && !selected?.is_admin_lembaga)
              }
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#1f6139] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 disabled:opacity-60"
            >
              {registerLembaga.isPending ? "Memproses…" : "Daftar"}
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
        {/* ruang cadangan agar konten terbawah tidak tertutup bar */}
        <div className="h-40 lg:hidden" aria-hidden="true" />
        </>
      )}

      <RegistrationSuccessDialog
        open={Boolean(hasilDaftar)}
        status={hasilDaftar?.status}
        detailUrl={hasilDaftar?.detailUrl}
        onClose={() => {
          setHasilDaftar(null);
          navigate("/participant/my-events");
        }}
      />
    </div>
  );
}
