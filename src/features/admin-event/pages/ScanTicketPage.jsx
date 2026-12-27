import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { Camera, ShieldCheck, CalendarClock, BedDouble, Keyboard, Loader2, RefreshCw } from "lucide-react";
import { useScanTicket } from "../hooks/useScanTicket";
import api from "@/lib/axios";
import { scanSelection, labelSesi } from "../scanSelection";
import { pindaiTerbalik } from "../qrTerbalik";
import PageHeader from "@/components/shared/PageHeader";
import ScanManualNiam from "../components/ScanManualNiam";
import { bunyiScan, kodeBaru, pesanGalatScan, pesanKamera, ringkasKode, siapkanAudio } from "../scanBantu";

export default function ScanTicketPage() {
  const { mutateAsync } = useScanTicket();

  // Sesi absensi acara non-lomba (opsional; lomba tidak memakai sesi).
  const [eventId, setEventId] = useState("");
  const [sessionId, setSessionId] = useState("");
  const events = useQuery({
    queryKey: ["my-scan-events"],
    queryFn: async () => (await api.get("/my/scan-events")).data.data,
    refetchInterval: 30_000,
  });
  // Wi-Fi venue sering putus: tetap pakai daftar terakhir bila refetch gagal.
  const acaraList = events.data ?? [];
  const { event, session, sessions, available, canScan } = scanSelection(acaraList, eventId, sessionId);
  const niamRef = useRef(null);
  const scanRef = useRef(null);
  useLayoutEffect(() => {
    scanRef.current = { acaraList, eventId, sessionId };
  }, [acaraList, eventId, sessionId]);

  const qrRef = useRef(null);
  const isMountedRef = useRef(false);
  const isProcessingRef = useRef(false);
  const peringatanRef = useRef(0);
  const cadanganRef = useRef(null);
  // Kode terakhir yang diproses: QR yang masih di depan lensa tidak dikirim ulang.
  const terakhirRef = useRef(null);
  const mulaiRef = useRef(null);

  const [cameraReady, setCameraReady] = useState(false);
  // Hasil pindaian terakhir, termasuk kamar Halaqah bila ada.
  const [hasil, setHasil] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [memeriksa, setMemeriksa] = useState(false);

  const tampilkanBerhasil = (result) => {
    toast.success(result.message);
    setHasil({ ok: true, pesan: result.message, ...(result.data || {}) });
    bunyiScan(true);
    navigator.vibrate?.([100, 50, 100]);
  };

  // `kode` diisi hanya untuk pindaian kamera: QR yang tidak dikenal server
  // ditampilkan isinya agar petugas tahu yang dipindai bukan tiket aktif.
  const tampilkanGagal = (err, kode = null) => {
    const pesan = pesanGalatScan(err);
    toast.error(pesan);
    const tidakDikenal = err?.response?.status === 404 && kode ? ringkasKode(kode) : "";
    setHasil({ ok: false, pesan, kodeTerbaca: tidakDikenal, ...(err?.response?.data?.data || {}) });
    bunyiScan(false);
    navigator.vibrate?.(400);
  };

  // Check-in manual (nama/NIAM) memakai event & sesi yang sama dengan kamera.
  const catatHadir = async ({ ticketId, niam, cari }) => {
    if (!canScan) {
      toast.error(event ? "Pilih sesi dulu sebelum mencatat hadir." : "Pilih event dulu.");
      return false;
    }
    setMemeriksa(true);
    try {
      tampilkanBerhasil(await mutateAsync({ ticketId, niam, cari, eventId: event.id, sessionId: session?.id }));
      return true;
    } catch (err) {
      tampilkanGagal(err);
      return false;
    } finally {
      setMemeriksa(false);
    }
  };

  useEffect(() => {
    document.addEventListener("pointerdown", siapkanAudio, { once: true });
    return () => document.removeEventListener("pointerdown", siapkanAudio);
  }, []);

  // =========================
  // START SCANNER
  // =========================
  useEffect(() => {
    if (isMountedRef.current) return;

    isMountedRef.current = true;

    let qr;

    const startScanner = async () => {
      try {
        setCameraReady(false);
        setCameraError(null);
        clearInterval(cadanganRef.current);
        // Percobaan ulang: lepaskan instance lama sebelum membuat yang baru.
        try {
          if (qrRef.current?.isScanning) await qrRef.current.stop();
          await qrRef.current?.clear();
        } catch {
          /* diabaikan: instance lama mungkin belum pernah berjalan */
        }

        // Detektor bawaan perangkat (Chrome Android) jauh lebih tangguh untuk
        // QR berkontras rendah/terbalik akibat mode gelap browser peserta.
        // CODE_128 wajib: kartu ID cetak dan tiket transport memakai barcode.
        qr = new Html5Qrcode("reader", {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
          ],
          experimentalFeatures: { useBarCodeDetectorIfSupported: true },
          verbose: false,
        });
        qrRef.current = qr;

        const tangani = async (decodedText) => {
            if (isProcessingRef.current) return;
            if (!kodeBaru(terakhirRef.current, decodedText)) return;
            const current = scanRef.current;
            const target = scanSelection(current.acaraList, current.eventId, current.sessionId);
            if (!target.canScan) {
              if (Date.now() - peringatanRef.current > 4000) {
                peringatanRef.current = Date.now();
                toast.error(target.event ? "Pilih sesi dulu sebelum memindai." : "Pilih event dulu sebelum memindai.");
              }
              return;
            }

            isProcessingRef.current = true;
            setMemeriksa(true);

            try {
              const result = await mutateAsync({
                qrCode: decodedText,
                eventId: target.event.id,
                sessionId: target.session?.id,
              });

              terakhirRef.current = { teks: decodedText, waktu: Date.now() };
              tampilkanBerhasil(result);

              try {
                qr.pause(true);
              } catch {
                /* diabaikan: kamera mungkin sudah berhenti */
              }

              setTimeout(() => {
                isProcessingRef.current = false;
                try {
                  qr.resume();
                } catch {
                  /* diabaikan: kamera mungkin sudah mati */
                }
              }, 2500);
            } catch (err) {
              // Koneksi putus: kode yang sama boleh langsung dicoba lagi.
              terakhirRef.current = err?.response ? { teks: decodedText, waktu: Date.now() } : null;
              tampilkanGagal(err, decodedText);

              setTimeout(() => {
                isProcessingRef.current = false;
              }, 800);
            } finally {
              setMemeriksa(false);
            }
        };

        await qr.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: (w, h) => {
              const size = Math.min(w, h, 280);
              return { width: size, height: size };
            },
            aspectRatio: 1,
            disableFlip: false,
          },
          tangani,
          () => {},
        );

        setCameraReady(true);

        // Cadangan untuk QR terbalik/berkontras rendah (layar peserta bermode
        // gelap paksa): decoder utama hanya membaca QR gelap di atas terang.
        const cadangan = new Html5Qrcode("reader-cadangan", {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });
        let sibuk = false;
        let balik = true;
        cadanganRef.current = setInterval(async () => {
          if (sibuk || isProcessingRef.current) return;
          const video = document.querySelector("#reader video");
          if (!video || video.paused || video.readyState < 2) return;
          sibuk = true;
          try {
            // Bergantian: QR terbalik, lalu QR normal yang pudar.
            const teks = await pindaiTerbalik(video, cadangan, balik);
            balik = !balik;
            if (teks) await tangani(teks);
          } finally {
            sibuk = false;
          }
        }, 700);
      } catch (err) {
        console.error(err);
        setCameraError(pesanKamera(err));
      }
    };

    mulaiRef.current = startScanner;
    startScanner();

    return () => {
      clearInterval(cadanganRef.current);
      const cleanup = async () => {
        try {
          if (qrRef.current && qrRef.current.isScanning) {
            await qrRef.current.stop();
          }
          await qrRef.current?.clear();
        } catch {
          /* diabaikan: pembersihan kamera saat unmount */
        }

        qrRef.current = null;
        isMountedRef.current = false;
      };

      cleanup();
    };
  }, [mutateAsync]);

  // =========================
  // MAIN UI
  // =========================
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Scan Tiket Peserta"
        description="Validasi kehadiran peserta dengan QR Code."
      />

      {/* PILIH ACARA & SESI */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
            <CalendarClock size={18} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-900">
              Event dan sesi absensi
            </p>
            <p className="text-xs text-slate-500">
              Pilih event yang sedang dipindai. Sesi hanya untuk acara yang memakai absensi per sesi.
            </p>
          </div>
        </div>

        {events.isPending && <p className="mt-3 text-sm text-slate-500">Memuat event…</p>}
        {events.isError && !events.data && (
          <button type="button" onClick={() => events.refetch()} className="mt-3 text-sm text-red-700 underline">
            Gagal memuat event. Coba lagi
          </button>
        )}
        {events.isSuccess && acaraList.length === 0 && (
          <p role="status" className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Akun ini belum diberi akses scan untuk event mana pun. Minta Admin Utama
            menekan <strong>Beri akses Scan</strong> pada Kartu Panitia event, akses ini
            terpisah dari penugasan panitia.
          </p>
        )}

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="scan-event" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Event
            </label>

            <select
              id="scan-event"
              value={event?.id ?? ""}
              disabled={acaraList.length === 0}
              onChange={(e) => {
                setEventId(e.target.value);
                setSessionId("");
              }}
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 focus:border-sky-400 focus:outline-none"
            >
              <option value="">Pilih event</option>

              {acaraList.map((acara) => (
                <option key={acara.id} value={acara.id}>
                  {acara.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="scan-session" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Sesi
            </label>

            <select
              id="scan-session"
              value={session?.id ?? ""}
              onChange={(e) => setSessionId(e.target.value)}
              disabled={available.length === 0}
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 focus:border-sky-400 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
            >
              <option value="">
                {!event ? "Pilih event terlebih dahulu"
                  : sessions.length === 0 ? "Tanpa sesi"
                    : available.length === 0 ? "Tidak ada sesi yang bisa dipilih" : "Pilih sesi"}
              </option>

              {available.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama}{labelSesi(s)}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {event && sessions.length > 0 && available.length === 0 && (
          <p role="status" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
            Semua sesi event ini sudah berakhir menurut jadwal, jadi belum bisa memindai.
            Minta Admin Utama memeriksa jam mulai dan selesai di menu Sesi Acara.
          </p>
        )}

        {canScan && session && (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
            Kehadiran dicatat untuk sesi terpilih. Peserta yang sama boleh discan
            lagi di sesi lain, tetapi tidak bisa dua kali di sesi yang sama.
          </p>
        )}
      </div>

      {memeriksa && (
        <p role="status" className="flex items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-900">
          <Loader2 aria-hidden="true" size={16} className="animate-spin" />
          Memeriksa tiket…
        </p>
      )}

      {/* HASIL PINDAI TERAKHIR */}
      {hasil && !memeriksa && (
        <section
          aria-live="polite"
          aria-label="Hasil pindai terakhir"
          className={`rounded-2xl border p-4 sm:p-5 ${hasil.ok ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"}`}
        >
          <p className={`text-sm font-semibold ${hasil.ok ? "text-emerald-800" : "text-red-800"}`}>{hasil.pesan}</p>
          {hasil.kodeTerbaca && (
            <div className="mt-2 space-y-1 text-sm text-slate-700">
              <p>
                Isi QR yang terbaca: <span className="font-mono font-semibold text-slate-900 wrap-anywhere">{hasil.kodeTerbaca}</span>
              </p>
              <p>
                Ini bukan QR tiket aktif di sistem. Minta peserta membuka tiket terbaru di menu Tiket (bukan kartu anggota atau tangkapan layar lama), atau cari nama/NIAM-nya di bawah.
              </p>
            </div>
          )}
          {hasil.nama_peserta && (
            <p className="mt-1 text-lg font-bold text-slate-900 wrap-anywhere">{hasil.nama_peserta}</p>
          )}
          {(hasil.event || hasil.sesi) && (
            <p className="text-sm text-slate-600">{[hasil.event, hasil.sesi].filter(Boolean).join(" · ")}</p>
          )}
          {hasil.room?.name ? (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-base font-bold text-slate-900 ring-1 ring-slate-200">
              <BedDouble aria-hidden="true" size={18} className="shrink-0 text-emerald-700" />
              Kamar: {[hasil.room.name, hasil.room.location].filter(Boolean).join(" · ")}
            </p>
          ) : hasil.room_queue ? (
            <p className="mt-3 rounded-xl bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900">
              Kamar belum tersedia (antre). Arahkan peserta ke meja pelayanan.
            </p>
          ) : null}
        </section>
      )}

      {/* SCANNER */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-5">
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <Camera size={18} />
              </div>

              <div>
                <p className="text-sm font-semibold">Kamera Aktif</p>
                <p className="text-xs text-slate-500">Arahkan ke QR Code</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <ShieldCheck size={18} />
              </div>

              <div>
                <p className="text-sm font-semibold">Auto Verify</p>
                <p className="text-xs text-slate-500">Validasi real-time</p>
              </div>
            </div>

            <a
              href="#scan-manual"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("scan-manual")?.scrollIntoView({ behavior: "smooth", block: "center" });
                niamRef.current?.focus({ preventScroll: true });
              }}
              className="ml-auto inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              <Keyboard aria-hidden="true" size={16} />
              Cari nama/NIAM
            </a>
          </div>
        </div>

        <div className="p-6">
          <div className="relative rounded-[15px] overflow-hidden bg-black shadow-2xl">
            {/* CAMERA */}
            <div id="reader" className="w-full min-h-[320px] h-[60vh]" />
            <div id="reader-cadangan" hidden aria-hidden="true" />

            {/* LOADING OVERLAY */}
            {!cameraReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-50 z-20">
                <div className="text-center space-y-2">
                  <Camera className="mx-auto text-slate-500" />

                  {cameraError ? (
                    <>
                      <p className="font-semibold text-red-700">
                        Kamera tidak bisa diakses
                      </p>
                      <p className="mx-auto max-w-xs px-4 text-sm text-slate-600">
                        {cameraError}
                      </p>
                      <button
                        type="button"
                        onClick={() => mulaiRef.current?.()}
                        className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-700"
                      >
                        <RefreshCw aria-hidden="true" size={16} />
                        Coba lagi
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-slate-600">
                        Menunggu akses kamera...
                      </p>
                      <p className="text-sm text-slate-500">
                        Pastikan izin kamera diberikan
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* FRAME */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="h-64 w-64 rounded-2xl border-2 border-emerald-400/70" />
            </div>
          </div>
        </div>
      </div>

      <ScanManualNiam
        event={event}
        session={session}
        canScan={canScan}
        catatHadir={catatHadir}
        inputRef={niamRef}
      />
    </div>
  );
}
