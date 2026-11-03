import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Sparkles,
  Trophy,
  UserCheck,
  Info,
} from "lucide-react";
import { toast } from "sonner";

import { useEventDetail } from "@/features/event/hooks/useEventDetail";
import { useMyInstitutions, useInstitutionMembers } from "@/features/institution/hooks/useInstitutions";
import { useRegisterLembaga } from "@/features/registration/hooks/useRegisterLembaga";
import { useMyRegistrations } from "@/features/registration/hooks/useMyRegistrations";
import LoadingState from "@/components/shared/LoadingState";

/**
 * Fase C revisi major: pendaftaran LOMBA.
 *
 * Peserta lomba = LEMBAGA (1 lembaga = 1 entry per lomba).
 * Anggota hanya dipilih sebagai anggota perwakilan (opsional).
 */
export default function LombaRegistrationPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const { data: eventData, isLoading: eventLoading } = useEventDetail(eventId);
  const event = eventData?.data;

  const { data: myData, isLoading: myLoading } = useMyInstitutions();
  const myInstitutions = myData?.data || [];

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

  const registerLembaga = useRegisterLembaga();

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

      toast.success(
        res?.message || "Pendaftaran lembaga berhasil — lanjutkan pembayaran"
      );

      if (res?.data?.id) {
        navigate(`/participant/registrations/${res.data.id}`);
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Gagal mendaftarkan lembaga"
      );
    }
  };

  if (eventLoading || myLoading) {
    return <LoadingState label="Memuat data lomba…" />;
  }

  const htm = Number(event?.htm || 0);

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-slate-600"
      >
        <ArrowLeft size={18} />
        Kembali
      </button>

      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Trophy size={12} />
            Pendaftaran Lomba — Peserta: Lembaga
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {event?.nama}
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Yang terdaftar sebagai peserta adalah <strong>lembaga/pesantren</strong>.
            Anggota hanya ditunjuk sebagai anggota perwakilan bila diperlukan.
          </p>

          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <span className="rounded-xl border border-slate-200 px-3 py-1.5 text-slate-600">
              Biaya per entry:{" "}
              <strong className="text-slate-900">
                {htm > 0 ? `Rp ${htm.toLocaleString("id-ID")}` : "Gratis"}
              </strong>
            </span>

            <span className="rounded-xl border border-slate-200 px-3 py-1.5 text-slate-600">
              Kuota: <strong className="text-slate-900">{event?.kuota} lembaga</strong>
            </span>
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
        <div className="space-y-6">
          {/* Pilih lembaga */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <Building2 size={16} className="text-[#2a7d4b]" />
              <h2 className="font-semibold text-slate-900">Lembaga Peserta</h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Pilih lembaga yang akan didaftarkan pada lomba ini.
            </p>

            <select
              value={institutionId}
              onChange={(e) => {
                setInstitutionId(e.target.value);
                setPicUserId("");
              }}
              className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
            >
              {myInstitutions.map((item) => {
                const sudah = lembagaTerdaftar.includes(String(item.mpjapps_id));

                return (
                  <option
                    key={item.mpjapps_id}
                    value={item.mpjapps_id}
                    disabled={sudah}
                  >
                    {item.nama}
                    {item.kota ? ` — ${item.kota}` : ""}
                    {sudah ? " (sudah terdaftar)" : ""}
                  </option>
                );
              })}
            </select>

            {selected && !selected.is_admin_lembaga && (
              <p className="mt-3 text-xs text-amber-700">
                Anda terdaftar di lembaga ini, tetapi bukan Admin Pesantren-nya.
                Pendaftaran mungkin ditolak oleh sistem.
              </p>
            )}
          </div>

          {/* Anggota perwakilan opsional */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <UserCheck size={16} className="text-[#2a7d4b]" />
              <h2 className="font-semibold text-slate-900">
                Anggota Perwakilan <span className="font-normal text-slate-400">(opsional)</span>
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Anggota yang bertanggung jawab mengunggah karya & berkoordinasi.
              <strong> Anggota perwakilan bukan peserta lomba</strong> — peserta tetap lembaga.
            </p>

            {memberLoading ? (
              <LoadingState compact label="Memuat anggota lembaga…" />
            ) : (
              <select
                value={picUserId}
                onChange={(e) => setPicUserId(e.target.value)}
                className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="">— Tanpa perwakilan —</option>

                {picOptions.map((member) => (
                  <option key={member.mpjapps_id} value={member.mpjapps_id}>
                    {member.nama}
                    {member.jabatan ? ` (${member.jabatan})` : ""}
                  </option>
                ))}
              </select>
            )}

            {picOptions.length === 0 && !memberLoading && (
              <p className="mt-3 flex items-start gap-2 text-xs text-slate-500">
                <Info size={14} className="mt-0.5 shrink-0" />
                Belum ada anggota terdaftar pada lembaga ini di MPJApps.
              </p>
            )}
          </div>

          {/* Ringkasan & submit */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6">
            <div>
              <p className="text-sm text-slate-500">Total pembayaran (per entry)</p>

              <p className="text-2xl font-bold text-slate-900">
                {htm > 0 ? `Rp ${htm.toLocaleString("id-ID")}` : "Gratis"}
              </p>
            </div>

            <button
              onClick={handleSubmit}
              disabled={registerLembaga.isPending || !institutionId}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 font-semibold text-white transition-all hover:shadow-md disabled:opacity-60"
            >
              <Sparkles size={18} />
              {registerLembaga.isPending
                ? "Memproses…"
                : "Daftar sebagai Lembaga"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
