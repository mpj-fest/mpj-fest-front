import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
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
import { useAuthStore } from "@/app/store/authStore";
import { bundlingApi } from "../api/bundlingApi";
import LoadingState from "@/components/shared/LoadingState";
import RegistrationSuccessDialog from "@/components/shared/RegistrationSuccessDialog";
import { hargaBerlaku, labelHarga } from "@/lib/hargaTiket";

const rupiah = (nilai) =>
  Number(nilai) > 0 ? `Rp ${Number(nilai).toLocaleString("id-ID")}` : "Gratis";

/**
 * Pilihan PIC diwakili kunci "u:<id>" (anggota sudah punya akun lokal) atau
 * "m:<mpjapps_id>" (akun dibuatkan server saat mendaftar). Tanpa kunci ini,
 * anggota tanpa akun tidak bisa dipilih karena nilainya kosong.
 */
const kunciAnggota = (m) => {
  if (m.user_id) return `u:${m.user_id}`;
  if (m.mpjapps_id) return `m:${m.mpjapps_id}`;
  return "";
};

const bacaKunciAnggota = (kunci) => {
  const [jenis, nilai] = String(kunci || "").split(":");

  if (jenis === "u" && nilai) return { picUserId: nilai, picMpjappsId: null };
  if (jenis === "m" && nilai) return { picUserId: null, picMpjappsId: nilai };
  return { picUserId: null, picMpjappsId: null };
};

/**
 * Pendaftaran bundling: satu lembaga mendaftar ke beberapa lomba sekaligus.
 * Diskon dihitung server (tabel bundle_tiers), halaman ini hanya menampilkan
 * pratinjau sebelum transaksi dibuat.
 */
export default function BundlingRegistrationPage() {
  const navigate = useNavigate();

  const { data: myData, isLoading: myLoading } = useMyInstitutions();
  const semuaLembaga = myData?.data || [];

  const role = useAuthStore((s) => s.user?.role);
  const isPanitia = role === "super_admin" || role === "admin_event";

  // Server hanya menerima pendaftaran dari Admin Pesantren lembaga tersebut.
  // Anggota biasa tidak boleh melihat formulir ini seolah bisa mendaftar.
  const myInstitutions = useMemo(
    () =>
      isPanitia
        ? semuaLembaga
        : semuaLembaga.filter((item) => item.is_admin_lembaga),
    [semuaLembaga, isPanitia]
  );

  const { data: eventData, isLoading: eventLoading } = useEvents("all");
  const semuaEvent = eventData?.data || [];

  const { data: regData } = useMyRegistrations();
  const registrations = regData?.data || [];

  const [institutionId, setInstitutionId] = useState("");
  const [hasilDaftar, setHasilDaftar] = useState(null);
  const [picRef, setPicRef] = useState("");
  const [dipilih, setDipilih] = useState([]);
  // Dua langkah saja: (1) pilih lomba, (2) bayar.
  const [langkah, setLangkah] = useState(1);

  useEffect(() => {
    if (institutionId || myInstitutions.length === 0) return;
    setInstitutionId(myInstitutions[0].mpjapps_id);
  }, [myInstitutions, institutionId]);

  const { data: memberData } = useInstitutionMembers(institutionId);
  const anggota = memberData?.data || [];

  // Kolom perwakilan boleh kosong; isi otomatis dengan Admin Pesantren
  // supaya tidak ada kolom menggantung tanpa penjelasan.
  useEffect(() => {
    if (picRef || anggota.length === 0) return;

    const admin = anggota.find((m) => m.is_admin_lembaga && kunciAnggota(m));
    const cadangan = anggota.find((m) => kunciAnggota(m));
    const kunci = kunciAnggota(admin || cadangan || {});

    if (kunci) setPicRef(kunci);
  }, [anggota, picRef]);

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
    mutationFn: () => {
      const { picUserId, picMpjappsId } = bacaKunciAnggota(picRef);

      return bundlingApi.register({
        eventIds,
        institutionId,
        picUserId,
        picMpjappsId,
      });
    },
    onSuccess: (res) => {
      const pertama = res?.data?.[0] || res?.data;

      // Dialog hasil menggantikan toast: peserta melihat status pendaftaran
      // dan langkah berikutnya (bayar / tunggu verifikasi) tanpa ragu.
      setHasilDaftar({
        status: pertama?.status_pembayaran || "pending",
        // Tombol utama langsung membuka tagihan, bukan sekadar detail.
        detailUrl: pertama?.order_id
          ? `/participant/payments/${pertama.order_id}`
          : pertama?.id
            ? `/participant/registrations/${pertama.id}`
            : null,
      });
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
        <div className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
          <p>
            {semuaLembaga.length > 0
              ? "Pendaftaran lomba dilakukan Admin Pesantren. Hubungi pengelola pesantren Anda — pesannya sudah disiapkan di halaman Minta Didaftarkan."
              : "Akun ini belum terhubung ke pesantren mana pun. Hubungi pengelola pesantren untuk mendaftarkan crew lewat NIAM."}
          </p>

          {semuaLembaga.length > 0 && (
            <Link
              to="/participant/minta-didaftarkan"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <ArrowRight className="h-4 w-4" /> Minta Didaftarkan
            </Link>
          )}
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

      <ol className="flex items-center gap-2 text-xs font-semibold">
        {[
          { nomor: 1, label: "Pilih lomba" },
          { nomor: 2, label: "Bayar" },
        ].map((tahap) => (
          <li key={tahap.nomor} className="flex items-center gap-2">
            <span
              className={[
                "flex h-6 w-6 items-center justify-center rounded-full",
                langkah >= tahap.nomor
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-500",
              ].join(" ")}
            >
              {tahap.nomor}
            </span>
            <span
              className={
                langkah >= tahap.nomor ? "text-slate-800" : "text-slate-400"
              }
            >
              {tahap.label}
            </span>
            {tahap.nomor === 1 && (
              <span className="mx-1 h-px w-6 bg-slate-200" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>

      {langkah === 1 && (
        <>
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
                  setPicRef("");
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
              Anggota perwakilan (PIC) <span className="font-normal text-slate-400">— boleh dikosongkan</span>
            </span>
            <select
              value={picRef}
              onChange={(e) => setPicRef(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">— tidak dipilih —</option>
              {anggota.map((m) => {
                const kunci = kunciAnggota(m);

                return (
                  <option
                    key={kunci || `${m.niam}-${m.nama}`}
                    value={kunci}
                    disabled={!kunci}
                  >
                    {m.nama || `NIAM ${m.niam}`}
                    {m.niam ? ` · ${m.niam}` : ""}
                    {m.is_admin_lembaga ? " · Admin Pesantren" : ""}
                    {kunci ? "" : " (NIAM kosong)"}
                  </option>
                );
              })}
            </select>
            {anggota.length > 0 && !anggota.some((m) => kunciAnggota(m)) && (
              <span className="mt-1 block text-xs text-rose-600">
                Data anggota belum lengkap (nama/NIAM kosong) sehingga belum
                bisa dipilih sebagai PIC.
              </span>
            )}
          </label>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Trophy className="h-4 w-4 text-emerald-600" /> Pilih lomba
        </h2>

        <p className="flex items-start gap-2 text-xs text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Satu pesantren cukup satu pendaftaran per lomba. Karya yang diunggah
          boleh lebih dari satu, sesuai batas yang ditetapkan panitia.
        </p>

        {lomba.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Belum ada lomba yang dibuka.
          </div>
        )}

        {lomba.length > 0 &&
          lomba.every((event) => sudahTerdaftar.has(String(event.id))) && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">
                Pesantren ini sudah terdaftar di semua lomba yang dibuka.
              </p>
              <p className="mt-1 text-amber-800">
                Bila ada lomba yang belum dibayar, lanjutkan pembayaran dari menu
                Pembayaran. Bila ingin menambah karya, buka menu Event Saya.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  to="/participant/payments"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  <ArrowRight className="h-4 w-4" /> Lihat Pembayaran
                </Link>
                <Link
                  to="/participant/my-events"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  Event Saya
                </Link>
              </div>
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
                    <span>{rupiah(hargaBerlaku(event))} / entry</span>
                    <span>{labelHarga(event.harga_info, event.jenis)}</span>
                    {event.kategori && <span>· {event.kategori}</span>}
                    {event.max_karya_per_lembaga
                      ? `· maks ${event.max_karya_per_lembaga} karya`
                      : "· karya tanpa batas"}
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

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          {eventIds.length === 0
            ? "Pilih minimal satu lomba untuk lanjut."
            : `${eventIds.length} lomba dipilih.`}
        </p>
        <button
          type="button"
          onClick={() => setLangkah(2)}
          disabled={eventIds.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          Lanjut ke pembayaran <ArrowRight className="h-4 w-4" />
        </button>
      </div>
        </>
      )}

      {langkah === 2 && (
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

            <button
              type="button"
              onClick={() => setLangkah(1)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="h-4 w-4" /> Ubah pilihan lomba
            </button>
          </div>
        ) : null}
      </section>
      )}

      <RegistrationSuccessDialog
        open={Boolean(hasilDaftar)}
        status={hasilDaftar?.status}
        judul={hasilDaftar?.judul}
        detailUrl={hasilDaftar?.detailUrl}
        onClose={() => {
          setHasilDaftar(null);
          navigate("/participant/my-events");
        }}
      />
    </div>
  );
}
