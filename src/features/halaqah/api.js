import api from "@/lib/axios";

export const halaqahApi = {
  participant: async (id) => (await api.get(`/registrations/${id}/halaqah`)).data.data,
  submit: async (id, payload) => (await api.post(`/registrations/${id}/halaqah`, payload)).data.data,
  config: async (eventId) => (await api.get(`/panel/events/${eventId}/halaqah`)).data.data,
  saveConfig: async (eventId, payload) => (await api.put(`/panel/events/${eventId}/halaqah`, payload)).data.data,
  saveDraft: async (eventId, payload) => (await api.put(`/panel/events/${eventId}/halaqah/draft`, payload)).data.data,
  publish: async (eventId) => (await api.post(`/panel/events/${eventId}/halaqah/publish`, {})).data.data,
};

export function halaqahError(error) {
  const body = error?.response?.data;
  const details = body?.errors && Object.values(body.errors).flat().join(" ");
  return [body?.message || error?.message || "Permintaan gagal.", details].filter(Boolean).join(" — ");
}
