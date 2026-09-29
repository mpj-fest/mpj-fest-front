import axiosClient from "@/lib/axios";

/* ── CRUD timeline kegiatan festival (Super Admin) ── */

export const getTimelines = async (params = {}) => {
  const res = await axiosClient.get("/admin/festival-timelines", { params });

  return res.data; // { status, festival, data }
};

export const createTimeline = async (payload) => {
  const res = await axiosClient.post("/admin/festival-timelines", payload);

  return res.data;
};

export const updateTimeline = async (id, payload) => {
  const res = await axiosClient.put(`/admin/festival-timelines/${id}`, payload);

  return res.data;
};

export const deleteTimeline = async (id) => {
  const res = await axiosClient.delete(`/admin/festival-timelines/${id}`);

  return res.data;
};
