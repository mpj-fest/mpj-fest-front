import api from "@/lib/axios";

/**
 * Gelombang harga & add-on per event.
 *
 * Nominal tidak ditanam di kode: seluruh harga diisi panitia dari panel,
 * sehingga perubahan tarif tidak butuh rilis ulang aplikasi.
 */
export const eventPricingApi = {
  list: async (eventId) => {
    const { data } = await api.get(`/panel/events/${eventId}/pricing`);
    return data;
  },

  simpanTier: async ({ eventId, tierId, payload }) => {
    const { data } = tierId
      ? await api.put(`/panel/events/${eventId}/price-tiers/${tierId}`, payload)
      : await api.post(`/panel/events/${eventId}/price-tiers`, payload);

    return data;
  },

  hapusTier: async ({ eventId, tierId }) => {
    const { data } = await api.delete(
      `/panel/events/${eventId}/price-tiers/${tierId}`
    );
    return data;
  },

  simpanAddon: async ({ eventId, addonId, payload }) => {
    const { data } = addonId
      ? await api.put(`/panel/events/${eventId}/addons/${addonId}`, payload)
      : await api.post(`/panel/events/${eventId}/addons`, payload);

    return data;
  },

  /** Saklar buka/tutup seluruh layanan transportasi event. */
  setTransportBuka: async ({ eventId, buka }) => {
    const { data } = await api.patch(`/panel/events/${eventId}/transport-status`, {
      buka,
    });
    return data;
  },

  /** Master titik penjemputan (nama, alamat, Google Maps, tarif per titik). */
  points: async (eventId) => {
    const { data } = await api.get(`/panel/events/${eventId}/transport-points`);
    return data;
  },

  simpanPoint: async ({ eventId, pointId, payload }) => {
    const { data } = pointId
      ? await api.put(`/panel/events/${eventId}/transport-points/${pointId}`, payload)
      : await api.post(`/panel/events/${eventId}/transport-points`, payload);
    return data;
  },

  hapusPoint: async ({ eventId, pointId }) => {
    const { data } = await api.delete(
      `/panel/events/${eventId}/transport-points/${pointId}`
    );
    return data;
  },

  slots: async ({ eventId, addonId }) => {
    const { data } = await api.get(
      `/panel/events/${eventId}/addons/${addonId}/slots`
    );
    return data;
  },

  simpanSlot: async ({ eventId, addonId, slotId, payload }) => {
    const { data } = slotId
      ? await api.put(
          `/panel/events/${eventId}/addons/${addonId}/slots/${slotId}`,
          payload
        )
      : await api.post(`/panel/events/${eventId}/addons/${addonId}/slots`, payload);

    return data;
  },

  hapusSlot: async ({ eventId, addonId, slotId }) => {
    const { data } = await api.delete(
      `/panel/events/${eventId}/addons/${addonId}/slots/${slotId}`
    );
    return data;
  },

  manifest: async ({ eventId, addonId, slotId }) => {
    const { data } = await api.get(
      `/panel/events/${eventId}/addons/${addonId}/slots/${slotId}/manifest`
    );
    return data;
  },

  /** Batalkan tanda "Sudah Naik" pada tiket transportasi (salah pencet petugas). */
  batalNaikTransport: async (tiketId) => {
    const { data } = await api.post(
      `/panel/master-data/transport/${tiketId}/batal-naik`
    );
    return data;
  },

  daftarJemput: async (eventId) => {
    const { data } = await api.get(
      `/panel/events/${eventId}/transport-participants`
    );
    return data;
  },

  hapusAddon: async ({ eventId, addonId }) => {
    const { data } = await api.delete(
      `/panel/events/${eventId}/addons/${addonId}`
    );
    return data;
  },
};
