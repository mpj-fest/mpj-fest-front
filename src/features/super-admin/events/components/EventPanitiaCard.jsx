import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  UserPlus,
  Users,
  Trash2,
  Loader2,
  Search,
  ShieldCheck,
  Shield,
  ScanLine,
} from "lucide-react";

import api from "@/lib/axios";

/**
 * Susunan panitia satu event.
 *
 * Tiga cara menambah panitia:
 *  1. Email akun yang sudah ada — langsung ditugaskan (kewenangan utama).
 *  2. Email belum terdaftar — akun baru dibuat sekaligus (nama + sandi).
 *  3. NIAM — data anggota diambil dari MPJApps, hanya untuk ID Card & panitia
 *     lapangan. TIDAK memberi akses Admin Event; Admin Utama bisa memberi
 *     akses Scan secara terpisah di daftar ini.
 */
const MODE = { email: "email", niam: "niam" };

const KELAS_INPUT =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm";

export default function EventPanitiaCard({ eventId }) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState(MODE.email);
  const [email, setEmail] = useState("");
  const [nama, setNama] = useState("");
  const [sandi, setSandi] = useState("");
  const [niam, setNiam] = useState("");
  const [anggotaNiam, setAnggotaNiam] = useState(null);
  const [kandidat, setKandidat] = useState([]);
  const [divisi, setDivisi] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["event-panitia", eventId],
    queryFn: async () => {
      const { data } = await api.get(`/panel/events/${eventId}/admins`);
      return data?.data ?? { panitia: [], kandidat: [] };
    },
    enabled: Boolean(eventId),
  });

  const segarkan = () =>
    queryClient.invalidateQueries({ queryKey: ["event-panitia", eventId] });

  const tambah = useMutation({
    mutationFn: async (muatan) => {
      const { data } = await api.post(
        `/panel/events/${eventId}/admins`,
        muatan,
      );
      return data;
    },
    onSuccess: (res) => {
      toast.success(res?.message || "Panitia ditambahkan.");
      setEmail("");
      setNama("");
      setSandi("");
      setNiam("");
      setAnggotaNiam(null);
      setKandidat([]);
      setDivisi("");
      segarkan();
    },
    onError: (err) => {
      const errors = err?.response?.data?.errors;
      const detail = errors ? Object.values(errors).flat().join(" ") : "";
      toast.error(
        detail || err?.response?.data?.message || "Gagal menambah panitia.",
      );
    },
  });

  const lepas = useMutation({
    mutationFn: async (userId) => {
      const { data } = await api.delete(
        `/panel/events/${eventId}/admins/${userId}`,
      );
      return data;
    },
    onSuccess: (res) => {
      toast.success(res?.message || "Panitia dilepas.");
      segarkan();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Gagal melepas panitia.");
    },
  });

  const aksesScan = useMutation({
    mutationFn: async ({ userId, akses }) => {
      const { data } = await api.patch(
        `/panel/events/${eventId}/admins/${userId}/akses-scan`,
        { akses_scan: akses },
      );
      return data;
    },
    onSuccess: (res) => {
      toast.success(res?.message || "Akses scan diperbarui.");
      segarkan();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Gagal mengubah akses scan.");
    },
  });

  const cariAkun = useMutation({
    mutationFn: async (kata) => {
      const { data } = await api.get(
        `/panel/events/${eventId}/panitia-kandidat`,
        { params: { q: kata } },
      );
      return data?.data ?? [];
    },
    onSuccess: (daftar) => {
      setKandidat(daftar);
      if (daftar.length === 0) {
        toast.error("Tidak ada akun yang cocok. Periksa ejaan nama atau NIAM.");
      }
    },
    onError: (err) => {
      setKandidat([]);
      toast.error(err?.response?.data?.message || "Gagal mencari akun.");
    },
  });

  const cekNiam = useMutation({
    mutationFn: async (nomor) => {
      const { data } = await api.get(`/check-niam/${nomor}`);
      return data?.data ?? null;
    },
    onSuccess: (hasil) => {
      if (!hasil) {
        setAnggotaNiam(null);
        toast.error("NIAM tidak ditemukan.");
        return;
      }
      setAnggotaNiam(hasil);
      setNama(hasil.nama ?? "");
      setKandidat([]);
      toast.success(
        `Ditemukan: ${hasil.nama || "anggota"}: ${hasil.pesantren || "-"}`,
      );
    },
    onError: (err, nomor) => {
      setAnggotaNiam(null);
      // NIAM belum terdaftar di MPJApps: akun lokal tetap bisa dipilih.
      cariAkun.mutate(nomor);
      toast.info(err?.response?.data?.message || "NIAM tidak ditemukan. Mencari akun dengan nama serupa…");
    },
  });

  const kirim = (e) => {
    e.preventDefault();

    if (mode === MODE.niam) {
      const kata = niam.trim();

      if (!kata) {
        toast.error("Isi NIAM atau nama panitia.");
        return;
      }

      if (/^\d+$/.test(kata) && kata.length < 5) {
        toast.error("NIAM minimal 5 digit angka.");
        return;
      }

      // Nama (bukan angka) → cari akun lokal; angka → cek NIAM dulu.
      if (!/^\d{5,}$/.test(kata)) {
        cariAkun.mutate(kata);
        return;
      }

      if (!anggotaNiam) {
        cekNiam.mutate(kata);
        return;
      }
      // Jalur NIAM memakai akun MPJ Fest yang sudah dibuat Admin Pesantren.
      // Tidak perlu email/sandi baru.
      tambah.mutate({
        niam: niam.trim(),
        divisi: divisi.trim() || null,
      });
      return;
    }

    if (!email.trim()) {
      toast.error("Isi email panitia.");
      return;
    }

    tambah.mutate({
      email: email.trim(),
      nama: nama.trim() || null,
      password: sandi || null,
      password_confirmation: sandi || null,
    });
  };

  const panitia = data?.panitia ?? [];

  return (
    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-6">
      <div className="flex items-start gap-3">
        <span className="rounded-2xl bg-white p-2 text-emerald-700 ring-1 ring-emerald-100">
          <Users size={18} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Panitia Event</h2>
          <p className="mt-1 text-sm text-slate-600">
            Panitia utama mengelola event. Panitia lapangan (dari NIAM) hanya
            dipakai untuk ID Card, beri akses Scan bila perlu memindai tiket.
          </p>
        </div>
      </div>

      {isLoading ? (
        <p className="mt-4 text-sm text-slate-500">Memuat daftar panitia…</p>
      ) : panitia.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm text-slate-500">
          Belum ada panitia yang ditugaskan ke event ini.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {panitia.map((orang) => (
            <li
              key={orang.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3"
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-800">
                  {orang.nama}
                  {orang.kewenangan === "terbatas" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                      <Shield size={11} /> Kewenangan terbatas
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <ShieldCheck size={11} /> Panitia utama
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {orang.email}
                  {orang.niam ? ` · NIAM ${orang.niam}` : ""}
                </p>
                {orang.divisi ? (
                  <p className="text-[11px] font-medium text-emerald-700">
                    {orang.divisi}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    aksesScan.mutate({
                      userId: orang.id,
                      akses: !orang.akses_scan,
                    })
                  }
                  disabled={aksesScan.isPending}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                    orang.akses_scan
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <ScanLine size={13} />
                  {orang.akses_scan ? "Scan aktif" : "Beri akses Scan"}
                </button>

              <button
                onClick={() => lepas.mutate(orang.id)}
                disabled={lepas.isPending}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={13} />
                Lepas
              </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 rounded-2xl bg-white p-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode(MODE.email)}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              mode === MODE.email
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Email / akun baru
          </button>
          <button
            type="button"
            onClick={() => setMode(MODE.niam)}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              mode === MODE.niam
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Ambil dari NIAM
          </button>
        </div>

        <form onSubmit={kirim} className="mt-3 space-y-2">
          {mode === MODE.email ? (
            <>
              <input aria-label="Email panitia (akun terdaftar)"
                type="email"
                required
                placeholder="Email panitia (akun terdaftar)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={KELAS_INPUT}
              />
              <p className="text-xs text-slate-500">
                Email yang sudah punya akun langsung ditugaskan. Bila belum, isi
                nama & sandi untuk membuat akun baru, panitia utama dengan
                kewenangan penuh.
              </p>
              <input aria-label="Nama panitia (hanya bila akun baru)"
                type="text"
                placeholder="Nama panitia (hanya bila akun baru)"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className={KELAS_INPUT}
              />
              <input aria-label="Sandi awal (hanya bila akun baru, min. 6)"
                type="password"
                minLength={6}
                placeholder="Sandi awal (hanya bila akun baru, min. 6)"
                value={sandi}
                onChange={(e) => setSandi(e.target.value)}
                className={KELAS_INPUT}
              />
            </>
          ) : (
            <>
              <div className="flex gap-2">
                <input aria-label="NIAM anggota atau nama akun"
                  type="text"
                  placeholder="NIAM anggota atau nama akun"
                  value={niam}
                  onChange={(e) => {
                    setNiam(e.target.value);
                    setAnggotaNiam(null);
                    setKandidat([]);
                  }}
                  className={KELAS_INPUT}
                />
                <button
                  type="button"
                  onClick={() => {
                    const kata = niam.trim();
                    if (!kata) return;
                    if (/^\d{5,}$/.test(kata)) cekNiam.mutate(kata);
                    else cariAkun.mutate(kata);
                  }}
                  disabled={cekNiam.isPending || cariAkun.isPending || !niam.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-200 px-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                >
                  {cekNiam.isPending ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Search size={14} />
                  )}
                  Cek
                </button>
              </div>

              <p className="text-[11px] leading-snug text-slate-500">
                Satu orang bisa punya dua akun, <b>Admin Pesantren (NIP)</b> dan{" "}
                <b>Anggota (NIAM)</b>. Tambahkan akun yang benar-benar dipakai
                login, supaya menu panitia (Angkut Barang, Scan Tiket) muncul di
                akun itu.
              </p>

              {kandidat.length > 0 && !anggotaNiam && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <p className="text-xs font-semibold text-amber-900">
                    Pilih akun yang dimaksud, ditambahkan sebagai panitia
                    lapangan (tanpa akses Admin Event):
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {kandidat.map((orang) => (
                      <li key={orang.id}>
                        <button
                          type="button"
                          disabled={tambah.isPending}
                          onClick={() =>
                            tambah.mutate({
                              user_id: orang.id,
                              sebagai_panitia: true,
                              divisi: divisi.trim() || null,
                            })
                          }
                          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 text-left text-xs ring-1 ring-amber-200 transition hover:bg-amber-100 disabled:opacity-50"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-slate-900">
                              {orang.nama}
                              <span className="ml-1.5 rounded-full bg-slate-100 px-1.5 py-0.5 align-middle text-[10px] font-semibold text-slate-600">
                                {orang.status_anggota === "admin_pesantren"
                                  ? "Admin Pesantren"
                                  : orang.niam
                                    ? "Anggota"
                                    : "Akun"}
                              </span>
                            </span>
                            <span className="block truncate text-slate-600">
                              {orang.nip ? `NIP ${orang.nip} · ` : orang.niam ? `NIAM ${orang.niam} · ` : ""}
                              {orang.email || "-"}
                              {orang.pesantren ? ` · ${orang.pesantren}` : ""}
                            </span>
                          </span>
                          <span className="shrink-0 font-bold text-emerald-700">
                            Tambah
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {anggotaNiam && (
                <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                  <p className="font-semibold">{anggotaNiam.nama}</p>
                  <p>{anggotaNiam.pesantren || "-"}</p>
                  <p className="mt-1 text-emerald-700">
                    Memakai akun MPJ Fest yang sudah dibuat Admin Pesantren,
                    tidak perlu email/sandi baru. Panitia tinggal mendaftar
                    Halaqah lewat akun itu untuk mendapat tarif panitia.
                  </p>
                </div>
              )}

              <label className="block text-[11px] font-semibold text-slate-600">
                Tugas panitia: divisi sesuai SK
                <input
                  type="text"
                  placeholder="mis. Divisi Acara / Divisi Konsumsi / Humas"
                  value={divisi}
                  onChange={(e) => setDivisi(e.target.value)}
                  className={`mt-1 ${KELAS_INPUT}`}
                />
              </label>
            </>
          )}

          <button
            type="submit"
            disabled={tambah.isPending || cekNiam.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {tambah.isPending ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <UserPlus size={15} />
            )}
            {mode === MODE.niam && !anggotaNiam
              ? "Cek NIAM dulu"
              : "Tambah Panitia"}
          </button>
        </form>
      </div>
    </div>
  );
}
