import { useState } from "react";
import { Keyboard, Loader2, Search } from "lucide-react";
import api from "@/lib/axios";
import { kataCari, pesanGalatScan } from "../scanBantu";

/** Sama dengan batas server; hasil sebanyak ini berarti mungkin masih ada yang lain. */
const BATAS_HASIL = 20;

/** Alasan tiket belum bisa dicatat hadir, atau null bila siap. */
function alasanTolak(tiket, adaSesi) {
  if (!tiket.lunas) return "Belum lunas";
  if (adaSesi ? tiket.sudah_hadir_sesi : tiket.sudah_hadir) {
    return adaSesi ? "Sudah hadir di sesi ini" : "Sudah hadir";
  }
  return null;
}

/**
 * Check-in manual memakai nama atau NIAM saat QR tidak terbaca atau HP peserta
 * mati. Peserta umum tidak punya NIAM, jadi nama juga bisa dicari. Petugas
 * memastikan nama dan lembaga yang tampil benar, lalu mencatat hadir.
 */
export default function ScanManualNiam({ event, session, canScan, catatHadir, inputRef }) {
  const [niam, setNiam] = useState("");
  // `kata` = parameter pencarian yang dipakai ({ niam } atau { cari }),
  // dikirim ulang saat mencatat hadir agar server mencocokkan tiketnya.
  const [cari, setCari] = useState({ status: "idle", data: [], pesan: "", kata: null });
  const [prosesId, setProsesId] = useState(null);

  async function submit(e) {
    e.preventDefault();
    const kata = kataCari(niam);
    if (!event) {
      setCari({ status: "error", data: [], pesan: "Pilih event dulu sebelum mencari peserta.", kata: null });
      return;
    }
    if (!kata) {
      setCari({ status: "error", data: [], pesan: "Ketik nama atau NIAM peserta minimal 3 karakter.", kata: null });
      return;
    }
    setCari({ status: "loading", data: [], pesan: "", kata });
    try {
      const { data } = await api.get("/tickets/cari-niam", {
        params: { event_id: event.id, ...kata, ...(session ? { session_id: session.id } : {}) },
      });
      setCari({ status: "ok", data: data.data ?? [], pesan: "", kata });
    } catch (err) {
      setCari({ status: "error", data: [], pesan: pesanGalatScan(err), kata });
    }
  }

  async function catat(tiket) {
    setProsesId(tiket.ticket_id);
    const berhasil = await catatHadir({ ticketId: tiket.ticket_id, ...cari.kata });
    setProsesId(null);
    if (berhasil) {
      // Siap untuk peserta berikutnya; hasil tampil di kartu "Hasil pindai".
      setNiam("");
      setCari({ status: "idle", data: [], pesan: "", kata: null });
      inputRef?.current?.focus();
    }
  }

  const adaSesi = Boolean(session);
  const teksDicari = cari.kata?.niam ? `NIAM ${cari.kata.niam}` : `"${cari.kata?.cari ?? ""}"`;

  return (
    <section id="scan-manual" aria-labelledby="judul-scan-manual" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <Keyboard aria-hidden="true" size={18} />
        </div>
        <div className="min-w-0">
          <h2 id="judul-scan-manual" className="text-sm font-semibold text-slate-900">Check-in manual dengan nama atau NIAM</h2>
          <p className="text-xs text-slate-500">
            Untuk QR yang tidak terbaca atau HP peserta mati. Cocokkan nama dan lembaga sebelum mencatat hadir.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="scan-niam" className="sr-only">Nama atau NIAM peserta</label>
        <input
          id="scan-niam"
          ref={inputRef}
          value={niam}
          onChange={(e) => setNiam(e.target.value)}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Ketik nama atau NIAM peserta"
          className="min-h-11 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base text-slate-900 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
        />
        <button
          type="submit"
          disabled={cari.status === "loading"}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-700 active:bg-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {cari.status === "loading"
            ? <Loader2 aria-hidden="true" size={16} className="animate-spin" />
            : <Search aria-hidden="true" size={16} />}
          Cari peserta
        </button>
      </form>

      <div aria-live="polite">
        {cari.status === "error" && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{cari.pesan}</p>
        )}
        {cari.status === "ok" && cari.data.length === 0 && (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Tidak ada tiket untuk {teksDicari} di {event?.nama ?? "event ini"}. Periksa ejaan nama atau angka NIAM, atau pastikan event yang dipilih benar.
          </p>
        )}
        {cari.status === "ok" && cari.data.length > 0 && (
          <ul className="mt-3 space-y-2">
            {cari.data.map((tiket) => {
              const alasan = alasanTolak(tiket, adaSesi);
              const sibuk = prosesId === tiket.ticket_id;
              return (
                <li key={tiket.ticket_id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold text-slate-900 wrap-anywhere">{tiket.nama_peserta}</p>
                    <p className="text-xs text-slate-600 wrap-anywhere">
                      {[tiket.niam && `NIAM ${tiket.niam}`, tiket.lembaga].filter(Boolean).join(" · ")}
                    </p>
                    {alasan && <p className="mt-1 text-xs font-semibold text-amber-800">{alasan}</p>}
                    {!alasan && tiket.halaqah_belum_isi && (
                      <p className="mt-1 text-xs text-amber-800">
                        Belum mengisi Form Pemetaan Halaqah. Boleh masuk, ingatkan untuk mengisi.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => catat(tiket)}
                    disabled={!canScan || Boolean(alasan) || prosesId !== null}
                    className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 active:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                  >
                    {sibuk && <Loader2 aria-hidden="true" size={16} className="animate-spin" />}
                    Catat hadir
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {cari.status === "ok" && cari.data.length >= BATAS_HASIL && (
          <p className="mt-2 text-xs text-slate-600">
            Menampilkan {BATAS_HASIL} hasil pertama. Ketik nama lebih lengkap bila peserta belum terlihat.
          </p>
        )}
        {cari.status === "ok" && cari.data.length > 0 && !canScan && (
          <p className="mt-2 text-xs text-amber-800">Pilih sesi di atas dulu sebelum mencatat hadir.</p>
        )}
      </div>
    </section>
  );
}
