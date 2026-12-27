import { useEffect, useId, useRef, useState } from "react";
import { daftarPenandaTangan, ukuranNama, urlBerkas } from "./sertifikatBantu";

const W = 1123; // A4 landscape px @96dpi (297mm)
const H = 794; // 210mm
const PANEL = 330; // lebar panel identitas di kiri

// Palet dari logo MPJ Fest: biru tua, toska, aksen oranye-kuning.
const NAVY = "#0B3A5B";
const NAVY_TUA = "#072A42";
const TOSKA = "#0E8C95";
const TOSKA_MUDA = "#5FD3D8";
const TOSKA_TUA = "#0A6E76";
const ORANYE = "#F28C18";
const KUNING = "#F8C21C";
const TINTA = "#1E2A36";
const REDUP = "#5B6672";
const KERTAS = "#FBF8F2";
const SERIF = "Georgia, 'Times New Roman', 'Noto Serif', serif";
const SANS = "'Geist Variable', 'Segoe UI', system-ui, sans-serif";
const EMAS_CSS = `linear-gradient(90deg, #E07A10, ${KUNING} 45%, #FFE7A3 55%, ${KUNING} 70%, #E9860F)`;

/**
 * Lembar sertifikat MPJ Fest ukuran A4 landscape (1123x794 px).
 * Panel identitas biru di kiri (pola bintang segi delapan khas ornamen
 * pesantren + angka tahun), isi rata kiri di atas kertas bertekstur,
 * stempel bundar di perbatasan keduanya, dua penanda tangan.
 * Di layar mengecil mengikuti kontainer; saat print transform di-reset
 * CSS (#certificate-print) agar presisi satu halaman.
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
  // id SVG unik: pratinjau dan lembar lain di halaman yang sama tidak bentrok.
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    const el = outerRef.current;
    const compute = () => setScale(Math.min(1, (el?.clientWidth || W) / W));
    compute();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(compute) : null;
    if (ro && el) ro.observe(el);
    window.addEventListener("resize", compute);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, []);

  const penanda = daftarPenandaTangan(config);
  const tanggal =
    issueDate ||
    new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  const id = (nama) => `${nama}-${uid}`;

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
            fontFamily: SANS,
          }}
        >
          {/* ── Definisi tekstur bersama ── */}
          <svg aria-hidden="true" width="0" height="0" className="absolute">
            <defs>
              {/* Bintang segi delapan (dua persegi bertumpuk) bersambung antarpetak. */}
              <pattern id={id("pola")} width="56" height="56" patternUnits="userSpaceOnUse">
                <g fill="none" stroke="currentColor" strokeWidth="1">
                  <rect x="14" y="14" width="28" height="28" />
                  <rect x="14" y="14" width="28" height="28" transform="rotate(45 28 28)" />
                  <circle cx="28" cy="28" r="4" />
                  <path d="M0 28H8M48 28H56M28 0V8M28 48V56" />
                </g>
              </pattern>
              {/* Butiran kertas. */}
              <filter id={id("butir")} x="0" y="0" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <linearGradient id={id("oranye")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={ORANYE} />
                <stop offset="1" stopColor={KUNING} />
              </linearGradient>
              {/* Emas berlapis: oranye logo dengan kilau terang di tengah. */}
              <linearGradient id={id("emas")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#E07A10" />
                <stop offset="0.38" stopColor={KUNING} />
                <stop offset="0.52" stopColor="#FFE7A3" />
                <stop offset="0.66" stopColor={KUNING} />
                <stop offset="1" stopColor="#E9860F" />
              </linearGradient>
              <linearGradient id={id("toska")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#19B9BF" />
                <stop offset="1" stopColor="#0A6F86" />
              </linearGradient>
              <linearGradient id={id("garis20")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#9EEFF1" />
                <stop offset="1" stopColor="#2FAFB8" />
              </linearGradient>
              {/* Kilau miring pada panel, seperti pantulan kaca. */}
              <linearGradient id={id("kilau")} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="0.09" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <radialGradient id={id("cahaya")} cx="0.15" cy="0.08" r="0.7">
                <stop offset="0" stopColor="#1FA9B5" stopOpacity="0.55" />
                <stop offset="1" stopColor="#1FA9B5" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={id("hangat")} cx="0.2" cy="1" r="0.55">
                <stop offset="0" stopColor={ORANYE} stopOpacity="0.28" />
                <stop offset="1" stopColor={ORANYE} stopOpacity="0" />
              </radialGradient>
              {/* Kertas sedikit lebih gelap di tepi. */}
              <radialGradient id={id("vignette")} cx="0.55" cy="0.45" r="0.75">
                <stop offset="0.55" stopColor="#E9DFCB" stopOpacity="0" />
                <stop offset="1" stopColor="#E9DFCB" stopOpacity="0.75" />
              </radialGradient>
              <linearGradient id={id("bingkai")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={ORANYE} />
                <stop offset="0.5" stopColor={KUNING} />
                <stop offset="1" stopColor={TOSKA} />
              </linearGradient>
              {/* Pola di kertas memudar dari pojok kanan atas. */}
              <radialGradient id={id("pudar")} cx="1" cy="0" r="0.75">
                <stop offset="0" stopColor="#fff" stopOpacity="1" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <mask id={id("topeng")}>
                <rect width={W} height={H} fill={`url(#${id("pudar")})`} />
              </mask>
            </defs>
          </svg>

          {/* ── Kertas: pola pudar + butiran ── */}
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0" width={W} height={H}>
            <rect width={W} height={H} fill={`url(#${id("vignette")})`} />
            <rect
              x={PANEL}
              width={W - PANEL}
              height={H}
              fill={`url(#${id("pola")})`}
              mask={`url(#${id("topeng")})`}
              style={{ color: NAVY, opacity: 0.09 }}
            />
            <rect width={W} height={H} filter={`url(#${id("butir")})`} opacity="0.13" style={{ mixBlendMode: "multiply" }} />
            {/* Bingkai tipis bergradasi emas ke toska di area isi. */}
            <rect
              x={PANEL + 22}
              y="22"
              width={W - PANEL - 44}
              height={H - 44}
              fill="none"
              stroke={`url(#${id("bingkai")})`}
              strokeWidth="1.2"
              opacity="0.8"
            />
            {/* Sudut kanan bawah: potongan miring seperti logo. */}
            <polygon points={`${W},${H} ${W - 170},${H} ${W},${H - 108}`} fill={`url(#${id("toska")})`} />
            <polygon points={`${W},${H} ${W - 70},${H} ${W},${H - 140}`} fill={`url(#${id("emas")})`} />
          </svg>

          {/* ── Panel identitas kiri ── */}
          <div
            className="absolute left-0 top-0 overflow-hidden"
            style={{
              width: PANEL,
              height: H,
              background: `linear-gradient(162deg, #11587F 0%, #0D4A70 22%, ${NAVY} 50%, ${NAVY_TUA} 82%, #051F33 100%)`,
            }}
          >
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0" width={PANEL} height={H}>
              <rect width={PANEL} height={H} fill={`url(#${id("cahaya")})`} />
              <rect width={PANEL} height={H} fill={`url(#${id("hangat")})`} />
              <rect width={PANEL} height={H} fill={`url(#${id("pola")})`} style={{ color: TOSKA_MUDA, opacity: 0.12 }} />
              {/* Dua garis kilau miring. */}
              <polygon points={`120,0 210,0 ${PANEL},150 ${PANEL},300`} fill={`url(#${id("kilau")})`} />
              <polygon points={`0,330 0,390 ${PANEL},40 ${PANEL},0`} fill={`url(#${id("kilau")})`} opacity="0.7" />
              <rect width={PANEL} height={H} filter={`url(#${id("butir")})`} opacity="0.22" style={{ mixBlendMode: "overlay" }} />
              <polygon points={`0,${H} 0,${H - 250} 262,${H}`} fill={`url(#${id("toska")})`} opacity="0.95" />
              <polygon points={`0,${H} 0,${H - 150} 92,${H - 40} 150,${H}`} fill="#0B3A5B" opacity="0.35" />
              <polygon points={`0,${H} 0,${H - 124} 136,${H}`} fill={`url(#${id("emas")})`} />
              <polygon points={`0,${H - 272} 0,${H - 265} 286,${H} 277,${H}`} fill={`url(#${id("emas")})`} />
              {/* Garis emas tipis di tepi kanan panel. */}
              <rect x={PANEL - 3} width="3" height={H} fill={`url(#${id("emas")})`} />
            </svg>

            <div className="absolute left-[46px] right-[30px] top-[58px]">
              <p className="text-[13px] font-bold tracking-[0.32em]" style={{ color: TOSKA_MUDA }}>
                MPJ FEST KE-7
              </p>
              <svg aria-hidden="true" className="mt-[14px] block" width="240" height="250" viewBox="0 0 240 250">
                <text
                  x="-4"
                  y="112"
                  fontFamily={SANS}
                  fontWeight="800"
                  fontSize="138"
                  letterSpacing="-4"
                  fill="none"
                  stroke={`url(#${id("garis20")})`}
                  strokeWidth="1.8"
                >
                  20
                </text>
                <text
                  x="-4"
                  y="238"
                  fontFamily={SANS}
                  fontWeight="800"
                  fontSize="138"
                  letterSpacing="-4"
                  fill={`url(#${id("emas")})`}
                >
                  26
                </text>
              </svg>
              <span aria-hidden="true" className="mt-[26px] block h-[3px] w-[56px]" style={{ background: EMAS_CSS }} />
              <p className="mt-[14px] text-[23px] italic leading-[1.3] text-white" style={{ fontFamily: SERIF }}>
                Santri Berkarya,
                <br />
                Pesantren Berdaya
              </p>
            </div>
          </div>

          {/* ── Stempel di perbatasan panel dan isi ── */}
          <Stempel uid={uid} />

          {/* ── Isi ── */}
          <div className="absolute inset-y-0 right-0 flex flex-col pb-[54px] pl-[78px] pr-[70px] pt-[50px]" style={{ left: PANEL }}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-5">
                <img
                  src="/mpj-vertical-color.png"
                  alt="Logo Media Pondok Jawa Timur"
                  width={62}
                  height={76}
                  className="h-[76px] w-auto object-contain"
                />
                <span aria-hidden="true" className="h-[56px] w-px" style={{ background: `${NAVY}33` }} />
                <img
                  src="/logo-mpj-fest.png"
                  alt="Logo MPJ Fest"
                  width={54}
                  height={88}
                  className="h-[88px] w-auto object-contain"
                />
              </div>
              <div className="pt-[6px] text-right">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em]" style={{ color: REDUP }}>
                  Nomor
                </p>
                <p className="mt-[2px] text-[14px] font-semibold" style={{ color: NAVY }}>
                  {nomor}
                </p>
                <p className="mt-[10px] text-[10.5px] font-semibold uppercase tracking-[0.2em]" style={{ color: REDUP }}>
                  Diterbitkan
                </p>
                <p className="mt-[2px] text-[14px] font-semibold" style={{ color: NAVY }}>
                  {tanggal}
                </p>
              </div>
            </div>

            {/* Bagian tengah mengisi ruang di antara kepala dan tanda tangan. */}
            <div className="flex flex-1 flex-col justify-center">
            {/* Spasi huruf lebar adalah gaya judul sertifikat. */}
            <p
              className="text-[58px] font-bold leading-none tracking-[0.14em]"
              style={{
                fontFamily: SERIF,
                color: NAVY,
                backgroundImage: `linear-gradient(100deg, ${NAVY_TUA} 0%, ${NAVY} 45%, ${TOSKA} 100%)`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              SERTIFIKAT
            </p>
            <div className="mt-[14px] flex items-center gap-3">
              <span aria-hidden="true" className="h-[3px] w-[56px]" style={{ background: EMAS_CSS }} />
              <p className="text-[18px] italic" style={{ color: REDUP, fontFamily: SERIF }}>
                Diberikan kepada
              </p>
            </div>

            <h2
              className="mt-[10px] font-bold"
              style={{
                fontSize: ukuranNama(recipientName),
                lineHeight: 1.12,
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

            <div aria-hidden="true" className="relative mt-[12px] h-px w-full" style={{ background: `${NAVY}33` }}>
              <span
                className="absolute left-0 top-1/2 h-[3px] w-[220px] -translate-y-1/2"
                style={{ background: `linear-gradient(90deg, ${TOSKA} 0%, #19B9BF 45%, rgba(25,185,191,0) 100%)` }}
              />
            </div>

            {recipientUnit && (
              <p className="mt-[12px] truncate text-[17px] font-semibold" style={{ color: TOSKA_TUA }}>
                {recipientUnit}
              </p>
            )}

            <p className="mt-[16px] text-[16.5px]" style={{ color: "#3D4853" }}>
              atas partisipasinya sebagai <strong style={{ color: TINTA }}>{roleLabel}</strong> dalam kegiatan
            </p>
            <h3
              className="mt-[4px] text-[26px] font-bold"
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
                className="mt-[8px] max-w-[600px] text-[14.5px] italic leading-relaxed"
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

            <div className="grid grid-cols-2 gap-10 pt-[10px]">
              {penanda.map((p, i) => (
                <BlokTandaTangan key={i} penanda={p} baseUrl={baseUrl} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Stempel bundar: teks melingkar mengelilingi logo MPJ Fest. */
function Stempel({ uid }) {
  const busur = `busur-${uid}`;
  return (
    <div
      aria-hidden="true"
      className="absolute"
      style={{ left: PANEL - 64, top: 548, width: 128, height: 128 }}
    >
      <svg width="128" height="128" viewBox="0 0 128 128" className="absolute inset-0">
        <defs>
          <path id={busur} d="M64,64 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
          <linearGradient id={`emas-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E07A10" />
            <stop offset="0.45" stopColor={KUNING} />
            <stop offset="0.55" stopColor="#FFE7A3" />
            <stop offset="1" stopColor="#E9860F" />
          </linearGradient>
          <radialGradient id={`isi-${uid}`} cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#F1EADB" />
          </radialGradient>
        </defs>
        <circle cx="64" cy="64" r="63" fill={`url(#emas-${uid})`} />
        <circle cx="64" cy="64" r="59.5" fill={`url(#isi-${uid})`} />
        <circle cx="64" cy="64" r="59.5" fill="none" stroke={NAVY} strokeWidth="1.2" />
        <circle cx="64" cy="64" r="55" fill="none" stroke={ORANYE} strokeWidth="1" strokeDasharray="2 3" />
        <circle cx="64" cy="64" r="36" fill="none" stroke={`${NAVY}55`} strokeWidth="0.8" />
        <text fontFamily={SANS} fontSize="9.4" fontWeight="700" letterSpacing="1.6" fill={NAVY}>
          <textPath href={`#${busur}`} startOffset="0">
            MEDIA PONDOK JAWA TIMUR • MPJ FEST 2026 •
          </textPath>
        </text>
      </svg>
      <img
        src="/logo-mpj-fest.png"
        alt=""
        width={34}
        height={56}
        className="absolute left-1/2 top-1/2 h-[54px] w-auto -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}

/** Ruang tanda tangan, garis, nama, lalu jabatan. Rata kiri. */
function BlokTandaTangan({ penanda, baseUrl }) {
  const ttd = urlBerkas(baseUrl, penanda.signatureUrl);
  return (
    <div>
      <div className="flex h-[72px] items-end">
        {ttd && (
          <img
            src={ttd}
            alt={`Tanda tangan ${penanda.name}`}
            width={210}
            height={72}
            className="max-h-[72px] w-auto max-w-[210px] object-contain"
          />
        )}
      </div>
      <span aria-hidden="true" className="mt-[4px] block h-px w-[250px]" style={{ background: `${NAVY}66` }} />
      <p className="mt-[8px] text-[16px] font-bold" style={{ color: TINTA }}>
        {penanda.name}
      </p>
      <p className="mt-[1px] text-[12.5px] leading-snug" style={{ color: REDUP }}>
        {penanda.position}
      </p>
    </div>
  );
}
