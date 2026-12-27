import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";

export function useScanTicket() {
  return useMutation({
    mutationFn: async ({ qrCode = null, ticketId = null, niam = null, cari = null, eventId = null, sessionId = null, slotId = null }) => {
      // Check-in manual mengirim ticket_id + kata pencarian yang dipakai
      // (niam atau cari nama); server mencocokkan ulang, bukan QR.
      const payload = ticketId
        ? { ticket_id: ticketId, ...(niam ? { niam } : { cari }) }
        : { qr_code: qrCode };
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
