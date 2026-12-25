import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bus,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ScanLine,
  Search,
  Ticket,
  Truck,
  UserCheck,
  Users,
  UserX,
  XCircle,
  Radio,
} from "lucide-react";

import api from "@/lib/axios";
import { labelTitikTransport, namaTitikTransport } from "@/lib/transport";
import { pilihJadwalOtomatis, walkinReadiness } from "../walkinForm";
import { authApi } from "@/features/auth/api/authApi";
import { useAuthStore } from "@/app/store/authStore";
import StatCard from "@/components/dashboard/StatCard";

const arahLabel = (arah) =>
  arah === "pulang" ? "Pulang (Hari akhir)" : "Jemput (Hari pertama)";

const TABS = [
  { id: "ringkasan", label: "Ringkasan", icon: CalendarDays },
  { id: "pindai", label: "Pindai QR", icon: ScanLine },
  { id: "tiket", label: "Tiket Dadakan", icon: Ticket },
  { id: "manifest", label: "Manifest", icon: Users },
  { id: "angkut", label: "Angkut Barang", icon: Truck },
];

// Status permintaan angkut barang — diubah PJ Transport (akun sopir) dari
// dashboard sopir lewat dropdown.
const STATUS_ANGKUT = {
  diajukan: "Diajukan",
  dijadwalkan: "Dijadwalkan",
  diantar: "Diantar",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};

const STATUS_TIKET = {
  settlement: { label: "Lunas", cls: "bg-emerald-50 text-emerald-700" },
  success: { label: "Lunas", cls: "bg-emerald-50 text-emerald-700" },
  menunggu_verifikasi: { label: "Menunggu verifikasi", cls: "bg-sky-50 text-sky-700" },
  pending: { label: "Belum bayar", cls: "bg-amber-50 text-amber-700" },
  expired: { label: "Kedaluwarsa", cls: "bg-rose-50 text-rose-700" },
  failed: { label: "Gagal", cls: "bg-rose-50 text-rose-700" },
};

/** "Senin, 22 Desember 2026" — judul hari untuk jadwal angkut barang. */
function namaHari(iso) {
  if (!iso || iso === "-") return "Tanpa tanggal";
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00+07:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

/** Selisih waktu menuju jadwal berikutnya, dalam bentuk teks ringkas. */
function hitungSisa(tanggal, jam) {
  if (!tanggal || !jam) return null;
  const target = new Date(`${String(tanggal).slice(0, 10)}T${jam}:00+07:00`);
  if (Number.isNaN(target.getTime())) return null;

  const ms = target.getTime() - Date.now();
  if (ms <= 0) return { lewat: true, teks: "Jadwal sudah dimulai" };

  const total = Math.floor(ms / 60000);
  const hari = Math.floor(total / 1440);
  const sisaJam = Math.floor((total % 1440) / 60);
  const menit = total % 60;
  const teks = hari
    ? `${hari} hari ${sisaJam} jam lagi`
    : sisaJam
      ? `${sisaJam} jam ${menit} menit lagi`
      : `${menit} menit lagi`;

  return { lewat: false, teks };
}

/**
 * Portal Sopir — gaya mengikuti dashboard internal MPJ Fest.
 *
 * Sopir melihat jadwal yang ditugaskan, seluruh manifest gabungan, memindai QR
 * peserta, dan mencatat naik. Tidak ada akses ke menu admin.
 */
export default function DriverPortalPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [tab, setTab] = useState("ringkasan");
  const [kode, setKode] = useState("");
  const [hasil, setHasil] = useState(null);
  const [riwayat, setRiwayat] = useState([]);
  const [cari, setCari] = useState("");
  const [filter, setFilter] = useState("semua");
  const [kamera, setKamera] = useState(false);
  const [sekarang, setSekarang] = useState(() => Date.now());
  const [eventTiketId, setEventTiketId] = useState("");
  const [addonTiketId, setAddonTiketId] = useState("");
  const [slotTiket, setSlotTiket] = useState({});
  const [identitasTiket, setIdentitasTiket] = useState("");
  const [namaTiket, setNamaTiket] = useState("");
  const [emailTiket, setEmailTiket] = useState("");
  const [hasilTiket, setHasilTiket] = useState(null);
  const mengirim = useRef(false);
  const kodRef = useRef(null);

  const { data: slotsData, isLoading } = useQuery({
    queryKey: ["driver-slots"],
    queryFn: async () => (await api.get("/my/driver/slots")).data,
  });

  const slots = slotsData?.data?.slots || [];

  const { data: ticketEventsData } = useQuery({
    queryKey: ["driver-ticket-events"],
    queryFn: async () => (await api.get("/my/driver/ticket-events")).data,
    enabled: user?.role === "sopir",
  });
  const eventsTiket = ticketEventsData?.data || [];
  const eventTiketTerpilih = eventsTiket.find((e) => String(e.id) === String(eventTiketId));
  const addonsTiket = eventTiketTerpilih?.addons || [];
  const addonTiketTerpilih = addonsTiket.find((a) => String(a.id) === String(addonTiketId));
  const arahTiket = addonTiketTerpilih?.arah_list || [];
  const slotTersedia = addonTiketTerpilih?.slots || {};

  const {
    data: walkinData,
    isFetching: memuatWalkin,
  } = useQuery({
    queryKey: ["driver-walkin-tickets"],
    queryFn: async () => (await api.get("/my/driver/walkin-tickets")).data,
    enabled: user?.role === "sopir",
    refetchInterval: 15000,
  });
  const walkinTiket = walkinData?.data || [];

  // Angkut barang: akun transportasi hanya MELIHAT daftar permintaan panitia.
  const { data: angkutData, isFetching: memuatAngkut } = useQuery({
    queryKey: ["driver-logistics"],
    queryFn: async () => (await api.get("/logistics-requests")).data,
    enabled: user?.role === "sopir",
    refetchInterval: 60000,
  });
  const angkutRows = angkutData?.data?.rows || [];

  // PJ Transport (sopir) memperbarui status permintaan angkut barang.
  const ubahStatusAngkut = useMutation({
    mutationFn: async ({ id, status }) =>
      (await api.patch(`/logistics-requests/${id}/status`, { status })).data,
    onSuccess: () => {
      toast.success("Status angkut barang diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["driver-logistics"] });
    },
    onError: (err) =>
      toast.error(
        err?.response?.data?.message || "Gagal memperbarui status angkut barang."
      ),
  });

  useEffect(() => {
    if (!eventTiketId && eventsTiket.length === 1) {
      setEventTiketId(String(eventsTiket[0].id));
    }
  }, [eventsTiket, eventTiketId]);

  useEffect(() => {
    setAddonTiketId("");
    setSlotTiket({});
  }, [eventTiketId]);

  useEffect(() => {
    // Pilih otomatis jadwal pertama yang masih tersedia untuk tiap arah,
    // supaya sopir tidak tertahan di tombol "Terbitkan Tiket" saat layanan
    // punya lebih dari satu jadwal.
    setSlotTiket(pilihJadwalOtomatis(addonTiketTerpilih));
  }, [addonTiketId]);

  const kesiapanTiket = walkinReadiness({
    eventId: eventTiketId,
    addonId: addonTiketId,
    arahList: arahTiket,
    slotTiket,
    identitas: identitasTiket,
    nama: namaTiket,
  });

  const {
    data: manifestData,
    isFetching: memuatManifest,
    isError: manifestGagal,
    error: manifestError,
    refetch: muatManifest,
  } = useQuery({
    queryKey: ["driver-manifest"],
    queryFn: async () => (await api.get("/my/driver/manifest")).data,
    refetchInterval: 60000,
  });

  const manifest = manifestData?.data;

  // Jam berjalan untuk hitungan menuju jadwal berikutnya.
  useEffect(() => {
    const timer = setInterval(() => setSekarang(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Hitung ulang tiap render; `sekarang` (state jam) memicu render berkala.
  const jadwalBerikut = (() => {
    void sekarang;
    const urut = [...slots]
      .map((slot) => ({ slot, sisa: hitungSisa(slot.tanggal, slot.jam) }))
      .sort((a, b) => {
        if (!a.sisa || !b.sisa) return 0;
        if (a.sisa.lewat !== b.sisa.lewat) return a.sisa.lewat ? 1 : -1;
        return 0;
      });

    return urut.find((item) => item.sisa && !item.sisa.lewat) || urut[0] || null;
  })();

  const daftarPenumpang = useMemo(() => {
    const kata = cari.trim().toLowerCase();

    return (manifest?.peserta || []).filter((orang) => {
      if (filter === "belum" && orang.sudah_naik) return false;
      if (filter === "sudah" && !orang.sudah_naik) return false;

      if (!kata) return true;

      return [orang.nama, orang.niam, orang.order_id, orang.telepon]
        .filter(Boolean)
        .some((nilai) => String(nilai).toLowerCase().includes(kata));
    });
  }, [manifest, cari, filter]);

  const total = Number(manifest?.jumlah || 0);
  const sudah = Number(manifest?.sudah_naik || 0);
  const belum = Number(manifest?.belum_naik || total - sudah);
  const persenNaik = total ? Math.round((sudah / total) * 100) : 0;

  const scan = useMutation({
    mutationFn: async ({ qr, override = false, sessionId = null }) => {
      const payload = { qr_code: qr, override };
      if (sessionId) payload.session_id = sessionId;
      const { data } = await api.post("/tickets/scan", payload);
      return data;
    },
    onSuccess: (res, vars) => {
      setHasil({ ok: true, pesan: res?.message, data: res?.data, kode: vars.qr });
      setRiwayat((lama) =>
        [
          {
            id: `${vars.qr}-${Date.now()}`,
            nama: res?.data?.nama_peserta || vars.qr,
            jam: new Date().toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            ok: true,
          },
          ...lama,
        ].slice(0, 5),
      );
      toast.success(res?.message || "Check-in berhasil.");
      setKode("");
      queryClient.invalidateQueries({ queryKey: ["driver-manifest"] });
      queryClient.invalidateQueries({ queryKey: ["driver-walkin-tickets"] });
    },
    onError: (err, vars) => {
      const pesan =
        err?.response?.data?.message || "QR tidak dikenali. Coba lagi.";
      setHasil({ ok: false, pesan, data: err?.response?.data?.data, kode: vars.qr });
      toast.error(pesan);
    },
  });

  const buatTiket = useMutation({
    mutationFn: async () => {
      const slots = {};
      arahTiket.forEach((arah) => {
        if (slotTiket[arah]) slots[arah] = Number(slotTiket[arah]);
      });
      const muatan = {
        event_id: Number(eventTiketId),
        addon_id: Number(addonTiketId),
        transport_slots: slots,
      };
      if (identitasTiket.trim()) muatan.identitas = identitasTiket.trim();
      if (namaTiket.trim()) muatan.nama = namaTiket.trim();
      if (emailTiket.trim()) muatan.email = emailTiket.trim();
      return (await api.post("/my/driver/walkin-tickets", muatan)).data;
    },
    onSuccess: (res) => {
      setHasilTiket(res?.data || null);
      setIdentitasTiket("");
      setNamaTiket("");
      setEmailTiket("");
      toast.success(res?.message || "Tiket dadakan dibuat.");
      queryClient.invalidateQueries({ queryKey: ["driver-walkin-tickets"] });
    },
    onError: (err) =>
      toast.error(
        err?.response?.data?.message || "Gagal menerbitkan tiket dadakan.",
      ),
  });

  const kirim = async (nilai, override = false, sessionId = null) => {
    const qr = String(nilai || "").trim();
    if (!qr || mengirim.current) return;
    mengirim.current = true;
    try {
      await scan.mutateAsync({ qr, override, sessionId });
    } catch {
      // onError menampilkan pesan server.
    } finally {
      mengirim.current = false;
    }
  };

  const kirimDariKamera = useEffectEvent((teks) => kirim(teks));
  const kameraAktif = kamera;
  // Pindah tab saat kamera terbuka: hentikan kamera agar elemen video tidak hilang.
  useEffect(() => {
    if (tab !== "pindai" && kamera) setKamera(false);
  }, [tab, kamera]);

  useEffect(() => {
    if (!kameraAktif) return;
    let instance = null;
    let dibatalkan = false;
    let berjalan = false;
    let kodeTerakhir;
    let waktuTerakhir = 0;

    const bersihkan = async () => {
      try {
        await instance?.stop();
      } catch {
        /* kamera mungkin sudah berhenti */
      }
      try {
        await instance?.clear();
      } catch {
        /* elemen mungkin sudah dilepas */
      }
      instance = null;
    };

    async function mulai() {
      try {
        await new Promise((resolve) => requestAnimationFrame(() => resolve()));
        const { Html5Qrcode, Html5QrcodeSupportedFormats } =
          await import("html5-qrcode");
        if (dibatalkan) return;
        if (!document.getElementById("driver-scanner")) {
          throw new Error("Elemen kamera belum siap");
        }

        // Coba beberapa constraint kamera: sebagian browser menolak
        // objek `ideal` atau kamera belakang, jadi sediakan fallback.
        const daftarKamera = [
          { facingMode: "environment" },
          { facingMode: { ideal: "environment" } },
          { facingMode: "user" },
        ];
        let sukses = false;
        let galatTerakhir;
        for (const kameraOpsi of daftarKamera) {
          if (dibatalkan) return;
          const percobaan = new Html5Qrcode("driver-scanner", {
            formatsToSupport: [
              Html5QrcodeSupportedFormats.CODE_128,
              Html5QrcodeSupportedFormats.QR_CODE,
            ],
            experimentalFeatures: { useBarCodeDetectorIfSupported: true },
          });
          try {
            await percobaan.start(
              kameraOpsi,
              {
                fps: 10,
                qrbox: (w, h) => {
                  const size = Math.min(w, h, 280);
                  return { width: size, height: size };
                },
                aspectRatio: 1,
              },
              (teks) => {
                // Kode sama diabaikan 5 dtk saja, supaya tiket yang tadi gagal
                // (jaringan, belum lunas) bisa dipindai ulang tanpa buka kamera lagi.
                const kini = Date.now();
                if (dibatalkan || mengirim.current || (teks === kodeTerakhir && kini - waktuTerakhir < 5000)) return;
                kodeTerakhir = teks;
                waktuTerakhir = kini;
                void kirimDariKamera(teks);
              },
              () => {},
            );
            instance = percobaan;
            sukses = true;
            break;
          } catch (err) {
            galatTerakhir = err;
            try {
              await percobaan.clear();
            } catch {
              /* bersihkan sisa DOM sebelum mencoba kamera lain */
            }
          }
        }
        if (!sukses) throw galatTerakhir || new Error("Kamera gagal dibuka");
        berjalan = true;
        if (dibatalkan) await bersihkan();
      } catch (err) {
        if (dibatalkan) return;
        console.error("Kamera sopir gagal:", err);
        toast.error(
          "Kamera tidak bisa dibuka. Pastikan izin kamera diberikan di pengaturan browser, atau pakai input kode manual.",
        );
        setKamera(false);
      }
    }
    void mulai();
    return () => {
      dibatalkan = true;
      if (berjalan || instance) void bersihkan();
    };
  }, [kameraAktif]);

  const keluar = async () => {
    // Cabut token di server; bila jaringan gagal, sesi di HP tetap ditutup.
    await authApi.logout().catch(() => {});
    logout?.();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-base font-black text-white shadow-lg shadow-emerald-500/25">
              {(user?.nama || "S").charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                Portal Sopir
              </p>
              <p className="truncate text-sm font-bold text-slate-900">
                {user?.nama || "Sopir"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 sm:inline-flex">
              <Radio size={13} className="animate-pulse" /> Live
            </span>
            <button
              type="button"
              onClick={keluar}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <LogOut size={14} /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 wrap-anywhere">
        {/* HERO */}
        <div
          className="relative overflow-hidden rounded-2xl border p-6 sm:p-8 md:p-10"
          style={{
            background: "linear-gradient(135deg,#ffffff,#eef7f0)",
            borderColor: "rgba(37,106,74,.08)",
          }}
        >
          <div
            className="pointer-events-none absolute right-0 top-0 h-56 w-56 rounded-full blur-3xl"
            style={{ background: "rgba(16,185,129,.14)" }}
          />
          <div
            className="pointer-events-none absolute bottom-0 left-0 h-40 w-40 rounded-full blur-3xl"
            style={{ background: "rgba(42,125,75,.10)" }}
          />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 sm:text-sm">
              <CalendarDays size={15} aria-hidden="true" /> {slots.length} jadwal tugas
            </span>

            <h1 className="mt-4 text-3xl font-black leading-tight text-emerald-800 sm:text-4xl md:text-5xl">
              Halo, {String(user?.nama || "Sopir").split(" ")[0]}
            </h1>

            <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
              Pindai QR peserta saat naik kendaraan. Semua penumpang yang sudah
              lunas tampil di manifest, termasuk jadwal jemput dan pulang.
            </p>

            {jadwalBerikut?.slot && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-slate-200">
                  <Bus size={13} className="text-emerald-600" />
                  {arahLabel(jadwalBerikut.slot.arah)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-slate-200">
                  <CalendarDays size={13} className="text-emerald-600" />
                  {jadwalBerikut.slot.tanggal_label || jadwalBerikut.slot.tanggal} ·{" "}
                  {jadwalBerikut.slot.jam} WIB
                </span>
                {jadwalBerikut.sisa && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ring-1 ${
                      jadwalBerikut.sisa.lewat
                        ? "bg-amber-50 text-amber-800 ring-amber-200"
                        : "bg-emerald-600 text-white ring-emerald-700/20"
                    }`}
                  >
                    <Clock size={13} /> {jadwalBerikut.sisa.teks}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {manifestGagal && (
          <div
            role="alert"
            className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800"
          >
            <div className="min-w-0">
              <p className="font-bold">Manifest gagal dimuat.</p>
              <p className="mt-1">
                {manifestError?.response?.data?.message ||
                  "Data penumpang belum bisa diambil. Angka di bawah bukan nol sungguhan."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => muatManifest()}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white transition hover:bg-rose-700"
            >
              <RefreshCw size={13} /> Coba lagi
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-center text-sm text-slate-500">
            Memuat jadwal tugas…
          </div>
        ) : slots.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
            <p className="font-bold">Belum ada jadwal yang ditugaskan.</p>
            <p className="mt-1">
              Hubungi Admin Utama event untuk penugasan titik &amp; gelombang.
            </p>
          </div>
        ) : (
          <>
            {/* STATISTIK */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <TombolStat onClick={() => setTab("ringkasan")}>
                <StatCard
                  variant="compact"
                  title="Jadwal Tugas"
                  value={slots.length}
                  icon={Bus}
                  tone="violet"
                  description="Titik & gelombang"
                />
              </TombolStat>
              <TombolStat
                onClick={() => {
                  setFilter("semua");
                  setTab("manifest");
                }}
              >
                <StatCard
                  variant="compact"
                  title="Total Penumpang"
                  value={total}
                  icon={Users}
                  tone="sky"
                />
              </TombolStat>
              <TombolStat
                onClick={() => {
                  setFilter("sudah");
                  setTab("manifest");
                }}
              >
                <StatCard
                  variant="compact"
                  title="Sudah Naik"
                  value={sudah}
                  icon={UserCheck}
                  tone="emerald"
                  progress={persenNaik}
                  progressLabel={`${sudah}/${total}`}
                />
              </TombolStat>
              <TombolStat
                onClick={() => {
                  setFilter("belum");
                  setTab("manifest");
                }}
              >
                <StatCard
                  variant="compact"
                  title="Belum Naik"
                  value={belum}
                  icon={UserX}
                  tone="amber"
                />
              </TombolStat>
            </div>

            {/* NAVIGASI TAB */}
            <div
              role="tablist"
              aria-label="Bagian portal sopir"
              className="grid grid-cols-3 gap-1.5 sm:flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm"
            >
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition sm:text-sm ${
                    tab === id
                      ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon size={15} className="shrink-0" /> {label}
                </button>
              ))}
            </div>

            {tab === "ringkasan" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">
                        Progres kendaraan
                      </h2>
                      <p className="text-xs text-slate-500">
                        {sudah} dari {total} penumpang sudah tercatat naik.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        queryClient.invalidateQueries({
                          queryKey: ["driver-manifest"],
                        })
                      }
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      <RefreshCw
                        size={13}
                        className={memuatManifest ? "animate-spin" : ""}
                      />
                      Muat ulang
                    </button>
                  </div>

                  <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-700 ease-out"
                      style={{ width: `${persenNaik}%` }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-[11px] font-bold text-slate-500">
                    <span>{persenNaik}% selesai</span>
                    <span>
                      {belum} penumpang menunggu
                      {manifest?.jumlah_jadwal
                        ? ` · ${manifest.jumlah_jadwal} jadwal`
                        : ""}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setTab("pindai")}
                      className="group flex items-center gap-3 rounded-2xl bg-emerald-600 p-4 text-left text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                        <ScanLine size={20} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-black">Pindai QR</span>
                        <span className="block text-[11px] text-emerald-50">
                          Catat peserta naik
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTab("manifest")}
                      className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-300"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <Users size={20} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-black text-slate-900">
                          Manifest
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {total} penumpang lunas
                        </span>
                      </span>
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Jadwal tugas Anda
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {slots.map((slot) => {
                      const sisa = hitungSisa(slot.tanggal, slot.jam);
                      const aktif = jadwalBerikut?.slot?.id === slot.id;

                      return (
                        <li
                          key={slot.id}
                          className={`flex flex-wrap items-start gap-3 rounded-2xl border p-4 transition ${
                            aktif
                              ? "border-emerald-300 bg-emerald-50/60"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              aktif
                                ? "bg-emerald-600 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            <Bus size={18} />
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-slate-900">
                              {arahLabel(slot.arah)}
                              {slot.gelombang ? ` · ${slot.gelombang}` : ""}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                              <CalendarDays size={12} />
                              {slot.tanggal_label || slot.tanggal} · {slot.jam} WIB
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                              <MapPin size={12} />
                              {labelTitikTransport(slot.arah)}:{" "}
                              {namaTitikTransport(slot)}
                            </p>
                          </div>

                          {sisa && (
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                sisa.lewat
                                  ? "bg-slate-100 text-slate-600"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {sisa.teks}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}

            {tab === "pindai" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">
                        Pindai QR peserta
                      </h2>
                      <p className="text-xs text-slate-500">
                        Arahkan kamera ke QR tiket, atau ketik kode TRP-…
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setKamera((k) => !k)}
                      aria-pressed={kamera}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition ${
                        kamera
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <Camera size={14} />{" "}
                      {kamera ? "Tutup kamera" : "Buka kamera"}
                    </button>
                  </div>

                  {kamera && (
                    <div
                      id="driver-scanner"
                      className="mt-4 min-h-56 overflow-hidden rounded-2xl bg-black ring-1 ring-slate-900/10"
                    />
                  )}

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <input
                      ref={kodRef}
                      value={kode}
                      onChange={(e) => setKode(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          kirim(kode);
                        }
                      }}
                      aria-label="Kode tiket transportasi"
                      placeholder="Kode tiket (TRP-…)"
                      autoComplete="off"
                      className="h-12 w-full min-w-0 shrink-0 rounded-xl border border-slate-300 px-3 font-mono sm:w-auto sm:flex-1 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => kirim(kode)}
                      disabled={scan.isPending}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-black text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <ScanLine size={16} />
                      {scan.isPending ? "Mencatat…" : "Catat naik"}
                    </button>
                  </div>

                  {hasil && (
                    <div
                      role="status"
                      className={`mt-4 rounded-2xl border p-4 ${
                        hasil.ok
                          ? "border-emerald-200 bg-emerald-50"
                          : "border-rose-200 bg-rose-50"
                      }`}
                    >
                      <p
                        className={`flex items-center gap-2 text-sm font-black ${
                          hasil.ok ? "text-emerald-800" : "text-rose-800"
                        }`}
                      >
                        {hasil.ok ? (
                          <CheckCircle2 size={18} className="shrink-0" />
                        ) : (
                          <XCircle size={18} className="shrink-0" />
                        )}
                        {hasil.pesan}
                      </p>

                      {hasil.data?.nama_peserta && (
                        <p className="mt-1 text-xs text-slate-700">
                          {hasil.data.nama_peserta}
                          {hasil.data.slot ? ` · ${hasil.data.slot}` : ""}
                          {hasil.data.event ? ` · ${hasil.data.event}` : ""}
                          {!hasil.ok && hasil.data.order_id ? ` · Tagihan ${hasil.data.order_id}` : ""}
                        </p>
                      )}

                      {!hasil.ok && Array.isArray(hasil.data?.sessions) && hasil.data.sessions.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-bold text-rose-800">
                            Pilih sesi untuk {hasil.data?.nama_peserta || "peserta"}:
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {hasil.data.sessions.map((sesi) => (
                              <button
                                key={sesi.id}
                                type="button"
                                onClick={() => kirim(hasil.kode || kode, false, sesi.id)}
                                disabled={scan.isPending}
                                className="min-h-9 rounded-lg bg-white px-2.5 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100 disabled:opacity-60"
                              >
                                {sesi.nama}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {!hasil.ok && hasil.data?.bisa_override && (
                        <button
                          type="button"
                          onClick={() => kirim(hasil.kode || kode, true)}
                          className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-amber-600 px-3 text-xs font-bold text-white transition hover:bg-amber-700"
                        >
                          Tetap catat (override jadwal)
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="text-sm font-extrabold uppercase tracking-[0.14em] text-slate-500">
                    Pindai terakhir
                  </h2>

                  {riwayat.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">
                      Belum ada peserta yang dipindai pada sesi ini.
                    </p>
                  ) : (
                    <ul className="mt-3 divide-y divide-slate-100">
                      {riwayat.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 py-2.5"
                        >
                          <span className="min-w-0 truncate text-sm font-semibold text-slate-800">
                            {item.nama}
                          </span>
                          <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 size={13} /> {item.jam}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {tab === "manifest" && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Manifest penumpang
                    </h2>
                    <p className="text-xs text-slate-500">
                      {sudah} / {total} peserta sudah naik
                      {belum ? ` · ${belum} belum naik` : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      queryClient.invalidateQueries({
                        queryKey: ["driver-manifest"],
                      })
                    }
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    <RefreshCw
                      size={13}
                      className={memuatManifest ? "animate-spin" : ""}
                    />
                    Muat ulang
                  </button>
                </div>

                <div className="space-y-2 border-b border-slate-100 p-5">
                  <div className="relative">
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input aria-label="Cari nama, NIAM, atau nomor tagihan"
                      value={cari}
                      onChange={(e) => setCari(e.target.value)}
                      placeholder="Cari nama, NIAM, atau nomor tagihan"
                      className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm focus-visible:outline-2 focus-visible:outline-emerald-600"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "semua", label: `Semua (${total})` },
                      { id: "belum", label: `Belum naik (${belum})` },
                      { id: "sudah", label: `Sudah naik (${sudah})` },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFilter(item.id)}
                        className={`min-h-9 rounded-lg px-3 text-[11px] font-bold transition ${
                          filter === item.id
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <ul className="divide-y divide-slate-100">
                  {daftarPenumpang.length === 0 ? (
                    <li className="p-5 text-sm text-slate-500">
                      {cari || filter !== "semua"
                        ? "Tidak ada penumpang yang cocok dengan filter."
                        : "Belum ada penumpang lunas di jadwal ini."}
                    </li>
                  ) : (
                    daftarPenumpang.map((orang) => (
                      <li key={orang.tiket_id} className="space-y-2 p-5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {orang.nama}
                            </p>
                            <p className="text-xs text-slate-500">
                              {orang.niam ? `NIAM ${orang.niam} · ` : ""}
                              {orang.order_id || "-"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {orang.arah
                                ? `${labelTitikTransport(orang.arah)}: ${orang.titik_nama || namaTitikTransport(orang)}`
                                : `${labelTitikTransport(slots[0]?.arah)}: ${namaTitikTransport(slots[0])}`}{" "}
                              · {orang.jam} WIB
                              {orang.gelombang ? ` · ${orang.gelombang}` : ""}
                            </p>
                            {orang.kode && (
                              <p className="font-mono text-xs text-slate-600">
                                {orang.kode}
                              </p>
                            )}
                          </div>

                          {orang.sudah_naik ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 size={12} /> Sudah naik
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => kirim(orang.kode)}
                              disabled={scan.isPending}
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
                            >
                              <ScanLine size={13} /> Check-in manual
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {(orang.sesi || []).map((sesi) => (
                            <span
                              key={sesi.arah}
                              className={`rounded-full px-2 py-1 text-[11px] font-bold ${
                                sesi.status === "sudah"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {sesi.arah === "pulang" ? "Pulang" : "Jemput"}:{" "}
                              {sesi.status === "sudah"
                                ? new Date(sesi.naik_at).toLocaleTimeString(
                                    "id-ID",
                                    { hour: "2-digit", minute: "2-digit" },
                                  )
                                : "belum"}
                            </span>
                          ))}

                          {orang.telepon && (
                            <>
                              <a
                                href={`tel:${orang.telepon}`}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] font-bold text-slate-700"
                              >
                                <Phone size={12} /> Telepon
                              </a>
                              <a
                                href={`https://wa.me/${String(orang.telepon)
                                  .replace(/\D/g, "")
                                  .replace(/^0/, "62")}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 px-2 text-[11px] font-bold text-emerald-700"
                              >
                                <MessageCircle size={12} /> WA
                              </a>
                            </>
                          )}
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}

            {tab === "angkut" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Angkut Barang Panitia
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Permintaan pengangkutan barang yang diajukan panitia untuk
                      jadwal yang Anda layani. Perbarui statusnya dari daftar
                      ini agar panitia tahu perkembangan angkutan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      queryClient.invalidateQueries({
                        queryKey: ["driver-logistics"],
                      })
                    }
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    <RefreshCw
                      size={13}
                      className={memuatAngkut ? "animate-spin" : ""}
                    />{" "}
                    Muat ulang
                  </button>
                </div>

                {angkutRows.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    Belum ada permintaan angkut barang.
                  </p>
                ) : (
                  <div className="mt-3 space-y-4">
                    {(() => {
                      // Urutkan jadwal: hari paling awal di atas, lalu jam
                      // berurutan; dikelompokkan per hari.
                      const terurut = [...angkutRows].sort((a, b) => {
                        const t = String(a.tanggal || "").localeCompare(
                          String(b.tanggal || "")
                        );
                        if (t !== 0) return t;
                        return String(a.jam || "99:99").localeCompare(
                          String(b.jam || "99:99")
                        );
                      });
                      const grup = [];
                      terurut.forEach((r) => {
                        const k = r.tanggal || "-";
                        let g = grup.find((x) => x.k === k);
                        if (!g) {
                          g = { k, rows: [] };
                          grup.push(g);
                        }
                        g.rows.push(r);
                      });
                      return grup.map((g) => (
                        <div key={g.k}>
                          <p className="text-xs font-black uppercase tracking-wide text-emerald-700">
                            {namaHari(g.k)}
                          </p>
                          <ul className="mt-1 divide-y divide-slate-100">
                            {g.rows.map((r) => (
                              <li key={r.id} className="py-3">
                                <p className="text-sm font-bold text-slate-900">
                                  {r.jam ? `${r.jam} WIB · ` : ""}
                                  {r.event || "-"}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-600">
                                  <MapPin size={12} className="mr-1 inline" />
                                  {/^https?:\/\//i.test(r.lokasi_jemput || "") ? (
                                    <a
                                      href={r.lokasi_jemput}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="font-semibold text-emerald-700 underline"
                                    >
                                      Buka lokasi (Google Maps)
                                    </a>
                                  ) : (
                                    r.lokasi_jemput
                                  )}
                                  {r.lokasi_tujuan ? ` → ${r.lokasi_tujuan}` : ""}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-600">
                                  {r.kebutuhan}
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500">
                                  {r.jumlah_barang} barang
                                  {r.divisi ? ` · ${r.divisi}` : ""}
                                  {r.no_hp_pj ? ` · HP PJ: ${r.no_hp_pj}` : ""}
                                  {r.pemohon ? ` · Diajukan: ${r.pemohon}` : ""}
                                </p>

                                <div className="mt-2 flex items-center gap-2">
                                  <label
                                    htmlFor={`status-angkut-${r.id}`}
                                    className="text-[11px] font-semibold text-slate-500"
                                  >
                                    Status
                                  </label>
                                  <select
                                    id={`status-angkut-${r.id}`}
                                    value={r.status || "diajukan"}
                                    onChange={(e) =>
                                      ubahStatusAngkut.mutate({
                                        id: r.id,
                                        status: e.target.value,
                                      })
                                    }
                                    disabled={ubahStatusAngkut.isPending}
                                    className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-700"
                                  >
                                    {Object.entries(STATUS_ANGKUT).map(
                                      ([v, l]) => (
                                        <option key={v} value={v}>
                                          {l}
                                        </option>
                                      )
                                    )}
                                  </select>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ));
                    })()}
                  </div>
                )}
              </div>
            )}

            {tab === "tiket" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Ticket size={18} />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">
                        Tiket dadakan
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Untuk peserta yang datang langsung dan ingin membeli tiket.
                        Terbitkan tiket ke akun MPJ Fest peserta, minta dia
                        membayar, lalu pindai tiketnya setelah lunas.
                      </p>
                    </div>
                  </div>

                  {eventsTiket.length === 0 ? (
                    <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      Belum ada event non-lomba yang ditugaskan ke akun Anda.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <label className="block text-xs font-semibold text-slate-600">
                        Event
                        <select
                          value={eventTiketId}
                          onChange={(e) => setEventTiketId(e.target.value)}
                          className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                        >
                          <option value="">Pilih event</option>
                          {eventsTiket.map((ev) => (
                            <option key={ev.id} value={ev.id}>
                              {ev.nama}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block text-xs font-semibold text-slate-600">
                        Layanan transport
                        <select
                          value={addonTiketId}
                          onChange={(e) => setAddonTiketId(e.target.value)}
                          className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                        >
                          <option value="">Pilih layanan</option>
                          {addonsTiket.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.nama} · Rp{Number(a.harga || 0).toLocaleString("id-ID")}
                            </option>
                          ))}
                        </select>
                      </label>

                      {addonTiketTerpilih &&
                        arahTiket.map((arah) => (
                          <label
                            key={arah}
                            className="block text-xs font-semibold text-slate-600"
                          >
                            Jadwal {arah === "pulang" ? "Pulang" : "Jemput"}
                            <select
                              value={slotTiket[arah] || ""}
                              onChange={(e) =>
                                setSlotTiket((s) => ({
                                  ...s,
                                  [arah]: e.target.value,
                                }))
                              }
                              className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                            >
                              <option value="">Pilih jadwal</option>
                              {(slotTersedia[arah] || []).map((s) => (
                                <option key={s.id} value={s.id} disabled={s.penuh}>
                                  {s.tanggal} · {s.jam} WIB ·{" "}
                                  {s.titik_nama || s.titik_jemput || "-"}
                                  {s.tujuan ? ` → ${s.tujuan}` : ""}
                                  {s.penuh ? " (penuh)" : ` (sisa ${s.sisa ?? "-"})`}
                                </option>
                              ))}
                            </select>
                          </label>
                        ))}

                      <label className="block text-xs font-semibold text-slate-600">
                        Email atau NIAM akun MPJ Fest peserta
                        <input
                          value={identitasTiket}
                          onChange={(e) => setIdentitasTiket(e.target.value)}
                          placeholder="email@contoh.com atau NIAM"
                          autoComplete="off"
                          className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus-visible:outline-2 focus-visible:outline-emerald-600"
                        />
                      </label>

                      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                          Belum punya akun MPJ Fest? (rombongan liar / ROMLI)
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Isi nama di bawah, akun dadakan dibuat otomatis beserta email dan sandi.
                        </p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          <input aria-label="Nama peserta"
                            value={namaTiket}
                            onChange={(e) => setNamaTiket(e.target.value)}
                            placeholder="Nama peserta"
                            autoComplete="off"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                          />
                          <input aria-label="Email (opsional, kosong = otomatis)"
                            value={emailTiket}
                            onChange={(e) => setEmailTiket(e.target.value)}
                            placeholder="Email (opsional, kosong = otomatis)"
                            autoComplete="off"
                            type="email"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => buatTiket.mutate()}
                        disabled={buatTiket.isPending || !kesiapanTiket.siap}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-black text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <Ticket size={16} />
                        {buatTiket.isPending
                          ? "Menerbitkan…"
                          : "Terbitkan Tiket"}
                      </button>

                      {!kesiapanTiket.siap && (
                        <p className="text-[11px] font-semibold text-amber-700">
                          Tombol aktif setelah: {kesiapanTiket.kurang.join(", ")}.
                        </p>
                      )}

                      {hasilTiket && (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                          <p className="font-black">
                            {hasilTiket.peserta_nama} · {hasilTiket.event}
                          </p>
                          <p className="mt-1 text-xs">
                            Kode transport:{" "}
                            <span className="font-mono">
                              {(hasilTiket.kode_transport || []).join(", ") ||
                                hasilTiket.kode ||
                                "-"}
                            </span>{" "}
                            · Invoice:{" "}
                            <span className="font-mono">
                              {hasilTiket.order_id}
                            </span>
                          </p>
                          {hasilTiket.addon && (
                            <p className="mt-0.5 text-xs">
                              Layanan: {hasilTiket.addon} · Rp
                              {Number(hasilTiket.total || 0).toLocaleString("id-ID")}
                            </p>
                          )}
                          <p className="mt-1 text-xs">
                            {hasilTiket.lunas
                              ? "Tiket transport sudah lunas, siap dipindai di manifest."
                              : "Minta peserta login ke akun MPJ Fest → menu Pembayaran untuk membayar tagihan ini, lalu pindai tiketnya setelah lunas."}
                          </p>
                          {hasilTiket.akun_dadakan && (
                            <div className="mt-2 rounded-xl border border-emerald-300 bg-white p-3 text-xs">
                              <p className="font-black text-emerald-800">
                                Akun dadakan dibuat
                              </p>
                              <p className="mt-1">
                                Email:{" "}
                                <span className="font-mono">
                                  {hasilTiket.akun_dadakan.email}
                                </span>
                              </p>
                              <p>
                                Sandi:{" "}
                                <span className="font-mono font-bold">
                                  {hasilTiket.akun_dadakan.sandi}
                                </span>
                              </p>
                              <p className="mt-1 text-[11px] text-slate-500">
                                Berikan email + sandi ini ke peserta untuk login ke akun MPJ Fest dan membayar tiket.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Daftar tiket dadakan
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        queryClient.invalidateQueries({
                          queryKey: ["driver-walkin-tickets"],
                        })
                      }
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      <RefreshCw
                        size={13}
                        className={memuatWalkin ? "animate-spin" : ""}
                      />{" "}
                      Muat ulang
                    </button>
                  </div>

                  {walkinTiket.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">
                      Belum ada tiket dadakan yang diterbitkan.
                    </p>
                  ) : (
                    <ul className="mt-3 divide-y divide-slate-100">
                      {walkinTiket.map((t) => {
                        const status = STATUS_TIKET[t.status_pembayaran] || {
                          label: t.status_pembayaran || "-",
                          cls: "bg-slate-100 text-slate-600",
                        };

                        return (
                          <li key={t.registration_id} className="py-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-900">
                                  {t.peserta_nama}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {t.event || "-"}
                                  {t.peserta_niam
                                    ? ` · NIAM ${t.peserta_niam}`
                                    : ""}
                                </p>
                                <p className="mt-0.5 font-mono text-[11px] text-slate-600">
                                  {t.kode} · {t.order_id}
                                </p>
                              </div>

                              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                                <span
                                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${status.cls}`}
                                >
                                  {status.label}
                                </span>
                                {t.sudah_discan ? (
                                  <span className="text-[11px] font-bold text-emerald-700">
                                    Sudah dipindai
                                  </span>
                                ) : (
                                  t.lunas && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setTab("pindai");
                                        kirim(t.kode);
                                      }}
                                      disabled={scan.isPending}
                                      className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-[11px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                                    >
                                      <ScanLine size={12} /> Scan tiket
                                    </button>
                                  )
                                )}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="fixed bottom-4 left-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-slate-700 shadow ring-1 ring-slate-200 transition hover:bg-slate-50"
      >
        <ArrowLeft size={14} /> Kembali
      </button>
    </div>
  );
}

/**
 * Kartu statistik bisa diklik untuk pindah tab / filter manifest.
 * StatCard sendiri tidak menerima onClick, jadi dibungkus tombol aksesibel.
 */
function TombolStat({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
    >
      {children}
    </button>
  );
}
