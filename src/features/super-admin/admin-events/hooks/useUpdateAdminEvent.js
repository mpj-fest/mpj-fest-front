import { useMutation } from "@tanstack/react-query";
import { updateAdminEvent } from "../api/adminEventsApi";

/** Ubah data Admin Event (sandi opsional). */
export function useUpdateAdminEvent() {
  return useMutation({
    mutationFn: ({ id, payload }) => updateAdminEvent(id, payload),
  });
}
