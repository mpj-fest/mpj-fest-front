import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  AlertTriangle,
  BadgeCheck,
  Camera,
  Building2,
  KeyRound,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  School,
  Trash2,
  UserRound,
  Landmark,
} from "lucide-react";

import { useAuthStore } from "@/app/store/authStore";
import { useUpdateProfile } from "../hooks/useUpdateProfile";
import { deleteMyAccount } from "../api/profileApi";
import api from "@/lib/axios";
import PondokPicker from "@/components/shared/PondokPicker";
import { getRoleLabel } from "@/lib/utils";

const inputClass =
  "h-13 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm shadow-sm outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-500/10";

const labelClass = "mb-2 block text-sm font-medium text-slate-700";

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const updateMutation = useUpdateProfile();

  // Foto untuk kartu peserta: peserta unggah sendiri, panitia bisa menyusulkan.
  const [photoUrl, setPhotoUrl] = useState(user?.photo_url || "");
  const [photoBusy, setPhotoBusy] = useState(false);
  const inputFoto = useRef(null);

  const kirimFoto = async (file) => {
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      toast.error("Ukuran foto maksimal 4 MB.");
      return;
    }

    try {
      setPhotoBusy(true);

      const body = new FormData();
      body.append("photo", file);

      const { data } = await api.post("/my/photo", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setPhotoUrl(data.photo_url || "");
      setUser({ ...user, photo_url: data.photo_url || null });
      toast.success("Foto kartu tersimpan.");
    } catch (err) {
      const first = err.response?.data?.errors
        ? Object.values(err.response.data.errors)[0]?.[0]
        : null;

      toast.error(first || err.response?.data?.message || "Gagal mengunggah foto.");
    } finally {
      setPhotoBusy(false);
    }
  };

  const hapusFoto = async () => {
    try {
      setPhotoBusy(true);
      await api.delete("/my/photo");
      setPhotoUrl("");
      setUser({ ...user, photo_url: null });
      toast.success("Foto kartu dihapus.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus foto.");
    } finally {
      setPhotoBusy(false);
    }
  };

  const [nama, setNama] = useState(user?.nama || "");
  const [email, setEmail] = useState(user?.email || "");
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp || "");
  const [pondok, setPondok] = useState(
    user?.pesantren
      ? {
          name: user.pesantren,
          region: user.pesantren_region || "",
          alamat: user.alamat_pondok || "",
        }
      : null,
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Hapus akun sendiri — peserta yang salah jalur (mis. terlanjur umum).
  const [hapusPassword, setHapusPassword] = useState("");
  const [hapusKonfirmasi, setHapusKonfirmasi] = useState("");
  const [hapusBusy, setHapusBusy] = useState(false);

  const handleSave = async () => {
    if (!nama.trim()) {
      toast.error("Nama lengkap wajib diisi.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Email tidak valid.");
      return;
    }
    if (newPassword && newPassword.length < 8) {
      toast.error("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      toast.error("Konfirmasi password baru tidak sama.");
      return;
    }

    try {
      const response = await updateMutation.mutateAsync({
        nama: nama.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim() || null,
        pesantren: pondok?.name || null,
        pesantren_region: pondok?.region || null,
        alamat_pondok: pondok?.alamat || null,
        ...(newPassword
          ? {
              current_password: currentPassword,
              password: newPassword,
              password_confirmation: confirmPassword,
            }
          : {}),
      });

      // Sinkronkan store + localStorage agar nama/pondok langsung berubah di UI
      setUser({ ...user, ...response.data });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(response?.message || "Profil berhasil diperbarui.");
    } catch (error) {
      const msg = error.response?.data?.message || "Gagal memperbarui profil.";
      const errs = error.response?.data?.errors;
      if (errs) {
        const first = Object.values(errs)[0]?.[0];
        toast.error(first || msg);
      } else {
        toast.error(msg);
      }
    }
  };

  const bolehHapusAkun = user?.role === "peserta";

  const handleHapusAkun = async () => {
    if (hapusKonfirmasi.trim().toUpperCase() !== "HAPUS") {
      toast.error("Ketik HAPUS untuk mengonfirmasi.");
      return;
    }

    const yakin = window.confirm(
      "Hapus akun ini PERMANEN?\n\n" +
        "Seluruh data pendaftaran tanpa pembayaran lunas ikut terhapus dan tidak bisa dikembalikan. " +
        "Email Anda akan bebas dipakai untuk mendaftar ulang dengan jalur yang benar."
    );

    if (!yakin) return;

    try {
      setHapusBusy(true);

      const res = await deleteMyAccount(hapusPassword);

      toast.success(res?.message || "Akun dihapus.");
      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.message || "Gagal menghapus akun. Coba lagi.";
      const first = err.response?.data?.errors
        ? Object.values(err.response.data.errors)[0]?.[0]
        : null;

      toast.error(first || msg);
    } finally {
      setHapusBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
      {/* HEADER */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative flex flex-wrap items-center gap-5">
          <div className="relative shrink-0">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] text-3xl font-bold text-white">
              {photoUrl ? (
                <img src={photoUrl} alt="Foto profil" className="h-full w-full object-cover" />
              ) : (
                nama?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>

            <button
              type="button"
              onClick={() => inputFoto.current?.click()}
              disabled={photoBusy}
              aria-label="Ganti foto profil"
              className="absolute -bottom-3 -right-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md ring-2 ring-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {photoBusy ? <Loader2 size={14} className="animate-spin" /> : <Camera size={18} />}
            </button>
          </div>

          <input
            ref={inputFoto}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              kirimFoto(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
              <BadgeCheck size={13} />
              {getRoleLabel(user)}
            </span>
            <h1 className="mt-2 text-xl font-bold sm:text-2xl text-slate-900">
              {nama || "Profil Saya"}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
              {user?.niam && (
                <span className="font-semibold text-slate-700">
                  NIAM: {user.niam}
                </span>
              )}
              {user?.status_anggota === "anggota_mpj" && (
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <BadgeCheck size={14} />
                  Anggota MPJ
                </span>
              )}
              {pondok && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 size={14} />
                  {pondok.name}
                  {pondok.region ? ` · ${pondok.region}` : ""}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* FORM DATA DIRI */}
      <div className="space-y-4 sm:space-y-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div>
          <h2 className="flex items-center gap-2 font-black text-slate-900">
            <UserRound size={18} className="text-emerald-600" />
            Informasi Data Diri
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Data ini tampil di samping identitasmu dan pada sertifikat.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-nama" className={labelClass}>Nama Lengkap</label>
            <input id="profile-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama lengkap" className={inputClass} />
          </div>

          <div>
            <label htmlFor="profile-email" className={labelClass}>Email</label>
            <input id="profile-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" className={inputClass} />
          </div>

          <div>
            <label htmlFor="profile-whatsapp" className={labelClass}>
              No. WhatsApp
            </label>
            <input id="profile-whatsapp" type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="08xxxxxxxxxx" className={inputClass} />
          </div>
        </div>

        {/* Foto Kartu */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Camera size={16} className="text-emerald-600" />
            Foto Kartu Peserta
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Foto ini tampil di ID Card yang dicetak panitia. Gunakan foto wajah
            tegak, pencahayaan cukup, maksimal 4 MB (JPG/PNG/WEBP).
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
              {photoUrl ? (
                <img src={photoUrl} alt="Foto kartu" className="h-full w-full object-cover" />
              ) : (
                <span className="text-2xl font-black text-slate-300">
                  {nama?.charAt(0)?.toUpperCase() || "?"}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => inputFoto.current?.click()}
                disabled={photoBusy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {photoBusy ? <Loader2 size={15} className="animate-spin" /> : <Camera size={15} />}
                {photoUrl ? "Ganti foto" : "Unggah foto"}
              </button>

              {photoUrl && (
                <button
                  type="button"
                  onClick={hapusFoto}
                  disabled={photoBusy}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                >
                  <Trash2 size={15} /> Hapus
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Asal Pondok */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <School size={16} className="text-emerald-600" />
            Asal Pondok
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Dipilih dari database pondok MPJ, alamat & wilayah terisi otomatis.
          </p>

          <PondokPicker value={pondok} onChange={setPondok} />
        </div>

        {/* Ubah Password */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <KeyRound size={16} className="text-emerald-600" />
            Ubah Password <span className="font-normal text-slate-500">(kosongkan bila tidak diganti)</span>
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="profile-currentpassword" className={labelClass}>Password Saat Ini</label>
              <input id="profile-currentpassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" className={inputClass} />
            </div>
            <div>
              <label htmlFor="profile-newpassword" className={labelClass}>Password Baru</label>
              <input id="profile-newpassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min. 8 karakter" className={inputClass} />
            </div>
            <div>
              <label htmlFor="profile-confirmpassword" className={labelClass}>Konfirmasi</label>
              <input id="profile-confirmpassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Ulangi password baru" className={inputClass} />
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02] disabled:opacity-60"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Menyimpan…
            </>
          ) : (
            <>
              <Save size={16} />
              Simpan Perubahan
            </>
          )}
        </button>
      </div>

      {/* INFO AKUN */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="font-black text-slate-900">Info Akun</h2>

        <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <InfoRow icon={<Mail size={15} />} label="Email login" value={email} />
          {user?.niam && <InfoRow icon={<BadgeCheck size={15} />} label="NIAM" value={user.niam} />}
          <InfoRow icon={<MapPin size={15} />} label="Wilayah pondok" value={pondok?.region || "-"} />
          <InfoRow
            icon={<Landmark size={15} />}
            label="Alamat pondok"
            value={pondok?.alamat || "-"}
            className="sm:col-span-2"
          />
          <InfoRow icon={<Phone size={15} />} label="WhatsApp" value={whatsapp || "-"} />
        </div>
      </div>

      {/* ZONA BERBAHAYA — khusus peserta */}
      {bolehHapusAkun && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 sm:p-6">
          <h2 className="flex items-center gap-2 font-black text-rose-900">
            <AlertTriangle size={18} />
            Hapus akun saya
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-rose-800">
            Pakai bila Anda salah jalur saat mendaftar, misalnya terlanjur
            membuat akun <strong>Peserta Umum</strong> padahal seharusnya akun{" "}
            <strong>Admin Pesantren</strong>. Setelah dihapus permanen, email
            yang sama bisa dipakai mendaftar ulang dengan jalur yang benar.
          </p>

          <p className="mt-2 text-xs leading-relaxed text-rose-700">
            Akun yang sudah punya pendaftaran <strong>lunas</strong> tidak bisa
            dihapus sendiri. Hubungi panitia MPJ Fest bila masih perlu dihapus.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-hapuspassword" className={labelClass}>Sandi akun</label>
              <input id="profile-hapuspassword"
                type="password"
                value={hapusPassword}
                onChange={(e) => setHapusPassword(e.target.value)}
                placeholder="Masukkan sandi Anda"
                autoComplete="current-password"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="profile-hapuskonfirmasi" className={labelClass}>Ketik HAPUS untuk konfirmasi</label>
              <input id="profile-hapuskonfirmasi"
                value={hapusKonfirmasi}
                onChange={(e) => setHapusKonfirmasi(e.target.value)}
                placeholder="HAPUS"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleHapusAkun}
            disabled={
              hapusBusy ||
              !hapusPassword ||
              hapusKonfirmasi.trim().toUpperCase() !== "HAPUS"
            }
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={16} />
            {hapusBusy ? "Menghapus…" : "Hapus akun permanen"}
          </button>
        </div>
      )}
    </div>
  );
}

function InfoRow({ icon, label, value, className = "" }) {
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3 ${className}`}
    >
      <span className="mt-0.5 shrink-0 text-emerald-600">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        {/* teks panjang (mis. alamat pondok) di-wrap, bukan di-truncate */}
        <p className="mt-0.5 break-words font-semibold leading-relaxed text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}
