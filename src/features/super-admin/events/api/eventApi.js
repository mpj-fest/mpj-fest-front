import api from "@/lib/axios";

export const getEvents = async () => {
  // `semua=1` wajib: tanpa flag ini API hanya mengirim event berstatus
  // published sehingga event draft seolah hilang dari daftar panel.
  const { data } = await api.get("/events", { params: { semua: 1 } });
  return data;
};

export const getEvent = async (id) => {
  const { data } = await api.get(
    `/events/${id}`
  );

  return data;
};

export const createEvent = async (
  payload
) => {
  const { data } = await api.post(
    "/events",
    payload
  );

  return data;
};

export const updateEvent = async ({
  id,
  payload,
}) => {
  const { data } = await api.put(
    `/events/${id}`,
    payload
  );

  return data;
};

export const setEventStatus = async (id, status) => {
  const { data } = await api.patch(`/events/${id}/status`, { status });
  return data;
};

export const uploadEventPoster = async ({ id, file }) => {
  const form = new FormData();
  form.append("poster", file);

  const { data } = await api.post(`/events/${id}/poster`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return data;
};

export const deleteEventPoster = async (id) => {
  const { data } = await api.delete(`/events/${id}/poster`);
  return data;
};

export const deleteEvent = async (
  id
) => {
  const { data } = await api.delete(
    `/events/${id}`
  );

  return data;
};