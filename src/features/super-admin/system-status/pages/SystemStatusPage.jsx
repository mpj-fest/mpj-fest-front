import { useState } from "react";
import {
  Server,
  Cpu,
  MemoryStick,
  Clock,
  HardDrive,
  Boxes,
  Database,
  PlugZap,
  ListChecks,
  SlidersHorizontal,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { useSystemStatus } from "../hooks/useSystemStatus";
import LoadingState from "@/components/shared/LoadingState";

/** Ukuran teks kecil yang dipakai berulang di kartu. */
const label = "text-[11px] uppercase tracking-wide text-slate-400";
const nilai = "text-sm font-semibold text-slate-800";

const AMBANG_DEFAULT = { peringatan: 75, bahaya: 90 };

/** Warna bar mengikuti ambang dari API (bukan angka yang ditanam di FE). */
const warnaBar = (persen, ambang) => {
  if (persen === null || persen === undefined) return "bg-slate-300";

  if (persen >= (ambang?.bahaya ?? AMBANG_DEFAULT.bahaya)) return "bg-red-500";
  if (persen >= (ambang?.peringatan ?? AMBANG_DEFAULT.peringatan)) return "bg-[#e4b93a]";

  return "bg-[#2a7d4b]";
};

const warnaAngka = (persen, ambang) => {
  if (persen === null || persen === undefined) return "text-slate-800";

  if (persen >= (ambang?.bahaya ?? AMBANG_DEFAULT.bahaya)) return "text-red-600";
  if (persen >= (ambang?.peringatan ?? AMBANG_DEFAULT.peringatan)) return "text-[#c88f1e]";

  return "text-slate-800";
};

function Kartu({ judul, ikon, aksi, children }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <span className="text-[#2a7d4b]">{ikon}</span>
          {judul}
        </h2>

        {aksi}
      </div>

      {children}
    </section>
  );
}

function Baris({ kunci, nilai: isi, judul }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <span className="text-xs text-slate-500">{kunci}</span>

      <span
        className={`text-right text-xs font-semibold text-slate-800 ${judul ? "max-w-[60%] break-all" : ""}`}
        title={typeof isi === "string" ? isi : undefined}
      >
        {isi ?? "—"}
      </span>
    </div>
  );
}

function Meter({ judul, persen, keterangan, ambang }) {
  const lebar = persen === null || persen === undefined ? 0 : Math.min(100, Math.max(0, persen));

  return (
    <div>
      <div className="flex items-end justify-between gap-2">
        <span className={label}>{judul}</span>
        <span className={`text-sm font-bold ${warnaAngka(persen, ambang)}`}>
          {persen === null || persen === undefined ? "—" : `${persen}%`}
        </span>
      </div>

      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${warnaBar(persen, ambang)}`}
          style={{ width: `${lebar}%` }}
        />
      </div>

      {keterangan ? <p className="mt-1 text-[11px] text-slate-400">{keterangan}</p> : null}
    </div>
  );
}

function Pil({ status }) {
  if (status === "ok") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef7f0] px-3 py-1 text-[11px] font-semibold text-[#2a7d4b] ring-1 ring-[#2a7d4b]/20">
        <CheckCircle2 size={13} />
        Normal
      </span>
    );
  }

  if (status === "peringatan") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf8ea] px-3 py-1 text-[11px] font-semibold text-[#c88f1e] ring-1 ring-[#e4b93a]/40">
        <AlertTriangle size={13} />
        Perlu diperhatikan
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[11px] font-semibold text-red-600 ring-1 ring-red-200">
      <XCircle size={13} />
      Bermasalah
    </span>
  );
}

export default function SystemStatusPage() {
  const [auto, setAuto] = useState(true);

  const { data, isLoading, isError, error, refetch, isFetching } = useSystemStatus({
    refetchInterval: auto ? 30000 : false,
  });

  if (isLoading) {
    return <LoadingState label="Memuat status server…" />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-red-500 ring-1 ring-red-100">
          <XCircle size={26} />
        </div>

        <h1 className="mt-4 text-lg font-bold text-slate-900">Gagal memuat status server</h1>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {error?.response?.data?.message || "Server tidak merespons. Coba muat ulang."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95"
        >
          <RefreshCw size={15} />
          Coba lagi
        </button>
      </div>
    );
  }

  const host = data?.data?.host || {};
  const memori = host.memori || {};
  const swap = host.swap || {};
  const simpan = data?.data?.penyimpanan || {};
  const storageApp = simpan.storage_app || {};
  const storageApl = simpan.aplikasi || {};
  const apl = data?.data?.aplikasi || {};
  const db = data?.data?.database || {};
  const layanan = data?.data?.layanan || {};
  const mpj = data?.data?.integrasi?.mpjapps || {};
  const antrean = data?.data?.antrean || {};
  const ambang = data?.ambang;

  const masalah = [];

  if (mpj.terjangkau === false) {
    masalah.push(
      `MPJApps tidak dapat dihubungi (${mpj.pesan || "tanpa keterangan"}). Klaim akun NIP, pendaftaran anggota, dan pencarian pondok akan gagal sampai layanan itu pulih.`
    );
  }

  if (db.terhubung === false) {
    masalah.push("Koneksi database gagal — aplikasi tidak dapat melayani permintaan.");
  }

  if (apl.storage_bisa_ditulis === false) {
    masalah.push("Folder storage tidak bisa ditulis — unggahan bukti bayar dan karya akan gagal.");
  }

  if ((memori.persen_terpakai ?? 0) >= (ambang?.bahaya ?? AMBANG_DEFAULT.bahaya)) {
    masalah.push(`Pemakaian memori ${memori.persen_terpakai}% — mendekati penuh.`);
  }

  const diperbarui = data?.data?.waktu_lokal || "—";

  return (
    <div className="space-y-6">
      {/* ── Judul ── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Server size={22} className="text-[#2a7d4b]" />
            Status Server
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Pantau kesehatan VPS produksi dan layanan pendukungnya. Diperbarui otomatis
            tiap 30 detik.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={auto}
              onChange={(e) => setAuto(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#2a7d4b]"
            />
            Perbarui otomatis
          </label>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
            Muat ulang
          </button>
        </div>
      </div>

      <p className="-mt-3 text-xs text-slate-400">
        Terakhir diperbarui: <strong className="text-slate-500">{diperbarui}</strong>
        {isFetching ? " · menyegarkan…" : ""}
      </p>

      {/* ── Peringatan ── */}
      {masalah.length > 0 && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-red-700">
            <AlertTriangle size={16} />
            {masalah.length} hal perlu ditindaklanjuti
          </p>

          <ul className="mt-2 space-y-1.5">
            {masalah.map((m, i) => (
              <li key={i} className="flex gap-2 text-xs leading-relaxed text-red-700">
                <span>•</span>
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {/* ── CPU ── */}
        <Kartu judul="Beban CPU" ikon={<Cpu size={16} />}>
          <Meter
            judul="Beban 1 menit"
            persen={host.load_persen}
            keterangan={`${host.cpu_core ?? "?"} core · load 1/5/15 = ${host.load_1 ?? "—"} / ${host.load_5 ?? "—"} / ${host.load_15 ?? "—"}`}
            ambang={ambang}
          />

          <div className="mt-3 border-t border-slate-100 pt-2">
            <Baris kunci="Prosesor" nilai={host.cpu_model} judul />
          </div>
        </Kartu>

        {/* ── Memori ── */}
        <Kartu judul="Memori" ikon={<MemoryStick size={16} />}>
          <Meter
            judul="RAM terpakai"
            persen={memori.persen_terpakai}
            keterangan={`${memori.terpakai_manusia ?? "—"} terpakai dari ${memori.total_manusia ?? "—"} · tersedia ${memori.tersedia_manusia ?? "—"}`}
            ambang={ambang}
          />

          <div className="mt-4">
            {swap.total_bytes ? (
              <Meter
                judul="Swap terpakai"
                persen={swap.persen_terpakai}
                keterangan={`${swap.terpakai_manusia ?? "—"} dari ${swap.total_manusia ?? "—"}`}
                ambang={ambang}
              />
            ) : (
              <div>
                <span className={label}>Swap</span>

                <p className="mt-1 text-sm font-semibold text-[#c88f1e]">Tidak ada swap aktif</p>

                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                  VPS berjalan tanpa file/partisi swap — proses yang kehabisan RAM akan
                  langsung dibunuh (OOM), tidak dipindah ke disk.
                </p>
              </div>
            )}
          </div>
        </Kartu>

        {/* ── Uptime ── */}
        <Kartu judul="Uptime" ikon={<Clock size={16} />}>
          <p className="text-2xl font-bold text-slate-900">{host.uptime_manusia ?? "—"}</p>

          <p className={label + " mt-1"}>Sejak VPS terakhir hidup</p>

          <div className="mt-3 border-t border-slate-100 pt-2">
            <Baris kunci="Waktu server" nilai={data?.data?.waktu_lokal} />
            <Baris kunci="Zona waktu" nilai={data?.data?.zona_waktu} />
          </div>
        </Kartu>

        {/* ── Penyimpanan ── */}
        <Kartu judul="Penyimpanan" ikon={<HardDrive size={16} />}>
          <Meter
            judul="Storage unggahan"
            persen={storageApp.persen_terpakai}
            keterangan={`${storageApp.bebas_manusia ?? "—"} bebas dari ${storageApp.total_manusia ?? "—"} · ${storageApp.keterangan ?? ""}`}
            ambang={ambang}
          />

          <div className="mt-4">
            <Meter
              judul="Ruang aplikasi"
              persen={storageApl.persen_terpakai}
              keterangan={`${storageApl.bebas_manusia ?? "—"} bebas dari ${storageApl.total_manusia ?? "—"}`}
              ambang={ambang}
            />
          </div>
        </Kartu>

        {/* ── Aplikasi ── */}
        <Kartu judul="Aplikasi" ikon={<Boxes size={16} />}>
          <Baris kunci="PHP" nilai={apl.php} />
          <Baris kunci="Laravel" nilai={apl.laravel} />
          <Baris kunci="Environment" nilai={apl.environment} />
          <Baris kunci="Mode debug" nilai={apl.debug ? "AKTIF" : "mati"} />
          <Baris kunci="Zona waktu" nilai={apl.timezone} />
          <Baris kunci="Storage bisa ditulis" nilai={apl.storage_bisa_ditulis ? "ya" : "TIDAK"} />
        </Kartu>

        {/* ── Database ── */}
        <Kartu
          judul="Database"
          ikon={<Database size={16} />}
          aksi={<Pil status={db.terhubung ? "ok" : "bahaya"} />}
        >
          <Baris kunci="Driver" nilai={db.driver} />
          <Baris kunci="Versi" nilai={db.versi} />
          <Baris kunci="Nama" nilai={db.nama} judul />
          <Baris kunci="Ukuran" nilai={db.ukuran_manusia} />
          <Baris kunci="Jumlah migrasi" nilai={db.jumlah_migrasi} />
          <Baris kunci="Migrasi terakhir" nilai={db.migrasi_terakhir} judul />
          <Baris
            kunci="Proteksi 1 admin/pesantren"
            nilai={
              db.guard_admin_unik === true
                ? "aktif (indeks unik)"
                : db.guard_admin_unik === false
                  ? "TIDAK AKTIF"
                  : "—"
            }
          />

          {db.guard_admin_pelanggaran > 0 && (
            <p className="mt-2 rounded-2xl border border-[#e4b93a]/50 bg-[#fdf8ea] p-3 text-[11px] leading-relaxed text-slate-600">
              Ada <strong>{db.guard_admin_pelanggaran} pesantren</strong> dengan lebih dari
              satu Admin Pesantren. Indeks unik dilewati sampai data ini dirapikan — cabut
              admin berlebih di menu Admin Pesantren, lalu jalankan ulang migrasi.
            </p>
          )}
        </Kartu>

        {/* ── Integrasi MPJApps ── */}
        <Kartu
          judul="Integrasi MPJApps"
          ikon={<PlugZap size={16} />}
          aksi={<Pil status={mpj.terjangkau ? "ok" : "bahaya"} />}
        >
          <Baris kunci="Alamat" nilai={mpj.url} judul />
          <Baris kunci="Kunci API disiapkan" nilai={mpj.kunci_disiapkan ? "ya" : "belum"} />
          <Baris kunci="HTTP" nilai={mpj.http_status} />
          <Baris kunci="Latensi" nilai={mpj.latensi_ms !== null && mpj.latensi_ms !== undefined ? `${mpj.latensi_ms} ms` : null} />
          <Baris kunci="Keterangan" nilai={mpj.pesan} judul />

          <p className="mt-3 rounded-2xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
            Layanan ini dipakai untuk klaim akun NIP, pendaftaran anggota, dan pencarian
            pondok. Bila merah, fitur-fitur itu ikut gagal.
          </p>
        </Kartu>

        {/* ── Antrean panitia ── */}
        <Kartu judul="Antrean Panitia" ikon={<ListChecks size={16} />}>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-50 p-4 text-center">
              <p className="text-2xl font-bold text-slate-900">
                {antrean.pembayaran_menunggu ?? "—"}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Pembayaran menunggu verifikasi</p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 text-center">
              <p className="text-2xl font-bold text-slate-900">
                {antrean.karya_menunggu_verifikasi ?? "—"}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Karya menunggu verifikasi</p>
            </div>
          </div>
        </Kartu>

        {/* ── Layanan ── */}
        <Kartu judul="Layanan Internal" ikon={<SlidersHorizontal size={16} />}>
          <Baris kunci="Cache" nilai={layanan.cache} />
          <Baris kunci="Queue" nilai={layanan.queue} />
          <Baris kunci="Session" nilai={layanan.session} />
          <Baris kunci="Filesystem" nilai={layanan.filesystem} />
          <Baris kunci="Log" nilai={layanan.log} />
        </Kartu>
      </div>

      {/* ── Catatan cakupan ── */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-800">Apa yang belum tercakup</h2>

        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-500">
          <li className="flex gap-2">
            <span>•</span>
            <span>
              <strong>Status kontainer Docker</strong> (jalan/berhenti, restart) belum
              terpantau — butuh socket Docker di-mount ke kontainer API, dan itu keputusan
              keamanan tersendiri.
            </span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>
              <strong>Kapasitas disk VPS</strong> ditampilkan dari sudut pandang kontainer.
              Angka CPU/RAM/uptime berasal dari <code>/proc</code> host, jadi itu memang VPS.
            </span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>
              <strong>Layanan lain di VPS</strong> (nginx host, MySQL host) hanya terlihat
              lewat koneksi aplikasi, bukan diping langsung.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
