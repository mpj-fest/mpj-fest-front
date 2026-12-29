import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Award,
  ImageIcon,
  PenTool,
  Save,
  UserCog,
  Loader2,
} from "lucide-react";

import LoadingState from "@/components/shared/LoadingState";
import CertificateSheet from "@/components/shared/CertificateSheet";

import {
  useCertificate,
  useSaveCertificate,
  useIssuePanitia,
  useUploadCertificateBackground,
} from "../hooks/useCertificate";
import PageHeader from "@/components/shared/PageHeader";

/** URL pratinjau berkas pilihan; dilepas saat berkas berganti. */
function usePratinjauBerkas(file) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  return url;
}

/** Isian satu penanda tangan; kosong = penanda tangan resmi festival. */
function KartuPenanda({ judul, idAwal, bawaan, nama, jabatan, gambar, onUbah, onBerkas }) {
  return (
    <fieldset className="rounded-2xl border border-slate-200 p-4">
      <legend className="px-1 text-sm font-semibold text-slate-900">{judul}</legend>

      <label htmlFor={`${idAwal}-nama`} className="mt-1 block text-sm font-medium text-slate-700">Nama</label>
      <input
        id={`${idAwal}-nama`}
        type="text"
        value={nama}
        onChange={(e) => onUbah("nama", e.target.value)}
        placeholder={bawaan?.nama || "Nama penanda tangan"}
        className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />

      <label htmlFor={`${idAwal}-jabatan`} className="mt-3 block text-sm font-medium text-slate-700">Jabatan</label>
      <input
        id={`${idAwal}-jabatan`}
        type="text"
        value={jabatan}
        onChange={(e) => onUbah("jabatan", e.target.value)}
        placeholder={bawaan?.jabatan || "Jabatan"}
        className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />

      {bawaan?.nama && (
        <p className="mt-2 text-xs text-slate-600">
          Kosongkan untuk memakai {bawaan.nama} ({bawaan.jabatan}).
        </p>
      )}

      <label htmlFor={`${idAwal}-ttd`} className="mt-3 block text-sm font-medium text-slate-700">
        Gambar tanda tangan (PNG latar transparan paling rapi)
      </label>
      <input
        id={`${idAwal}-ttd`}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => onBerkas(e.target.files?.[0] ?? null)}
        className="mt-1 block w-full cursor-pointer rounded-xl border border-slate-200 p-2.5 text-sm"
      />
      {gambar ? (
        <img src={gambar} alt={`Tanda tangan ${judul}`} className="mt-3 h-20 rounded-xl border border-slate-200 bg-white p-2 object-contain" />
      ) : (
        <p className="mt-2 text-xs text-slate-600">Belum ada gambar tanda tangan; sertifikat tampil dengan ruang tanda tangan kosong.</p>
      )}
    </fieldset>
  );
}

export default function CertificateSetupPage() {
  const { eventId, jenis: jenisParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const apiUrl = import.meta.env.VITE_API_URL || "";
  const baseUrl = apiUrl.replace(/\/api\/?$/, "");

  // Route admin-event: /.../certificates (tanpa :jenis) → peserta.
  // Route super-admin: /.../certificates/:jenis (peserta|panitia|juri).
  // Super Admin memakai segmen rute (:jenis); Admin Event memakai ?jenis=agar
  // template Peserta dan Panitia bisa dibuka dari satu halaman yang sama.
  const jenis = jenisParam || searchParams.get("jenis") || "peserta";

  const { data, isLoading } = useCertificate(eventId, jenis);

  const saveMutation = useSaveCertificate();

  const issueMutation = useIssuePanitia();

  const backgroundMutation = useUploadCertificateBackground();

  const [backgroundUrl, setBackgroundUrl] = useState("");
  const [backgroundName, setBackgroundName] = useState("");

  const handleBackground = (file) => {
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      toast.error("Ukuran desain maksimal 4 MB.");
      return;
    }

    setBackgroundUrl(URL.createObjectURL(file));
    setBackgroundName(file.name);

    backgroundMutation.mutate(
      { eventId, jenis, file },
      {
        onSuccess: (res) => {
          toast.success("Desain latar sertifikat tersimpan.");
          if (res?.data?.background_url) setBackgroundUrl(res.data.background_url);
        },
        onError: (err) => {
          toast.error(
            err?.response?.data?.message || "Gagal mengunggah desain latar.",
          );
        },
      },
    );
  };

  const terisiUntuk = useRef(null);

  const handleIssue = () => {
    issueMutation.mutate(eventId, {
      onSuccess: (res) => {
        toast.success(res?.message || "Sertifikat panitia diterbitkan.");
      },
      onError: (err) => {
        toast.error(
          err?.response?.data?.message || "Gagal menerbitkan sertifikat.",
        );
      },
    });
  };

  const [form, setForm] = useState({
    jenis,
    format_nomor: "",

    primary_color: "#FF5733",
    secondary_color: "#FFFFFF",
    text_color: "#000000",

    logo_paths: [],
    existing_logos: [],

    signer_name: "",
    signer_position: "",

    signature_path: null,
    existing_signature: "",

    signer2_name: "",
    signer2_position: "",
    signature2_path: null,
    existing_signature2: "",

    custom_text: "",

    // Sertifikat peserta tertahan sampai panitia menerbitkan.
    is_published: false,
  });

  useEffect(() => {
    if (!data) return;

    // Unggah latar ikut memuat ulang data; isian yang belum disimpan jangan ditimpa.
    const kunci = `${eventId}-${data.jenis ?? jenis}`;
    if (terisiUntuk.current === kunci) return;
    terisiUntuk.current = kunci;

    setBackgroundUrl(data.background_url ?? "");
    setBackgroundName("");

    setForm({
      // Template yang belum dibuat hanya membawa penanda tangan bawaan.
      jenis: data.jenis ?? jenis,
      format_nomor: data.format_nomor ?? "",

      primary_color: data.primary_color ?? "#FF5733",
      secondary_color: data.secondary_color ?? "#FFFFFF",
      text_color: data.text_color ?? "#000000",

      logo_paths: [],
      existing_logos: data.logo_paths ?? [],

      signer_name: data.signer_name ?? "",
      signer_position: data.signer_position ?? "",

      signature_path: null,
      existing_signature: data.signature_path ?? "",

      signer2_name: data.signer2_name ?? "",
      signer2_position: data.signer2_position ?? "",
      signature2_path: null,
      existing_signature2: data.signature2_path ?? "",

      custom_text: data.custom_text ?? "",

      is_published: Boolean(data.is_published),
    });
  }, [data]);

  const handleSubmit = (e) => {
    e.preventDefault();
    simpan(form.is_published);
  };

  /** Simpan seluruh isian; `terbit` = status terbit ke peserta yang dikirim. */
  const simpan = (terbit, pesanSukses) => {
    const formData = new FormData();

    formData.append("jenis", form.jenis);
    formData.append("format_nomor", form.format_nomor);

    formData.append("primary_color", form.primary_color);
    formData.append("secondary_color", form.secondary_color);
    formData.append("text_color", form.text_color);

    formData.append("signer_name", form.signer_name);
    formData.append("signer_position", form.signer_position);
    formData.append("custom_text", form.custom_text);

    if (form.signature_path) {
      formData.append("signature_path", form.signature_path);
    }

    formData.append("signer2_name", form.signer2_name);
    formData.append("signer2_position", form.signer2_position);
    if (form.signature2_path) {
      formData.append("signature2_path", form.signature2_path);
    }

    form.logo_paths.forEach((file) => {
      formData.append("logo_paths[]", file);
    });

    if (jenis === "peserta") {
      formData.append("is_published", terbit ? "1" : "0");
    }

    saveMutation.mutate(
      { eventId, payload: formData },
      {
        onSuccess: (res) => {
          terisiUntuk.current = null;
          setForm((prev) => ({ ...prev, is_published: Boolean(res?.data?.is_published) }));
          toast.success(pesanSukses || res?.message || "Pengaturan sertifikat tersimpan.");
        },
        onError: (err) => {
          toast.error(
            Object.values(err?.response?.data?.errors || {})?.[0]?.[0] ||
              err?.response?.data?.message ||
              "Gagal menyimpan pengaturan sertifikat.",
          );
        },
      },
    );
  };

  const bawaan = data?.penanda_tangan_bawaan ?? [];
  const ttd1Baru = usePratinjauBerkas(form.signature_path);
  const ttd2Baru = usePratinjauBerkas(form.signature2_path);
  const ttd1 = ttd1Baru || (form.existing_signature ? `${baseUrl}${form.existing_signature}` : null);
  const ttd2 = ttd2Baru || (form.existing_signature2 ? `${baseUrl}${form.existing_signature2}` : null);
  const labelJenis = jenis === "panitia" ? "Panitia" : jenis === "juri" ? "Juri" : "Peserta";

  // Pratinjau memakai lembar yang sama dengan sertifikat unduhan peserta.
  const configPratinjau = {
    custom_text: form.custom_text,
    signers: [
      { name: form.signer_name || bawaan[0]?.nama, position: form.signer_position || bawaan[0]?.jabatan, signature_url: ttd1 },
      { name: form.signer2_name || bawaan[1]?.nama, position: form.signer2_position || bawaan[1]?.jabatan, signature_url: ttd2 },
    ],
  };

  if (isLoading) {
    return <LoadingState bentuk="form" label="Memuat data…" />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Hero Header */}
      <PageHeader
        title="Pengaturan Sertifikat"
        description="Atur nomor, penanda tangan, dan teks tambahan sertifikat acara."
      >
{/* Pemisah template: Peserta dan Panitia punya desain sendiri-sendiri. */}
          <div className="mt-5 flex flex-wrap gap-2">
            {[
              { id: "peserta", label: "Template Peserta" },
              { id: "panitia", label: "Template Panitia" },
              ...(jenisParam ? [{ id: "juri", label: "Template Juri" }] : []),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (jenisParam) {
                    // Rute Super Admin memakai segmen tetap: ganti segmen terakhir.
                    const dasar = location.pathname.replace(
                      /\/(peserta|panitia|juri)$/,
                      ""
                    );
                    navigate(`${dasar}/${tab.id}`);
                    return;
                  }

                  setSearchParams(tab.id === "peserta" ? {} : { jenis: tab.id });
                }}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  jenis === tab.id
                    ? "bg-emerald-600 text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {tab.label}
                {jenis === tab.id && (
                  <span className="ml-2 text-[11px] font-normal opacity-80">
                    sedang diatur
                  </span>
                )}
              </button>
            ))}
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Setiap jenis punya pengaturan sendiri untuk event ini. Simpan salah
            satu template tanpa mengubah template lainnya.
          </p>
      </PageHeader>

      {/* ── STATUS TERBIT SERTIFIKAT PESERTA ── */}
      {jenis === "peserta" && (
        <section
          aria-label="Status terbit sertifikat peserta"
          className={`flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${
            form.is_published ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"
          }`}
        >
          <div className="min-w-0">
            <p className="font-bold text-slate-900">
              {form.is_published ? "Sudah terbit ke peserta" : "Ditahan, belum terbit ke peserta"}
            </p>
            <p className="mt-1 max-w-2xl text-sm text-slate-700">
              {form.is_published
                ? "Peserta yang memenuhi syarat sudah bisa melihat dan mengunduh sertifikat ini."
                : "Peserta belum bisa melihat sertifikat. Periksa pratinjau di bawah, lalu terbitkan bila sudah sesuai."}
            </p>
            {!form.format_nomor.trim() && (
              <p className="mt-1 text-xs font-semibold text-amber-900">Isi format nomor sertifikat dulu sebelum menerbitkan.</p>
            )}
          </div>

          <button
            type="button"
            disabled={saveMutation.isPending || !form.format_nomor.trim()}
            onClick={() => {
              const terbit = !form.is_published;
              const tanya = terbit
                ? "Terbitkan sertifikat ke peserta sekarang? Isian di bawah ikut disimpan."
                : "Tahan lagi sertifikat ini? Peserta tidak bisa mengunduhnya sampai diterbitkan ulang.";
              if (window.confirm(tanya)) {
                simpan(terbit, terbit ? "Sertifikat diterbitkan ke peserta." : "Sertifikat ditahan dari peserta.");
              }
            }}
            className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${
              form.is_published
                ? "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 active:bg-slate-100"
                : "bg-emerald-700 text-white hover:bg-emerald-800 active:bg-emerald-900"
            }`}
          >
            {saveMutation.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {form.is_published ? "Tahan lagi" : "Terbitkan ke peserta"}
          </button>
        </section>
      )}

      {/* ── TERBITKAN SERTIFIKAT PANITIA (khusus super-admin, jenis panitia) ── */}
      {jenis === "panitia" && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e4b93a] to-[#c88f1e] text-white shadow-lg shadow-amber-400/30">
              <UserCog size={22} />
            </div>

            <div>
              <p className="font-black text-slate-900">
                Terbitkan Sertifikat Panitia
              </p>

              <p className="max-w-xl text-sm text-slate-500">
                Buat nomor sertifikat untuk semua admin event yang ditugaskan
                pada event ini. Admin event bisa mengunduhnya di menu
                "Sertifikat" mereka.
              </p>
            </div>
          </div>

          <button
            onClick={handleIssue}
            disabled={issueMutation.isPending}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#e4b93a] to-[#c88f1e] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-amber-500/25 transition hover:scale-[1.02] disabled:opacity-60"
          >
            {issueMutation.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Menerbitkan…
              </>
            ) : (
              <>
                <Award size={16} />
                Terbitkan Sekarang
              </>
            )}
          </button>
        </div>
      )}

      {/* Main Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4 sm:space-y-6"
      >
        {/* Nomor Sertifikat */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Award size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Nomor Sertifikat</h3>
          </div>

          <input
            type="text"
            aria-label="Format nomor sertifikat"
              placeholder="CERT/EVENT-A/[NOMOR]/VI/2026"
            value={form.format_nomor}
            onChange={(e) =>
              setForm({
                ...form,
                format_nomor: e.target.value,
              })
            }
            className="
            w-full
            rounded-xl
            border
            border-slate-200
            px-4
            py-3
            outline-none
            focus:border-emerald-500
          "
          />

          <p className="mt-2 text-sm text-slate-500">
            Gunakan <b>[NOMOR]</b> sebagai placeholder nomor urut.
          </p>
        </div>

        {/* Identitas visual tetap: warna dan logo mengikuti desain resmi festival. */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
          <div className="flex shrink-0 items-center gap-4 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200">
            <img src="/mpj-vertical-color.png" alt="Logo Media Pondok Jawa Timur" width={40} height={48} className="h-12 w-auto" />
            <span aria-hidden="true" className="h-9 w-px bg-slate-200" />
            <img src="/logo-mpj-fest.png" alt="Logo MPJ Fest" width={34} height={56} className="h-14 w-auto" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Logo dan warna mengikuti desain resmi</h3>
            <p className="mt-1 text-sm text-slate-600">
              Semua sertifikat memakai logo Media Pondok Jawa Timur dan MPJ Fest dengan warna biru, toska, dan oranye dari logo festival. Bagian ini tidak perlu diatur per event.
            </p>
          </div>
        </div>

        {/* Penandatangan: kiri dan kanan */}
        <div>
          <div className="mb-4 flex items-center gap-2">
            <PenTool aria-hidden="true" size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Penanda tangan</h3>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <KartuPenanda
              judul="Penanda tangan kiri"
              idAwal="ttd-kiri"
              bawaan={bawaan[0]}
              nama={form.signer_name}
              jabatan={form.signer_position}
              gambar={ttd1}
              onUbah={(kunci, nilai) =>
                setForm((prev) => ({ ...prev, [kunci === "nama" ? "signer_name" : "signer_position"]: nilai }))
              }
              onBerkas={(file) => setForm((prev) => ({ ...prev, signature_path: file }))}
            />
            <KartuPenanda
              judul="Penanda tangan kanan"
              idAwal="ttd-kanan"
              bawaan={bawaan[1]}
              nama={form.signer2_name}
              jabatan={form.signer2_position}
              gambar={ttd2}
              onUbah={(kunci, nilai) =>
                setForm((prev) => ({ ...prev, [kunci === "nama" ? "signer2_name" : "signer2_position"]: nilai }))
              }
              onBerkas={(file) => setForm((prev) => ({ ...prev, signature2_path: file }))}
            />
          </div>
        </div>

        {/* Custom Text */}
        <div>
          <label htmlFor="certificate-setup-custom-text" className="mb-3 block font-semibold text-slate-900">
            Teks Tambahan
          </label>

          <textarea id="certificate-setup-custom-text"
            rows={5}
            value={form.custom_text}
            onChange={(e) =>
              setForm({
                ...form,
                custom_text: e.target.value,
              })
            }
            className="
            w-full
            rounded-xl
            border
            border-slate-200
            px-4
            py-3
            outline-none
            focus:border-emerald-500
          "
          />
        </div>

        {/* Desain latar (template gambar) — dipakai sebagai dasar sertifikat. */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <ImageIcon size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Desain Latar Sertifikat</h3>
          </div>

          <p className="text-sm text-slate-600">
            Simpan gambar desain jadi (JPG, PNG, atau WEBP, maksimal 4 MB) sebagai
            arsip event. Sertifikat yang diunduh memakai desain resmi MPJ Fest pada
            pratinjau di bawah, bukan gambar ini.
          </p>

          <input aria-label="Gambar latar sertifikat"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleBackground(e.target.files?.[0])}
            className="mt-4 block w-full rounded-xl border border-slate-200 p-3"
          />

          {backgroundMutation.isPending && (
            <div className="mt-3 flex items-center gap-2 text-sm text-emerald-700">
              <Loader2 size={16} className="animate-spin" />
              Mengunggah desain…
            </div>
          )}

          {backgroundName && (
            <p className="mt-2 text-xs text-slate-500">{backgroundName}</p>
          )}

          {backgroundUrl && (
            <img
              src={backgroundUrl}
              alt="Desain latar sertifikat"
              className="mt-4 max-h-64 w-full rounded-xl border border-slate-200 object-contain"
            />
          )}
        </div>

        {/* Pratinjau: lembar yang sama dengan sertifikat unduhan, memakai isian saat ini. */}
        <div>
          <h3 className="mb-3 font-semibold text-slate-900">Pratinjau Sertifikat {labelJenis}</h3>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 sm:p-4">
            <CertificateSheet
              printId={null}
              recipientName={jenis === "panitia" ? "Nama Panitia" : jenis === "juri" ? "Nama Juri" : "Nama Peserta"}
              recipientUnit={jenis === "peserta" ? "Asal Pesantren" : ""}
              nomor={(form.format_nomor || "[NOMOR]").replace("[NOMOR]", "001")}
              eventName={data?.event_name || "Nama Kegiatan"}
              roleLabel={labelJenis}
              config={configPratinjau}
              baseUrl={baseUrl}
            />
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Pratinjau mengikuti nomor, teks tambahan, dan penanda tangan yang sedang diisi. Simpan untuk menerapkannya.
          </p>
        </div>

        {/* Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="
            inline-flex
            items-center
            gap-2
            rounded-xl
            bg-gradient-to-r
            from-[#2a7d4b]
            to-[#2a7d4bcc]
            px-5
            py-3
            text-sm
            font-semibold
            text-white
            transition-all
           
            hover:from-[#2a7d4b]
            hover:to-[#2a7d4bcc]
          "
          >
            <Save size={18} />

            {saveMutation.isPending ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      </form>
    </div>
  );
}
