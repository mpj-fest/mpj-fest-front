import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";

export function useScanTicket() {
  return useMutation({
    mutationFn: async ({ qrCode, sessionId = null }) => {
      const payload = { qr_code: qrCode };

      // Hanya acara non-lomba ber-sesi yang memakai session_id.
      if (sessionId) {
        payload.session_id = sessionId;
      }

      const { data } = await api.post(
        "/tickets/scan",
        payload
      );

      return data;
    },
  });
}