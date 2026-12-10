import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bus,
  Camera,
  CheckCircle2,
  LogOut,
  RefreshCw,
  ScanLine,
  Search,
  Users,
  Phone,
  MessageCircle,
  XCircle,
} from "lucide-react";

import api from "@/lib/axios";
import { labelTitikTransport, namaTitikTransport } from "@/lib/transport";
import { useAuthStore } from "@/app/store/authStore";

const arahLabel = (arah) => (arah === "pulang" ? "Pulang (Hari akhir)" : "Jemput (Hari pertama)");

/**
 * Portal Sopir — versi ramah HP.
 *
 * Sopir hanya melihat jadwal yang ditugaskan, memilih titik + gelombang,
 * memindai QR peserta, dan melihat manifest. Tidak ada akses ke menu admin.
 */
export default function DriverPortalPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [pilihanSlot, setSlotId] = useState("");
  const [kode, setKode] = useState("");
  const [hasil, setHasil] = useState(null);
  const [cari, setCari] = useState("");
  const [filter, setFilter] = useState("semua");
  const [kamera, setKamera] = useState(false);
  const mengirim = useRef(false);
  const kodRef = useRef(null);

  const { data: slotsData, isLoading } = useQuery({
    queryKey: ["driver-slots"],
    queryFn: async () => (await api.get("/my/driver/slots")).data,
  });

  const slots = slotsData?.data?.slots || [];
  const slotTerpilih = slots.find((s) => String(s.id) === pilihanSlot) ?? (slots.length === 1 ? slots[0] : null);
  const slotId = slotTerpilih ? String(slotTerpilih.id) : "";

  const { data: manifestData, isFetching: memuatManifest } = useQuery({
    queryKey: ["driver-manifest", slotId],
    queryFn: async () => (await api.get(`/my/driver/manifest/${slotId}`)).data,
    enabled: Boolean(slotId),
  });

  const manifest = manifestData?.data;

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

  const scan = useMutation({
    mutationFn: async ({ qr, slot, override = false }) => {
      const { data } = await api.post("/tickets/scan", {
        qr_code: qr,
        slot_id: Number(slot),
        override,
      });
      return data;
    },
    onSuccess: (res, vars) => {
      setHasil({ ok: true, pesan: res?.message, data: res?.data, kode: vars.qr, slot: vars.slot });
      toast.success(res?.message || "Check-in berhasil.");
      setKode("");
      queryClient.invalidateQueries({ queryKey: ["driver-manifest"] });
    },
    onError: (err, vars) => {
      const pesan =
        err?.response?.data?.message || "QR tidak dikenali. Coba lagi.";
      setHasil({ ok: false, pesan, data: err?.response?.data?.data, kode: vars.qr, slot: vars.slot });
      toast.error(pesan);
    },
  });

  const kirim = async (nilai, override = false) => {
    const qr = String(nilai || "").trim();
    if (!qr || !slotId || mengirim.current) return;
    mengirim.current = true;
    try {
      await scan.mutateAsync({ qr, slot: slotId, override });
    } catch {
      // onError menampilkan pesan server.
    } finally {
      mengirim.current = false;
    }
  };

  const kirimDariKamera = useEffectEvent((teks) => kirim(teks));
  const kameraAktif = kamera && Boolean(slotId);
  useEffect(() => {
    if (!kameraAktif) return;
    let instance;
    let dibatalkan = false;
    let berjalan = false;
    let kodeTerakhir;
    const berhenti = () => instance.stop().catch(() => {});
    async function mulai() {
      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
        if (dibatalkan) return;
        instance = new Html5Qrcode("driver-scanner", {
          formatsToSupport: [Html5QrcodeSupportedFormats.CODE_128, Html5QrcodeSupportedFormats.QR_CODE],
        });
        await instance.start({ facingMode: { ideal: "environment" } }, { fps: 10 }, (teks) => {
          if (dibatalkan || mengirim.current || teks === kodeTerakhir) return;
          kodeTerakhir = teks;
          void kirimDariKamera(teks);
        }, () => {});
        berjalan = true;
        if (dibatalkan) await berhenti();
      } catch {
        if (dibatalkan) return;
        toast.error("Kamera tidak bisa dibuka. Pakai input kode manual.");
        setKamera(false);
      }
    }
    void mulai();
    return () => {
      dibatalkan = true;
      if (berjalan) void berhenti();
    };
  }, [kameraAktif]);

  const keluar = () => {
    logout?.();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-emerald-700 px-4 py-3 text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wide text-emerald-100">
              Portal Sopir
            </p>
            <p className="truncate font-semibold">{user?.nama || "Sopir"}</p>
          </div>

          <button
            type="button"
            onClick={keluar}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-white/15 px-3 text-xs font-semibold hover:bg-white/25"
          >
            <LogOut size={14} /> Keluar
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 p-4 pb-10 wrap-anywhere">
        {isLoading ? (
          <p className="text-sm text-slate-500">Memuat jadwal tugas…</p>
        ) : slots.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
            Belum ada jadwal yang ditugaskan. Hubungi Admin Utama event untuk
            penugasan titik &amp; gelombang.
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <label className="text-xs font-semibold text-slate-600">
                Pilih jadwal tugas
                <select
                  value={slotId}
                  onChange={(e) => {
                    setSlotId(e.target.value);
                    setKamera(false);
                    setKode("");
                    setCari("");
                    setFilter("semua");
                    setHasil(null);
                  }}
                  className="mt-1 h-12 w-full rounded-xl border border-slate-200 px-3 text-sm"
                >
                  <option value="" disabled>Pilih jadwal</option>
                  {slots.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.arah === "pulang" ? "Pulang" : "Jemput"} ·{" "}
                      {slot.tanggal_label || slot.tanggal} · {slot.jam} WIB ·{" "}
                      {labelTitikTransport(slot.arah)}: {namaTitikTransport(slot)}
                      {slot.gelombang ? ` · ${slot.gelombang}` : ""}
                    </option>
                  ))}
                </select>
              </label>

              {slotTerpilih && (
                <p className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 font-semibold text-emerald-700">
                    <Bus size={11} /> {arahLabel(slotTerpilih.arah)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 font-semibold">
                    <Users size={11} /> {slotTerpilih.terisi}/{slotTerpilih.kuota ?? "∞"} kursi terisi
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-1 font-semibold">
                    {labelTitikTransport(slotTerpilih.arah)}: {namaTitikTransport(slotTerpilih)}
                  </span>

                  {slotTerpilih.titik_alamat && (
                    <span className="rounded-full bg-slate-100 px-2 py-1 font-semibold">
                      {slotTerpilih.titik_alamat}
                    </span>
                  )}

                  {slotTerpilih.titik_maps && (
                    <a
                      href={slotTerpilih.titik_maps}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-sky-100 px-2 py-1 font-semibold text-sky-700"
                    >
                      Buka Maps
                    </a>
                  )}
                </p>
              )}
            </div>

            {slotId && (
              <>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800">
                      Pindai QR peserta
                    </p>

                    <button
                      type="button"
                      onClick={() => setKamera((k) => !k)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Camera size={14} /> {kamera ? "Tutup kamera" : "Kamera"}
                    </button>
                  </div>

                  {kamera && (
                    <div
                      id="driver-scanner"
                      className="mt-3 overflow-hidden rounded-xl bg-black"
                    />
                  )}

                  <div className="mt-3 flex gap-2">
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
                      className="h-12 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 font-mono text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => kirim(kode)}
                      disabled={scan.isPending}
                      className="inline-flex h-12 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <ScanLine size={16} /> Catat naik
                    </button>
                  </div>

                  {hasil?.slot === slotId && (
                    <div
                      className={`mt-3 rounded-xl border p-3 text-sm ${
                        hasil.ok
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-rose-200 bg-rose-50 text-rose-800"
                      }`}
                    >
                      <p className="flex items-center gap-1.5 font-semibold">
                        {hasil.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                        {hasil.pesan}
                      </p>
                      {hasil.data?.nama_peserta && (
                        <p className="mt-1 text-xs">
                          {hasil.data.nama_peserta}
                          {hasil.data.slot ? ` · ${hasil.data.slot}` : ""}
                        </p>
                      )}

                      {!hasil.ok && hasil.data?.bisa_override && (
                        <button
                          type="button"
                          onClick={() => kirim(hasil.kode || kode, true)}
                          className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-700"
                        >
                          Tetap catat (override jadwal)
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 p-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Manifest penumpang
                      </p>
                      <p className="text-xs text-slate-500">
                        {manifest?.sudah_naik ?? 0} / {manifest?.jumlah ?? 0} peserta sudah naik
                        {manifest?.belum_naik ? ` · ${manifest.belum_naik} belum naik` : ""}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        queryClient.invalidateQueries({
                          queryKey: ["driver-manifest", slotId],
                        })
                      }
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <RefreshCw size={13} className={memuatManifest ? "animate-spin" : ""} />
                      Muat ulang
                    </button>
                  </div>

                  <div className="space-y-2 border-b border-slate-100 p-4">
                    <div className="relative">
                      <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        value={cari}
                        onChange={(e) => setCari(e.target.value)}
                        placeholder="Cari nama, NIAM, atau nomor tagihan"
                        className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm"
                      />
                    </div>

                    <div className="flex gap-1.5">
                      {[
                        { id: "semua", label: `Semua (${manifest?.jumlah ?? 0})` },
                        { id: "belum", label: `Belum naik (${manifest?.belum_naik ?? 0})` },
                        { id: "sudah", label: `Sudah naik (${manifest?.sudah_naik ?? 0})` },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setFilter(tab.id)}
                          className={`h-9 rounded-lg px-3 text-[11px] font-semibold ${
                            filter === tab.id
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ul className="divide-y divide-slate-100">
                    {daftarPenumpang.length === 0 ? (
                      <li className="p-4 text-sm text-slate-500">
                        {cari || filter !== "semua"
                          ? "Tidak ada penumpang yang cocok dengan filter."
                          : "Belum ada penumpang lunas di jadwal ini."}
                      </li>
                    ) : (
                      daftarPenumpang.map((orang) => (
                        <li key={orang.tiket_id} className="space-y-2 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {orang.nama}
                              </p>
                              <p className="text-xs text-slate-500">
                                {orang.niam ? `NIAM ${orang.niam} · ` : ""}
                                {orang.order_id || "-"}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {labelTitikTransport(slotTerpilih.arah)}: {namaTitikTransport(orang)} · {orang.jam} WIB
                                {orang.gelombang ? ` · ${orang.gelombang}` : ""}
                              </p>
                              {orang.kode && <p className="font-mono text-xs text-slate-600">{orang.kode}</p>}
                            </div>

                            {orang.sudah_naik ? (
                              <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                                Sudah Naik
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => kirim(orang.kode)}
                                disabled={scan.isPending}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                              >
                                <ScanLine size={13} /> Check-in manual
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {(orang.sesi || []).map((sesi) => (
                              <span
                                key={sesi.arah}
                                className={`rounded-full px-2 py-1 text-[11px] font-semibold ${
                                  sesi.status === "sudah"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {sesi.arah === "pulang" ? "Pulang" : "Jemput"}:{" "}
                                {sesi.status === "sudah"
                                  ? new Date(sesi.naik_at).toLocaleTimeString("id-ID", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : "belum"}
                              </span>
                            ))}

                            {orang.telepon && (
                              <>
                                <a
                                  href={`tel:${orang.telepon}`}
                                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] font-semibold text-slate-700"
                                >
                                  <Phone size={12} /> Telepon
                                </a>
                                <a
                                  href={`https://wa.me/${String(orang.telepon).replace(/\D/g, "").replace(/^0/, "62")}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 px-2 text-[11px] font-semibold text-emerald-700"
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
              </>
            )}
          </>
        )}
      </main>

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="fixed bottom-4 left-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-semibold text-slate-700 shadow ring-1 ring-slate-200"
      >
        <ArrowLeft size={14} /> Kembali
      </button>
    </div>
  );
}
