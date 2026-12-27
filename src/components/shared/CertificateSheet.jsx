import { useEffect, useRef, useState } from "react";
import { daftarPenandaTangan, ukuranNama, urlBerkas } from "./sertifikatBantu";

const W = 1123; // A4 landscape px @96dpi (297mm)
const H = 794; // 210mm

// Palet diambil dari logo MPJ Fest: biru tua, toska, dan aksen oranye.
// Kertas gading supaya terasa seperti sertifikat cetak, bukan layar putih.
const NAVY = "#0B3A5B";
const TOSKA = "#0E8C95";
const TOSKA_TUA = "#0A6E76";
const ORANYE = "#F28C18";
const TINTA = "#1E2A36";
const REDUP = "#5B6672";
const KERTAS = "#FBF8F2";
const SERIF = "Georgia, 'Times New Roman', 'Noto Serif', serif";

/**
 * Lembar sertifikat MPJ Fest ukuran A4 landscape (1123x794 px).
 * - Dua logo tetap: Media Pondok Jawa Timur dan MPJ Fest.
 * - Dua penanda tangan dari `config.signers` (kiri, kanan).
 * - Di layar mengecil mengikuti lebar kontainer; saat print transform
 *   di-reset CSS (#certificate-print) agar presisi satu halaman.
 */
export default function CertificateSheet({
  recipientName = "-",
  recipientUnit = "",
  nomor = "-",
  eventName = "-",
  roleLabel = "Peserta",
  config = {},
  baseUrl = "",
  issueDate,
  printId = "certificate-print",
}) {
  const outerRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outerRef.current;
    const compute = () => setScale(Math.min(1, (el?.clientWidth || W) / W));
    compute();
    // Pratinjau di form ikut berubah lebar tanpa resize jendela.
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(compute) : null;
    if (ro && el) ro.observe(el);
    window.addEventListener("resize", compute);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, []);

  const penanda = daftarPenandaTangan(config);
  // Satu penanda tangan saja tetap di kanan, sesuai kebiasaan surat resmi.
  const kolom = penanda.length === 1 ? [null, penanda[0]] : [penanda[0] ?? null, penanda[1] ?? null];

  const tanggal =
    issueDate ||
    new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  const ukuran = ukuranNama(recipientName);

  return (
    <div ref={outerRef} className="w-full">
      <div style={{ height: H * scale }} className="relative">
        <div
          id={printId || undefined}
          className="relative overflow-hidden"
          style={{
            width: W,
            height: H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            background: KERTAS,
            color: TINTA,
            fontFamily: "'Geist Variable', 'Segoe UI', system-ui, sans-serif",
          }}
        >
          {/* Sudut bersegi meniru potongan miring pada logo MPJ Fest. */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
          >
            <defs>
              <linearGradient id="sertifikat-oranye" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={ORANYE} />
                <stop offset="1" stopColor="#F8C21C" />
              </linearGradient>
            </defs>
            <polygon points="0,0 230,0 0,150" fill={NAVY} />
            <polygon points="0,0 140,0 0,230" fill={TOSKA} opacity="0.92" />
            <polygon points="0,238 0,246 152,0 146,0" fill={ORANYE} />
            <polygon points={`${W},${H} ${W - 220},${H} ${W},${H - 150}`} fill={NAVY} />
            <polygon points={`${W},${H} ${W - 140},${H} ${W},${H - 230}`} fill={TOSKA} opacity="0.92" />
            <polygon points={`${W},${H} ${W - 70},${H} ${W},${H - 112}`} fill="url(#sertifikat-oranye)" />
          </svg>

          {/* Tanda air logo festival di belakang isi. */}
          <img
            src="/logo-mpj-fest.png"
            alt=""
            aria-hidden="true"
            width={221}
            height={360}
            className="pointer-events-none absolute left-1/2 top-[52%] h-[360px] w-auto -translate-x-1/2 -translate-y-1/2 opacity-[0.035]"
          />

          {/* Bingkai garis ganda. */}
          <div className="pointer-events-none absolute" style={{ inset: 26, border: `1.5px solid ${NAVY}` }} />
          <div className="pointer-events-none absolute" style={{ inset: 33, border: `0.75px solid ${NAVY}59` }} />

          <div className="absolute inset-0 flex flex-col px-[120px] pb-[60px] pt-[50px]">
            {/* Logo: Media Pondok Jawa Timur | MPJ Fest */}
            <div className="flex items-center justify-center gap-7">
              <img
                src="/mpj-vertical-color.png"
                alt="Logo Media Pondok Jawa Timur"
                width={78}
                height={94}
                className="h-[94px] w-auto object-contain"
              />
              <span aria-hidden="true" className="h-[68px] w-px" style={{ background: `${NAVY}40` }} />
              <img
                src="/logo-mpj-fest.png"
                alt="Logo MPJ Fest"
                width={67}
                height={110}
                className="h-[110px] w-auto object-contain"
              />
            </div>

            {/* Judul */}
            <div className="mt-[14px] text-center">
              {/* Spasi huruf lebar adalah gaya judul sertifikat; pl menyeimbangkan spasi akhir. */}
              <p
                className="pl-[0.3em] text-[50px] font-bold leading-none tracking-[0.3em]"
                style={{ color: NAVY, fontFamily: SERIF }}
              >
                SERTIFIKAT
              </p>
              <div aria-hidden="true" className="mt-[10px] flex items-center justify-center gap-3">
                <span className="h-px w-16" style={{ background: ORANYE }} />
                <span className="h-[7px] w-[7px] rotate-45" style={{ background: ORANYE }} />
                <span className="h-px w-16" style={{ background: ORANYE }} />
              </div>
              <p className="mt-[8px] text-[13.5px] tracking-[0.06em]" style={{ color: REDUP }}>
                Nomor: {nomor}
              </p>
            </div>

            {/* Isi */}
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <p className="text-[19px] italic" style={{ color: REDUP, fontFamily: SERIF }}>
                Diberikan kepada
              </p>

              <h2
                className="mt-[6px] max-w-[860px] font-bold"
                style={{
                  fontSize: ukuran,
                  lineHeight: 1.15,
                  color: TINTA,
                  fontFamily: SERIF,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {recipientName}
              </h2>

              <div aria-hidden="true" className="relative mt-[12px] h-px w-[520px]" style={{ background: `${NAVY}40` }}>
                <span
                  className="absolute left-1/2 top-1/2 h-[3px] w-[72px] -translate-x-1/2 -translate-y-1/2"
                  style={{ background: ORANYE }}
                />
              </div>

              {recipientUnit && (
                <p className="mt-[12px] max-w-[760px] truncate text-[17px] font-semibold" style={{ color: TOSKA_TUA }}>
                  {recipientUnit}
                </p>
              )}

              <p className="mt-[14px] text-[17px]" style={{ color: "#3D4853" }}>
                atas partisipasinya sebagai <strong style={{ color: TINTA }}>{roleLabel}</strong> dalam kegiatan
              </p>

              <h3
                className="mt-[6px] max-w-[820px] text-[27px] font-bold"
                style={{
                  color: NAVY,
                  fontFamily: SERIF,
                  lineHeight: 1.25,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {eventName}
              </h3>

              {config.custom_text && (
                <p
                  className="mt-[10px] max-w-[700px] text-[14.5px] italic leading-relaxed"
                  style={{
                    color: REDUP,
                    fontFamily: SERIF,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {config.custom_text}
                </p>
              )}
            </div>

            {/* Kaki: penanda tangan kiri, tanggal, penanda tangan kanan */}
            <div className="grid grid-cols-[300px_1fr_300px] items-end">
              <BlokTandaTangan penanda={kolom[0]} baseUrl={baseUrl} />

              <div className="pb-[2px] text-center">
                <p className="text-[11.5px] uppercase tracking-[0.14em]" style={{ color: REDUP }}>
                  Diterbitkan pada
                </p>
                <p className="mt-[2px] text-[15px] font-semibold" style={{ color: TINTA }}>
                  {tanggal}
                </p>
              </div>

              <BlokTandaTangan penanda={kolom[1]} baseUrl={baseUrl} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Jabatan di atas, ruang tanda tangan, lalu nama bergaris bawah. */
function BlokTandaTangan({ penanda, baseUrl }) {
  if (!penanda) return <div />;
  const ttd = urlBerkas(baseUrl, penanda.signatureUrl);

  return (
    <div className="text-center">
      <p className="text-[13px] leading-snug" style={{ color: REDUP }}>
        {penanda.position}
      </p>
      <div className="flex h-[76px] items-end justify-center">
        {ttd && (
          <img
            src={ttd}
            alt={`Tanda tangan ${penanda.name}`}
            width={220}
            height={76}
            className="max-h-[76px] w-auto max-w-[220px] object-contain"
          />
        )}
      </div>
      <p
        className="inline-block border-b pb-[2px] text-[16.5px] font-bold"
        style={{ color: TINTA, borderColor: `${TINTA}99` }}
      >
        {penanda.name}
      </p>
    </div>
  );
}
