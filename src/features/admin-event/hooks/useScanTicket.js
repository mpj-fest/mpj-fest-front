import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";

export function useScanTicket() {
  return useMutation({
    mutationFn: async ({ qrCode, eventId = null, sessionId = null, slotId = null }) => {
      const payload = { qr_code: qrCode };
      if (eventId) payload.event_id = eventId;

      // Hanya acara non-lomba ber-sesi yang memakai session_id.
      if (sessionId) {
        payload.session_id = sessionId;
      }

      // Manifest transportasi: pastikan tiket memang untuk jadwal yang dibuka.
      if (slotId) {
        payload.slot_id = slotId;
      }

      const { data } = await api.post(
        "/tickets/scan",
        payload
      );

      return data;
    },
  });
}