import axiosClient from "@/lib/axios";

/** Daftar kontak aktif (publik — dipakai FloatingContact) */
export const getPublicContacts = async () => {
  const res = await axiosClient.get("/contact-numbers");

  return res.data?.data ?? [];
};

/* ── CRUD (Super Admin) ── */

export const getAdminContacts = async () => {
  const res = await axiosClient.get("/admin/contact-numbers");

  return res.data?.data ?? [];
};

export const createContact = async (payload) => {
  const res = await axiosClient.post("/admin/contact-numbers", payload);

  return res.data;
};

export const updateContact = async (id, payload) => {
  const res = await axiosClient.put(`/admin/contact-numbers/${id}`, payload);

  return res.data;
};

export const deleteContact = async (id) => {
  const res = await axiosClient.delete(`/admin/contact-numbers/${id}`);

  return res.data;
};
