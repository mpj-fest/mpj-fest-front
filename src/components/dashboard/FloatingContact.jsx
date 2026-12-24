import { useEffect, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { getPublicContacts } from "@/features/contacts/api/contactApi";

function WhatsAppIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.074-.149-.668-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

/**
 * Tombol "Hubungi Admin" berisi nomor dari pengaturan Kontak WhatsApp.
 * Bila nomor belum diisi atau gagal dimuat, tombol tidak ditampilkan supaya
 * peserta tidak diarahkan ke nomor yang salah.
 */
export function BantuanWhatsApp({ melayang = false }) {
  const [open, setOpen] = useState(false);
  const kotak = useRef(null);

  const { data: kontak = [] } = useQuery({
    queryKey: ["kontak-admin"],
    queryFn: getPublicContacts,
    staleTime: 10 * 60 * 1000,
  });

  useEffect(() => {
    if (!open) return undefined;
    const diLuar = (e) => {
      if (!kotak.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", diLuar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", diLuar);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (kontak.length === 0) return null;

  return (
    <div className="relative shrink-0" ref={kotak}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Hubungi Admin via WhatsApp"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={
          melayang
            ? "flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-white shadow-lg transition hover:bg-green-700"
            : "flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white/70 text-green-700 transition hover:border-green-300"
        }
      >
        {open ? <X size={20} /> : <WhatsAppIcon size={melayang ? 26 : 19} />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Kontak admin"
          className={`z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl ${
            melayang
              ? "absolute bottom-full right-0 mb-3 w-72"
              : "fixed inset-x-3 top-20 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72"
          }`}
        >
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-slate-900">Butuh bantuan?</p>
            <p className="text-xs text-slate-600">Pilih admin untuk dihubungi lewat WhatsApp.</p>
          </div>

          <div className="max-h-[min(24rem,50dvh)] overflow-y-auto overscroll-contain p-2">
            {kontak.map((c) => (
              <a
                key={c.id ?? c.wa_number}
                href={`https://wa.me/${c.wa_number}?text=${encodeURIComponent(
                  "Assalamu'alaikum, saya butuh bantuan terkait MPJ Fest.",
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-green-50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <WhatsAppIcon size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-slate-800">{c.label}</span>
                  <span className="block truncate text-xs text-slate-600">{c.note || "Admin"}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Tombol melayang kanan bawah. Khusus layar lebar: di HP tombol melayang
 * menutupi tombol kartu, jadi bantuan WhatsApp ada di header.
 */
export default function FloatingContact() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="floating-contact pointer-events-none fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2.5 *:pointer-events-auto sm:right-6 lg:bottom-6">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Kembali ke atas"
          className="hidden h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition hover:text-green-700 lg:flex"
        >
          <ArrowUp size={18} />
        </button>
      )}

      <div className="hidden lg:block">
        <BantuanWhatsApp melayang />
      </div>
    </div>
  );
}
