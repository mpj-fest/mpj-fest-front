import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  BadgePercent,
  Building2,
  Check,
  Info,
  Loader2,
  Sparkles,
  Trophy,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { useEvents } from "@/features/event/hooks/useEvents";
import {
  useMyInstitutions,
  useInstitutionMembers,
} from "@/features/institution/hooks/useInstitutions";
import { useMyRegistrations } from "@/features/registration/hooks/useMyRegistrations";
import { bundlingApi } from "../api/bundlingApi";
import LoadingState from "@/components/shared/LoadingState";

const rupiah = (nilai) =>
  Number(nilai) > 0 ? `Rp ${Number(nilai).toLocaleString("id-ID")}` : "Gratis";

/**
 * Pendaftaran bundling: satu lembaga mendaftar ke beberapa lomba sekaligus.
 * Diskon dihitung server (tabel bundle_tiers), halaman ini hanya menampilkan
 * pratinjau sebelum transaksi dibuat.
 */
export default function BundlingRegistrationPage() {
  const navigate = useNavigate();

  const { data: myData, isLoading: myLoading } = useMyInstitutions();
  const myInstitutions = myData?.data || [];

  const { data: eventData, isLoading: eventLoading } = useEvents("all");
  const semuaEvent = eventData?.data || [];

  const { data: regData } = useMyRegistrations();
  const registrations = regData?.data || [];

  const [institutionId, setInstitutionId] = useState("");
  const [picUserId, setPicUserId] = useState("");
  const [dipilih, setDipilih] = useState([]);

  useEffect(() => {
    if (institutionId || myInstitutions.length === 0) return;
    setInstitutionId(myInstitutions[0].mpjapps_id);
  }, [myInstitutions, institutionId]);

  const { data: memberData } = useInstitutionMembers(institutionId);
  const anggota = memberData?.data || [];

  const lomba = useMemo(
    () => semuaEvent.filter((event) => event.jenis === "lomba"),
    [semuaEvent]
  );

  // Lembaga yang sudah terdaftar di suatu lomba tidak boleh didaftarkan ulang.
  const sudahTerdaftar = useMemo(() => {
    const set = new Set();
    registrations
      .filter(
        (item) =>
          String(item.institution?.mpjapps_id || "") === String(institutionId)
      )
      .forEach((item) => set.add(String(item.event_id)));
    return set;
  }, [registrations, institutionId]);

  const eventIds = dipilih.map((id) => Number(id));

  const { data: quoteData, isFetching: quoteLoading, error: quoteError } = useQuery({
    queryKey: ["bundle-quote", institutionId, eventIds.join("-")],
    queryFn: () =>
      bundlingApi.quote({ eventIds, institutionId }),
    enabled: Boolean(institutionId) && eventIds.length > 0,
    retry: false,
  });

  const quote = quoteData?.data;

  const simpan = useMutation({
    mutationFn: () =>
      bundlingApi.register({ eventIds, institutionId, picUserId }),
    onSuccess: (res) => {
      toast.success(res?.message || "Pendaftaran bundling berhasil");
      const pertama = res?.data?.[0] || res?.data;
      if (pertama?.id) {
        navigate(`/participant/registrations/${pertama.id}`);
      } else {
        navigate("/participant/my-events");
      }
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Gagal mendaftar bundling"),
  });

  const toggle = (id) => {
    setDipilih((prev) =>
      prev.includes(String(id))
        ? prev.filter((x) => x !== String(id))
        : [...prev, String(id)]
    );
  };

  if (myLoading || eventLoading) {
    return <LoadingState label="Memuat data bundling…" />;
  }

  if (myInstitutions.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
          Akun ini belum terhubung ke pesantren mana pun. Hubungi pengelola
          pesantren untuk mendaftarkan crew lewat NIAM.
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" /> Bundling lintas lomba
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Daftarkan pesantren ke beberapa lomba sekaligus
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Pilih lomba yang diikuti. Diskon dihitung otomatis sesuai aturan
          panitia, dan seluruh lomba dalam satu bundling memakai satu
          pembayaran.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Pesantren / lembaga
            </span>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
              <Building2 className="h-4 w-4 text-slate-400" />
              <select
                value={institutionId}
                onChange={(e) => {
                  setInstitutionId(e.target.value);
                  setDipilih([]);
                  setPicUserId("");
                }}
                className="w-full bg-transparent text-sm outline-none"
              >
                {myInstitutions.map((item) => (
                  <option key={item.mpjapps_id} value={item.mpjapps_id}>
                    {item.nama}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Anggota perwakilan (PIC)
            </span>
            <select
              value={picUserId}
              onChange={(e) => setPicUserId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">— tidak dipilih —</option>
              {anggota.map((m) => (
                <option key={m.user_id || m.niam} value={m.user_id || ""}>
                  {m.nama || `NIAM ${m.niam}`} · {m.niam}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Trophy className="h-4 w-4 text-emerald-600" /> Pilih lomba
        </h2>

        {lomba.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Belum ada lomba yang dibuka.
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {lomba.map((event) => {
            const sudah = sudahTerdaftar.has(String(event.id));
            const aktif = dipilih.includes(String(event.id));

            return (
              <button
                key={event.id}
                type="button"
                onClick={() => !sudah && toggle(event.id)}
                disabled={sudah}
                className={[
                  "flex items-start gap-3 rounded-2xl border p-4 text-left transition",
                  sudah
                    ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-70"
                    : aktif
                      ? "border-emerald-500 bg-emerald-50/60 ring-1 ring-emerald-200"
                      : "border-slate-200 bg-white hover:border-emerald-300",
                ].join(" ")}
              >
                <span
                  className={[
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                    aktif
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-300 bg-white",
                  ].join(" ")}
                >
                  {aktif && <Check className="h-3.5 w-3.5" />}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900">
                    {event.nama}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span>{rupiah(event.htm)} / entry</span>
                    {event.kategori && <span>· {event.kategori}</span>}
                    {sudah && (
                      <span className="font-medium text-emerald-700">
                        · sudah terdaftar
                      </span>
                    )}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Wallet className="h-4 w-4 text-emerald-600" /> Ringkasan biaya
        </h2>

        {quoteError && (
          <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {quoteError.response?.data?.message || "Gagal menghitung biaya."}
          </p>
        )}

        {eventIds.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
            <Info className="h-4 w-4" /> Pilih minimal satu lomba untuk melihat
            rincian.
          </p>
        ) : quoteLoading ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Menghitung…
          </p>
        ) : quote ? (
          <div className="mt-4 space-y-3 text-sm">
            <ul className="divide-y divide-slate-100">
              {(quote.items || []).map((item) => (
                <li
                  key={item.event_id}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-slate-700">{item.nama}</span>
                  <span className="font-medium text-slate-900">
                    {rupiah(item.total)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-1 rounded-xl bg-slate-50 p-3">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{rupiah(quote.gross)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span className="inline-flex items-center gap-1">
                  <BadgePercent className="h-3.5 w-3.5" />
                  Diskon {quote.tier?.label ? `· ${quote.tier.label}` : ""}
                </span>
                <span>- {rupiah(quote.discount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total bayar</span>
                <span>{rupiah(quote.total)}</span>
              </div>
            </div>

            {!quote.tier && eventIds.length > 1 && (
              <p className="text-xs text-slate-500">
                Belum ada aturan diskon aktif untuk jumlah lomba ini.
              </p>
            )}

            <button
              type="button"
              onClick={() => simpan.mutate()}
              disabled={simpan.isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {simpan.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Daftar {eventIds.length} lomba · {rupiah(quote.total)}
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
