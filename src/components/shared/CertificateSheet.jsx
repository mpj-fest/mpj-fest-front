import { useEffect, useRef, useState } from "react";

const W = 1123; // A4 landscape px @96dpi (297mm)
const H = 794; // 210mm

/**
 * Lembar sertifikat premium ukuran A4 landscape (1123x794 px).
 * - Di layar: otomatis mengecil (scale) mengikuti lebar kontainer.
 * - Saat print: transform di-reset CSS (#certificate-print) → presisi 1 halaman PDF.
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
}) {
  const outerRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const compute = () => {
      const w = outerRef.current?.clientWidth || W;
      setScale(Math.min(1, w / W));
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  const primary = config.primary_color || "#B8860B";
  const secondary = config.secondary_color || "#FFFDF6";
  const textColor = config.text_color || "#1F2937";
  const logoUrls = config.logo_urls || [];
  const signatureUrl = config.signature_url || null;

  const tanggal =
    issueDate ||
    new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const initial = (recipientName || "-").charAt(0).toUpperCase();

  return (
    <div ref={outerRef} className="w-full">
      <div style={{ height: H * scale }} className="relative">
        <div
          id="certificate-print"
          className="relative overflow-hidden"
          style={{
            width: W,
            height: H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            background: secondary,
            fontFamily:
              "'Geist Variable', 'Segoe UI', system-ui, sans-serif",
          }}
        >
          {/* ── LATAR: glow + pola islami ── */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(600px 400px at 8% 0%, ${primary}14, transparent 60%),
                radial-gradient(600px 420px at 100% 100%, ${primary}14, transparent 60%),
                radial-gradient(500px 300px at 50% 45%, ${primary}0A, transparent 65%)`,
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='110' height='110' viewBox='0 0 110 110'%3E%3Cg fill='none' stroke='%23B8860B' stroke-width='1'%3E%3Cpath d='M55 8 L77 33 L102 55 L77 77 L55 102 L33 77 L8 55 L33 33 Z'/%3E%3Ccircle cx='55' cy='55' r='10'/%3E%3C/g%3E%3C/svg%3E")`,
              backgroundSize: "110px 110px",
            }}
          />

          {/* watermark monogram */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 flex h-72 w-72 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full opacity-[0.05]"
            style={{ border: `2px solid ${primary}` }}
          >
            <div
              className="flex h-56 w-56 items-center justify-center rounded-full text-[140px] font-black"
              style={{ border: `1px solid ${primary}`, color: primary }}
            >
              {initial}
            </div>
          </div>

          {/* ── BINGKAI ── */}
          <div
            className="pointer-events-none absolute"
            style={{
              inset: 22,
              border: `3px solid ${primary}`,
              borderRadius: 6,
            }}
          />
          <div
            className="pointer-events-none absolute"
            style={{
              inset: 32,
              border: `1px solid ${primary}66`,
              borderRadius: 2,
            }}
          />
          {/* ornamen sudut */}
          {[
            "top:32px;left:32px;border-top:6px solid " + primary + ";border-left:6px solid " + primary + ";width:70px;height:70px;border-top-left-radius:22px",
            "top:32px;right:32px;border-top:6px solid " + primary + ";border-right:6px solid " + primary + ";width:70px;height:70px;border-top-right-radius:22px",
            "bottom:32px;left:32px;border-bottom:6px solid " + primary + ";border-left:6px solid " + primary + ";width:70px;height:70px;border-bottom-left-radius:22px",
            "bottom:32px;right:32px;border-bottom:6px solid " + primary + ";border-right:6px solid " + primary + ";width:70px;height:70px;border-bottom-right-radius:22px",
          ].map((css, i) => (
            <div
              key={i}
              className="pointer-events-none absolute"
              style={Object.fromEntries(
                css
                  .split(";")
                  .filter(Boolean)
                  .map((s) => {
                    const idx = s.indexOf(":");
                    return [s.slice(0, idx), s.slice(idx + 1)];
                  }),
              )}
            />
          ))}

          {/* ── KONTEN ── */}
          <div className="absolute inset-0 flex flex-col px-[110px] pb-[64px] pt-[54px]">
            {/* header: logo */}
            {logoUrls.length > 0 && (
              <div className="flex items-end justify-center gap-10">
                {logoUrls.slice(0, 3).map((logo, i) => (
                  <img
                    key={i}
                    src={`${baseUrl}${logo}`}
                    alt=""
                    className="h-[54px] w-auto object-contain"
                  />
                ))}
              </div>
            )}

            {/* judul */}
            <div className="mt-[22px] text-center">
              <div
                className="inline-flex items-center gap-4"
                style={{ width: "100%" }}
              >
                <span
                  className="h-[2px] flex-1"
                  style={{ background: `linear-gradient(90deg, transparent, ${primary})` }}
                />
                <span
                  className="h-3 w-3 rotate-45"
                  style={{ background: primary }}
                />
                <span
                  className="h-[2px] flex-1"
                  style={{ background: `linear-gradient(90deg, ${primary}, transparent)` }}
                />
              </div>

              <h1
                className="mt-[6px] text-[64px] font-black leading-none tracking-[0.3em]"
                style={{ color: primary, fontFamily: "'Georgia','Times New Roman',serif" }}
              >
                SERTIFIKAT
              </h1>

              <p
                className="mt-[4px] text-[15px] font-semibold uppercase tracking-[0.5em]"
                style={{ color: textColor + "99" }}
              >
                Certificate of Participation
              </p>
            </div>

            {/* badan */}
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <p className="text-[22px] tracking-wide" style={{ color: textColor + "BB" }}>
                Diberikan kepada
              </p>

              {/* nama penerima */}
              <div className="mt-[10px] flex items-center gap-6">
                <span
                  className="block h-[3px] w-[110px]"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${primary})`,
                  }}
                />
                <h2
                  className="max-w-[680px] truncate text-[58px] font-bold leading-tight"
                  style={{
                    color: textColor,
                    fontFamily: "'Georgia','Times New Roman',serif",
                    textShadow: "0 3px 18px rgba(184,134,11,0.15)",
                  }}
                >
                  {recipientName}
                </h2>
                <span
                  className="block h-[3px] w-[110px]"
                  style={{
                    background: `linear-gradient(90deg, ${primary}, transparent)`,
                  }}
                />
              </div>

              {/* asal pondok / unit penerima */}
              {recipientUnit && (
                <p
                  className="mt-[12px] max-w-[700px] truncate text-[19px] italic tracking-wide"
                  style={{ color: primary, fontFamily: "'Georgia','Times New Roman',serif" }}
                >
                  dari {recipientUnit}
                </p>
              )}

              <p
                className={`max-w-[760px] text-[19px] leading-relaxed ${
                  recipientUnit ? "mt-[10px]" : "mt-[14px]"
                }`}
                style={{ color: textColor + "CC" }}
              >
                atas partisipasinya sebagai{" "}
                <strong style={{ color: textColor }}>{roleLabel}</strong> dalam
                kegiatan
              </p>

              <h3
                className="mt-[8px] max-w-[780px] text-[32px] font-bold"
                style={{ color: primary, fontFamily: "'Georgia','Times New Roman',serif" }}
              >
                {eventName}
              </h3>

              {config.custom_text && (
                <p
                  className="mt-[18px] max-w-[680px] text-[16px] italic leading-relaxed"
                  style={{ color: textColor + "AA" }}
                >
                  “{config.custom_text}”
                </p>
              )}
            </div>

            {/* footer */}
            <div className="flex items-end justify-between">
              {/* nomor + tanggal */}
              <div className="max-w-[330px] text-left">
                <p className="text-[13px] font-semibold uppercase tracking-[0.18em]" style={{ color: textColor + "88" }}>
                  Nomor Sertifikat
                </p>
                <p className="mt-[4px] text-[16px] font-bold tracking-wide" style={{ color: primary }}>
                  {nomor}
                </p>
                <p className="mt-[10px] text-[14px]" style={{ color: textColor + "99" }}>
                  Diterbitkan pada {tanggal}
                </p>
              </div>

              {/* tanda tangan */}
              <div className="relative w-[330px] text-center">
                {signatureUrl && (
                  <img
                    src={`${baseUrl}${signatureUrl}`}
                    alt=""
                    className="pointer-events-none absolute bottom-[46px] left-1/2 h-[74px] w-auto -translate-x-1/2 object-contain opacity-90"
                  />
                )}
                <div
                  className="border-t pt-[8px]"
                  style={{ borderColor: textColor + "66" }}
                >
                  <p className="text-[20px] font-bold" style={{ color: textColor }}>
                    {config.signer_name || "-"}
                  </p>
                  <p className="text-[15px]" style={{ color: textColor + "99" }}>
                    {config.signer_position || "-"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
