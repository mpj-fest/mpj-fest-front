import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 240);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!visible) return null;

  function goUp() {
    document.querySelector("header a[href='/']")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <button type="button" aria-label="Kembali ke atas" title="Kembali ke atas" onClick={goUp} className="fixed right-[calc(env(safe-area-inset-right,0px)+1rem)] bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] z-40 grid size-11 place-items-center rounded-full border border-white/30 bg-green-900 text-white shadow-lg hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:right-6">
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  );
}
