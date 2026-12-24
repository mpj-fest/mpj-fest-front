import { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";

/**
 * Tombol "⋯" yang membuka daftar aksi (collapse) agar kolom Aksi tetap ringkas.
 *
 * Menu dirender dengan posisi `fixed` mengikuti tombol, sehingga tidak terpotong
 * oleh wadah tabel yang memakai `overflow-x-auto`.
 *
 * items: [{ label, icon, onClick, tone: "default" | "danger", hidden, divider }]
 */
export default function RowActionsMenu({ items, disabled = false, label = "Aksi" }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, upward: false });
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const visible = items.filter((item) => !item.hidden);
  const MENU_WIDTH = 208;

  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const rect = btnRef.current.getBoundingClientRect();
    const estHeight = visible.length * 44 + 16;
    const upward = rect.bottom + estHeight + 8 > window.innerHeight && rect.top > estHeight;
    setPos({
      top: upward ? rect.top - 6 : rect.bottom + 6,
      left: Math.max(8, rect.right - MENU_WIDTH),
      upward,
    });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return undefined;

    const onPointer = (event) => {
      if (
        menuRef.current?.contains(event.target) ||
        btnRef.current?.contains(event.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const close = () => setOpen(false);
    const onKey = (event) => event.key === "Escape" && setOpen(false);

    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);

    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  if (visible.length === 0) return null;

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition disabled:opacity-50 ${
          open
            ? "border-[#2a7d4b] bg-emerald-50 text-[#2a7d4b]"
            : "border-slate-200 text-slate-600 hover:bg-slate-50"
        }`}
      >
        <MoreHorizontal size={14} />
        {label}
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={{
            position: "fixed",
            top: pos.top,
            left: pos.left,
            width: MENU_WIDTH,
            transform: pos.upward ? "translateY(-100%)" : undefined,
          }}
          className="z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 text-left shadow-xl"
        >
          {visible.map((item, index) => {
            const Icon = item.icon;
            const danger = item.tone === "danger";
            return (
              <div key={item.label}>
                {item.divider && index > 0 && <div className="my-1 border-t border-slate-100" />}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    item.onClick();
                  }}
                  className={`flex w-full items-center gap-2 rounded-xl min-h-11 px-3 py-2 text-sm font-semibold transition ${
                    danger
                      ? "text-red-600 hover:bg-red-50"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {Icon && <Icon size={14} />}
                  {item.label}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
