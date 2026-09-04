import { useEffect } from "react";

/**
 * Memuat script Midtrans Snap — HANYA untuk halaman yang benar-benar
 * memakai window.snap.pay (RegistrationDetailPage).
 * SEBELUMNYA dimuat global di main.jsx → membebani halaman publik
 * (landing/login) dengan request eksternal yang tidak diperlukan.
 */
export default function MidtransLoader() {
  useEffect(() => {
    const scriptId = "midtrans-snap-script";

    if (document.getElementById(scriptId)) {
      return;
    }

    const script = document.createElement("script");

    script.id = scriptId;

    const isProduction =
      import.meta.env.VITE_MIDTRANS_IS_PRODUCTION === "true";

    script.src = isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";

    script.setAttribute(
      "data-client-key",
      import.meta.env.VITE_MIDTRANS_CLIENT_KEY,
    );

    script.async = true;

    document.body.appendChild(script);

    script.onload = () => {
      console.log("Midtrans Snap loaded successfully");
    };

    script.onerror = () => {
      console.error("Failed to load Midtrans Snap");
    };

    return () => {
      const existingScript = document.getElementById(scriptId);

      if (existingScript) {
        existingScript.remove();
      }
    };
  }, []);

  return null;
}
