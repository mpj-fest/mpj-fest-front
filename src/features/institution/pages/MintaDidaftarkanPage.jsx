import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CalendarDays,
  Copy,
  Info,
  MessageCircle,
  PhoneOff,
  UserRound,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import {
  useInstitutionAdminContact,
  useMyInstitutions,
} from "@/features/institution/hooks/useInstitutions";
import LoadingState from "@/components/shared/LoadingState";
import ListEmpty from "@/components/shared/ListEmpty";

/**
 * Halaman "Minta Didaftarkan" untuk anggota biasa.
 *
 * Anggota tidak boleh mendaftarkan pesantrennya sendiri (aturan server),
 * jadi halaman ini menunjukkan siapa yang harus dihubungi — Admin Pesantren —
 * lengkap dengan tombol WhatsApp berisi pesan siap kirim.
 */
export default function MintaDidaftarkanPage() {
  const { data: institutionData, isLoading } = useMyInstitutions();
  const semuaLembaga = institutionData?.data || [];

  const lembagaSaya = useMemo(
    () => semuaLembaga.filter((item) => !item.is_admin_lembaga),
    [semuaLembaga]
  );

  const adminSaya = useMemo(
    () => semuaLembaga.filter((item) => item.is_admin_lembaga),
    [semuaLembaga]
  );

  const [dipilih, setDipilih] = useState("");
  const lembaga = useMemo(() => {
    if (lembagaSaya.length === 0) return null;

    return (
      lembagaSaya.find((item) => item.mpjapps_id === dipilih) || lembagaSaya[0]
    );
  }, [lembagaSaya, dipilih]);

  const { data: kontakData, isLoading: kontakLoading } =
    useInstitutionAdminContact(lembaga?.mpjapps_id);

  const admin = kontakData?.data?.admin || [];
  const pesan =
    kontakData?.data?.pesan ||
    "Assalamualaikum, saya anggota pesantren dan ingin didaftarkan mengikuti kegiatan MPJ Fest. Mohon dibantu ya. Terima kasih.";

  const salinPesan = async () => {
    try {
      await navigator.clipboard.writeText(pesan);
      toast.success("Pesan disalin. Tempel di WhatsApp Admin Pesantren.");
    } catch {
      toast.error("Gagal menyalin. Salin manual dari kotak pesan di bawah.");
    }
  };

  if (isLoading) return <LoadingState label="Memuat data pesantren..." />;

  return (
    <div className="space-y-6">
      <section
        className="rounded-[28px] border p-6 md:p-8"
        style={{
          background: "linear-gradient(135deg,#ffffff,#eef7f0)",
          borderColor: "rgba(37,106,74,.08)",
        }}
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <Users size={14} /> Untuk anggota pesantren
        </span>

        <h1 className="mt-4 text-2xl font-black text-[#256a4a] md:text-3xl">
          Minta Didaftarkan
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Pendaftaran kegiatan dan lomba dilakukan oleh{" "}
          <strong>Admin Pesantren Anda</strong>. Hubungi beliau lewat WhatsApp —
          pesannya sudah disiapkan, tinggal kirim.
        </p>
      </section>

      {lembagaSaya.length > 1 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Pilih pesantren
            </span>
            <select
              value={lembaga?.mpjapps_id || ""}
              onChange={(e) => setDipilih(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              {lembagaSaya.map((item) => (
                <option key={item.mpjapps_id} value={item.mpjapps_id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </label>
        </section>
      )}

      {adminSaya.length > 0 && (
        <section className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <Info size={16} className="mt-0.5 shrink-0" />
          <p>
            Akun Anda tercatat sebagai Admin Pesantren. Anda bisa langsung
            mendaftarkan pesantren lewat{" "}
            <Link to="/participant/bundling" className="font-semibold underline">
              Daftar Bundling
            </Link>
            .
          </p>
        </section>
      )}

      {!lembaga ? (
        <ListEmpty
          icon={Building2}
          title="Belum terhubung ke pesantren"
          description="Akun ini belum terhubung ke lembaga mana pun. Hubungi pengurus pesantren untuk didaftarkan lewat NIAM, atau ikuti event yang dibuka untuk umum."
        />
      ) : (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Building2 size={16} className="text-emerald-600" />
              {lembaga.nama}
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Jabatan Anda: {lembaga.jabatan || "anggota"}
              {lembaga.niam ? ` · NIAM ${lembaga.niam}` : ""}
            </p>

            <div className="mt-4 space-y-2">
              {kontakLoading && (
                <p className="text-sm text-slate-500">Memuat kontak pengelola...</p>
              )}

              {!kontakLoading && admin.length === 0 && (
                <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                  <PhoneOff size={16} className="mt-0.5 shrink-0 text-slate-400" />
                  <p>
                    Kontak Admin Pesantren belum terdaftar di sistem. Hubungi
                    pengurus pesantren secara langsung, atau minta panitia MPJ
                    Fest menambahkan Admin Pesantren lewat menu{" "}
                    <strong>Admin Pesantren</strong>.
                  </p>
                </div>
              )}

              {admin.map((orang, index) => (
                <div
                  key={`${orang.nama}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                      <UserRound size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {orang.nama}
                      </p>
                      <p className="text-xs text-slate-500">
                        {orang.jabatan || "Admin Pesantren"}
                        {orang.whatsapp ? ` · ${orang.whatsapp}` : ""}
                      </p>
                    </div>
                  </div>

                  {orang.tautan_wa ? (
                    <a
                      href={orang.tautan_wa}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle size={14} /> Chat WhatsApp
                    </a>
                  ) : (
                    <span className="text-xs text-slate-500">
                      Nomor WA belum tercatat
                    </span>
                  )}
                </div>
              ))}
            </div>

            {admin.length > 0 && (
              <button
                type="button"
                onClick={salinPesan}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300"
              >
                <Copy size={14} /> Salin pesan
              </button>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            <p className="font-semibold text-slate-800">Yang perlu diketahui</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                Satu pesantren cukup <strong>satu pendaftaran per lomba</strong>.
                Karya yang diunggah boleh lebih dari satu, sesuai batas yang
                ditetapkan panitia.
              </li>
              <li>
                Biaya dibayar sekali untuk semua lomba yang dipilih sekaligus.
              </li>
              <li>
                Setelah didaftarkan, tiket dan karya Anda muncul di menu{" "}
                <strong>Event Saya</strong>.
              </li>
            </ul>

            <Link
              to="/participant/events"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <CalendarDays size={14} /> Lihat acara yang dibuka
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
