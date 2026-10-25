import axiosClient from "@/lib/axios";

export const getTrashItems = async (type = "") => {
  const params = type ? { type } : {};
  const { data } = await axiosClient.get("/admin/trash", { params });
  return data;
};

export const restoreTrashItem = async ({ type, id }) => {
  const { data } = await axiosClient.post(`/admin/trash/${type}/${id}/restore`);
  return data;
};

export const forceDeleteTrashItem = async ({ type, id }) => {
  const { data } = await axiosClient.delete(`/admin/trash/${type}/${id}`);
  return data;
};

export const deleteRegistrationPermanent = async (id) => {
  const { data } = await axiosClient.delete(`/admin/registrations/${id}`);
  return data;
};

export const deletePesantrenAdmin = async (userId) => {
  const { data } = await axiosClient.delete(`/admin-pesantren/admins/${userId}`);
  return data;
};

export const deleteInstitution = async (institutionId) => {
  const { data } = await axiosClient.delete(
    `/admin-pesantren/institutions/${institutionId}`
  );
  return data;
};
