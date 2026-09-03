import { useEffect, useState } from "react";

/**
 * Animasi count-up untuk angka statistik.
 * Angka non-finite / string dikembalikan apa adanya.
 * Menghormati prefers-reduced-motion.
 */
export function useCountUp(target, duration = 1200) {
  const numeric =
    typeof target === "number" && Number.isFinite(target);

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!numeric || reduceMotion) return;

    let raf;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, numeric, reduceMotion]);

  if (!numeric) return target;
  return reduceMotion ? target : value;
}
