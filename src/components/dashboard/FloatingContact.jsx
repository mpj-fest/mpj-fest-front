import { useEffect, useState } from "react";
import { ArrowUp, ChevronDown, X } from "lucide-react";

import { getPublicContacts } from "@/features/contacts/api/contactApi";

/**
 * Tombol melayang kanan-bawah (khusus dashboard / setelah LOGIN):
 * - WhatsApp → dropdown ke ATAS berisi nomor admin (wa.me)
 *   Nomor diambil dari pengaturan "Kontak WhatsApp" (super admin);
 *   bila belum ada/backend lama, memakai daftar cadangan di bawah.
 * - Back-to-top di bawahnya (muncul setelah halaman di-scroll)
 */
const FALLBACK_CONTACTS = [
  { label: "Admin Pusat", note: "Pendaftaran & pembayaran", wa_number: "6281234567890" },
  { label: "Sekretariat Panitia", note: "Informasi lomba & acara", wa_number: "6281234567891" },
  { label: "Bendahara", note: "Verifikasi pembayaran", wa_number: "6281234567892" },
];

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

export default function FloatingContact() {
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [contacts, setContacts] = useState(null);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;

    getPublicContacts()
      .then((list) => {
        if (active) setContacts(list.length ? list : FALLBACK_CONTACTS);
      })
      .catch(() => {
        if (active) setContacts(FALLBACK_CONTACTS);
      });

    return () => {
      active = false;
    };
  }, []);

  const list = contacts ?? FALLBACK_CONTACTS;

  const scrollTop = () => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="floating-contact fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 lg:bottom-6">
      {/* Back-to-top — di bawah icon WA */}
      {showTop && (
        <button
          onClick={scrollTop}
          title="Kembali ke atas"
          aria-label="Kembali ke atas"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:text-green-600"
        >
          <ArrowUp size={18} />
        </button>
      )}

      {/* WhatsApp + dropdown ke atas */}
      <div className="relative">
        {open && (
          <>
            <div className="absolute -top-1.5 right-5 h-3 w-3 rotate-45 border-l border-t border-slate-100 bg-white" />

            <div className="absolute bottom-full right-0 mb-3 flex max-h-[min(24rem,45dvh)] w-72 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-2xl shadow-slate-900/15">
              <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-4">
                <div className="min-w-0">
                  <p className="text-sm font-black text-white">Butuh Bantuan?</p>
                  <p className="text-xs text-white/90">
                    Hubungi admin via WhatsApp
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Tutup bantuan"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="min-h-0 overflow-y-auto overscroll-contain p-2">
                {list.map((c, i) => (
                  <a
                    key={i}
                    href={`https://wa.me/${c.wa_number}?text=${encodeURIComponent(
                      "Assalamu'alaikum, saya butuh bantuan terkait MPJ Fest.",
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-2xl px-3 py-3 transition hover:bg-green-50"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600">
                      <WhatsAppIcon size={18} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-slate-800">
                        {c.label}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {c.note || "Admin"}
                      </span>
                    </span>
                    <ChevronDown
                      size={14}
                      className="ml-auto shrink-0 -rotate-90 text-slate-300"
                    />
                  </a>
                ))}
              </div>
            </div>
          </>
        )}

        <button
          onClick={() => setOpen((v) => !v)}
          title="Hubungi Admin"
          aria-label="Hubungi Admin via WhatsApp"
          aria-expanded={open}
          className={`flex h-14 w-14 items-center justify-center rounded-full text-white shadow-xl transition-all duration-300 hover:scale-105 ${
            open
              ? "bg-slate-800"
              : "bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] shadow-green-600/40"
          }`}
        >
          {open ? <X size={22} /> : <WhatsAppIcon size={26} />}
        </button>
      </div>
    </div>
  );
}
