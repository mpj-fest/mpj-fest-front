import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Sparkles,
  Award,
  Palette,
  ImageIcon,
  PenTool,
  Save,
  UserCog,
  Loader2,
} from "lucide-react";

import { HexColorPicker } from "react-colorful";
import LoadingState from "@/components/shared/LoadingState";

import {
  useCertificate,
  useSaveCertificate,
  useIssuePanitia,
  useUploadCertificateBackground,
} from "../hooks/useCertificate";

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

    custom_text: "",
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
      jenis: data.jenis ?? "peserta",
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

      custom_text: data.custom_text ?? "",
    });
  }, [data]);

  const handleSubmit = (e) => {
    e.preventDefault();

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

    form.logo_paths.forEach((file) => {
      formData.append("logo_paths[]", file);
    });

    saveMutation.mutate(
      { eventId, payload: formData },
      {
        onSuccess: () => {
          terisiUntuk.current = null;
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

  if (isLoading) {
    return <LoadingState label="Memuat data…" />;
  }

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={12} />
            Certificate Setup
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            Pengaturan Sertifikat
          </h1>

          <p className="mt-2 text-slate-500">
            Atur tampilan sertifikat, logo, warna, dan penandatangan acara.
          </p>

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

          <p className="mt-3 text-xs text-slate-400">
            Setiap jenis punya pengaturan sendiri untuk event ini. Simpan salah
            satu template tanpa mengubah template lainnya.
          </p>
        </div>
      </div>

      {/* ── TERBITKAN SERTIFIKAT PANITIA (khusus super-admin, jenis panitia) ── */}
      {jenis === "panitia" && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 p-6">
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
        className="rounded-3xl border border-slate-200 bg-white p-6 space-y-8"
      >
        {/* Nomor Sertifikat */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Award size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Nomor Sertifikat</h3>
          </div>

          <input
            type="text"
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

        {/* Warna */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Palette size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Warna Sertifikat</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                label: "Primary Color",
                value: form.primary_color,
                key: "primary_color",
              },
              {
                label: "Secondary Color",
                value: form.secondary_color,
                key: "secondary_color",
              },
              {
                label: "Text Color",
                value: form.text_color,
                key: "text_color",
              },
            ].map((item) => (
              <div key={item.key} className="rounded-2xl border-slate-200 p-4">
                <label className="block text-sm font-medium text-slate-600 mb-3">
                  {item.label}
                </label>

                <div
                  key={item.key}
                  className="rounded-2xl border border-slate-200 p-4"
                >
                  <label className="block text-sm font-medium text-slate-600 mb-3">
                    {item.label}
                  </label>

                  <HexColorPicker
                    color={item.value}
                    onChange={(color) =>
                      setForm((prev) => ({
                        ...prev,
                        [item.key]: color,
                      }))
                    }
                  />

                  <input
                    type="text"
                    value={item.value}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        [item.key]: e.target.value,
                      }))
                    }
                    className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Logo */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <ImageIcon size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Logo Sertifikat</h3>
          </div>

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) =>
              setForm({
                ...form,
                logo_paths: Array.from(e.target.files),
              })
            }
            className="
            block
            w-full
            rounded-xl
            border
            border-slate-200
            p-3
          "
          />

          <div className="mt-4 flex flex-wrap gap-3">
            {form.existing_logos?.map((logo, index) => (
              <img
                key={index}
                src={`${baseUrl}${logo}`}
                alt=""
                className="
                h-24
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-2
                object-contain
              "
              />
            ))}

            {form.logo_paths.map((file, index) => (
              <img
                key={index}
                src={URL.createObjectURL(file)}
                alt=""
                className="
                h-24
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-2
                object-contain
              "
              />
            ))}
          </div>
        </div>

        {/* Penandatangan */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <PenTool size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Penandatangan</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Nama Penandatangan"
              value={form.signer_name}
              onChange={(e) =>
                setForm({
                  ...form,
                  signer_name: e.target.value,
                })
              }
              className="
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              focus:border-emerald-500
              outline-none
            "
            />

            <input
              type="text"
              placeholder="Jabatan Penandatangan"
              value={form.signer_position}
              onChange={(e) =>
                setForm({
                  ...form,
                  signer_position: e.target.value,
                })
              }
              className="
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              focus:border-emerald-500
              outline-none
            "
            />
          </div>

          <div className="mt-4">
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setForm({
                  ...form,
                  signature_path: e.target.files[0],
                })
              }
              className="
              block
              w-full
              rounded-xl
              border
              border-slate-200
              p-3
            "
            />

            {(form.existing_signature || form.signature_path) && (
              <div className="mt-4">
                <img
                  src={
                    form.signature_path
                      ? URL.createObjectURL(form.signature_path)
                      : `${baseUrl}${form.existing_signature}`
                  }
                  alt=""
                  className="
                  h-28
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  p-2
                  object-contain
                "
                />
              </div>
            )}
          </div>
        </div>

        {/* Custom Text */}
        <div>
          <label className="mb-3 block font-semibold text-slate-900">
            Teks Tambahan
          </label>

          <textarea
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
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <ImageIcon size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Desain Latar Sertifikat</h3>
          </div>

          <p className="text-sm text-slate-500">
            Unggah gambar desain jadi (JPG, PNG, atau WEBP). Gambar ini menjadi
            dasar sertifikat; teks nama, nomor, dan penandatangan tetap otomatis.
            Maksimal 4 MB.
          </p>

          <input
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

        {/* Pratinjau desain — memakai nilai form saat ini, bukan hasil simpan. */}
        <div>
          <label className="mb-3 block font-semibold text-slate-900">
            Pratinjau Sertifikat {jenis === "panitia" ? "Panitia" : jenis === "juri" ? "Juri" : "Peserta"}
          </label>

          <div
            className="overflow-hidden rounded-2xl border-2 p-8 text-center shadow-sm"
            style={{
              borderColor: form.primary_color,
              backgroundColor: form.secondary_color,
              color: form.text_color,
              backgroundImage: backgroundUrl ? `url(${backgroundUrl})` : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <p
              className="text-xs font-bold uppercase tracking-[0.3em]"
              style={{ color: form.primary_color }}
            >
              MPJ Fest
            </p>

            <h3 className="mt-2 text-2xl font-black uppercase tracking-wide">
              Sertifikat {jenis === "panitia" ? "Panitia" : jenis === "juri" ? "Juri" : "Peserta"}
            </h3>

            <p className="mt-4 text-[11px] uppercase tracking-widest opacity-70">
              Diberikan kepada
            </p>

            <p className="mt-1 text-lg font-bold">
              {jenis === "panitia" ? "Nama Panitia" : jenis === "juri" ? "Nama Juri" : "Nama Peserta"}
            </p>

            <p className="mt-1 text-xs opacity-80">
              {jenis === "peserta" ? "Asal Pesantren" : "Divisi / Tugas"}
            </p>

            {form.custom_text && (
              <p className="mx-auto mt-4 max-w-lg text-xs leading-relaxed opacity-80">
                {form.custom_text}
              </p>
            )}

            <div className="mt-6 flex items-end justify-center gap-6 text-[10px]">
              <div className="text-center">
                {form.existing_signature || form.signature_path ? (
                  <img
                    src={
                      form.signature_path
                        ? URL.createObjectURL(form.signature_path)
                        : `${baseUrl}${form.existing_signature}`
                    }
                    alt="Tanda tangan"
                    className="mx-auto mb-1 h-10 object-contain"
                  />
                ) : (
                  <div className="mb-1 h-10" />
                )}
                <p className="font-semibold">{form.signer_name || "Nama Penanda Tangan"}</p>
                <p className="opacity-70">{form.signer_position || "Jabatan"}</p>
              </div>
            </div>
          </div>

          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
            Pratinjau ini mengikuti warna, teks tambahan, dan penanda tangan yang
            sedang diisi. Simpan untuk menerapkan ke sertifikat yang diterbitkan.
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
            hover:shadow-md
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
