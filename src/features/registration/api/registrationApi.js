import axiosClient from "@/lib/axios";

export const registrationApi = {

  registerEvent: async ({ eventId, addonIds = [], transportSlots = {} } = {}) => {

    const response =
      await axiosClient.post(
        "/registrations",
        {
          event_id: eventId,
          addon_ids: addonIds,
          // Jadwal transportasi: { [addon_id]: { jemput: slot_id, pulang: slot_id } }
          transport_slots: transportSlots,
        }
      );

    return response.data;
  },

  // Revisi major: LOMBA → peserta = LEMBAGA (anggota hanya anggota perwakilan)
  // Fase G: anggota perwakilan cukup dipilih dari daftar anggota (akun dibuatkan otomatis bila belum ada)
  registerLembaga: async ({
    eventId,
    institutionId,
    picMpjappsId,
  }) => {
    const response =
      await axiosClient.post(
        "/registrations/lembaga",
        {
          event_id: eventId,
          institution_id: institutionId,
          pic_mpjapps_id: picMpjappsId || null,
        }
      );

    return response.data;
  },

  // Non-lomba: Admin Pesantren mendaftarkan beberapa anggota sekaligus
  bulkRegister: async ({
    eventId,
    eventIds,
    institutionId,
    memberMpjappsIds,
    sertakanAdmin,
  }) => {
    const ids = Array.isArray(eventIds) && eventIds.length > 0
      ? eventIds.map(Number)
      : eventId
      ? [Number(eventId)]
      : [];

    const response =
      await axiosClient.post(
        "/registrations/bulk",
        {
          event_ids: ids,
          institution_id: institutionId,
          member_mpjapps_ids: memberMpjappsIds,
          ...(sertakanAdmin ? { sertakan_admin: true } : {}),
        }
      );

    return response.data;
  },

myRegistrations: async (
  festivalId
) => {

  const params = {};

  if (

    festivalId &&

    festivalId !== "all"

  ) {

    params.festival_id =
      festivalId;

  }

  const response =

    await axiosClient.get(

      "/my-registrations",

      {

        params

      }

    );

  return response.data;

},
  
registrationDetail: async (id) => {
  const response = await axiosClient.get(
    `/registrations/${id}`
  );

  return response.data;
},

uploadProof: async (id, file) => {
  const formData = new FormData();
  formData.append("proof", file);

  const response = await axiosClient.post(
    `/registrations/${id}/proof`,
    formData
  );

  return response.data;
}

};