import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { useAuthStore } from "@/app/store/authStore";
import { getRoleBasePath } from "@/utils/rolePath";
import { useNotifikasi, useTandaiDibaca } from "../hooks/useNotifikasi";

const pesan = (n) => {
  const isi = n.isi || {};
  if (n.tipe === "lunas")
    return `Pembayaran lunas untuk ${isi.event || "kegiatan"}${
      isi.peserta ? `: ${isi.peserta}` : ""
    }${isi.verifikator ? ` · diverifikasi ${isi.verifikator}` : ""}`;
  if (n.tipe === "menunggu_konfirmasi")
    return `Bukti pembayaran menunggu konfirmasi: ${isi.lembaga || isi.peserta || "peserta"} (${
      isi.event || "kegiatan"
    })`;
  if (n.tipe === "pendaftaran_baru")
    return `Pendaftaran baru ${isi.lembaga || isi.peserta || ""} pada ${
      isi.event || "kegiatan"
    }, menunggu pembayaran`;
  if (n.tipe === "bukti_ditolak")
    return `Bukti pembayaran ditolak${isi.verifikator ? ` oleh ${isi.verifikator}` : ""}, silakan unggah ulang${isi.alasan ? `. Alasan: ${isi.alasan}` : ""}`;
  if (n.tipe === "minta_ulasan")
    return `Kehadiran Anda${isi.event ? ` di ${isi.event}` : ""} sudah tercatat. Beri bintang dan kritik atau saran untuk festival di dashboard.`;
  return isi.judul || "Notifikasi";
};

const waktu = (v) =>
  v
    ? new Date(v).toLocaleString("id-ID", {
        day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
      })
    : "";

export default function NotifikasiBell() {
  const [buka, setBuka] = useState(false);
  const kotak = useRef(null);
  const navigate = useNavigate();
  const role = useAuthStore((state) => state.user?.role);
  const { data } = useNotifikasi();
  const tandai = useTandaiDibaca();

  const belum = data?.belum_dibaca ?? 0;
  const daftar = data?.data ?? [];

  useEffect(() => {
    if (!buka) return;
    const klik = (e) => {
      if (kotak.current && !kotak.current.contains(e.target)) setBuka(false);
    };
    document.addEventListener("mousedown", klik);
    return () => document.removeEventListener("mousedown", klik);
  }, [buka]);

  const bukaTautan = (n) => {
    setBuka(false);
    if (!n.dibaca) tandai.mutate(n.id);
    const link = n.isi?.link;
    if (!link) return;

    // Server mengirim tautan tanpa awalan peran (mis. "/payments").
    const dasar = getRoleBasePath(role) || "";
    navigate(link.startsWith(`${dasar}/`) ? link : `${dasar}${link}`);
  };

  return (
    <div className="relative shrink-0" ref={kotak}>
      <button
        aria-label="Notifikasi"
        onClick={() => setBuka((b) => !b)}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white/70 text-slate-600 transition hover:border-green-300 hover:text-green-700"
      >
        <Bell size={17} />
        {belum > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
            {belum > 99 ? "99+" : belum}
          </span>
        )}
      </button>

      {buka && (
        <div
          className="fixed inset-x-3 top-20 z-50 overflow-hidden sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[22rem] rounded-2xl border border-slate-200 bg-white shadow-xl"
          role="dialog"
          aria-label="Daftar notifikasi"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-slate-800">Notifikasi</p>
            {belum > 0 && (
              <button
                onClick={() => tandai.mutate(null)}
                disabled={tandai.isPending}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline disabled:opacity-50"
              >
                <CheckCheck size={13} /> Tandai dibaca
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {daftar.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">
                Belum ada notifikasi.
              </p>
            ) : (
              daftar.map((n) => (
                <button
                  key={n.id}
                  onClick={() => bukaTautan(n)}
                  className={`flex w-full items-start gap-3 border-b border-slate-50 px-4 py-3 text-left transition hover:bg-slate-50 ${
                    n.dibaca ? "opacity-70" : ""
                  }`}
                >
                  <span
                    className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                      n.dibaca ? "bg-slate-200" : "bg-emerald-500"
                    }`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-800">
                      {n.judul || "Notifikasi"}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-600 wrap-anywhere">
                      {pesan(n)}
                    </span>
                    <span className="mt-1 block text-[10px] text-slate-500">
                      {waktu(n.waktu)}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
