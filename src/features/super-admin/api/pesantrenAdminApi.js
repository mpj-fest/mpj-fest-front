import axiosClient from "@/lib/axios";

/**
 * Panel panitia — akun Admin Pesantren (kebijakan 1 NIP = 1 akun).
 */
export const getPesantrenAdmins = async (search) => {
  const { data } = await axiosClient.get("/admin-pesantren/admins", {
    params: search ? { search } : {},
  });

  return data;
};

export const resetPesantrenAdminPassword = async (userId) => {
  const { data } = await axiosClient.post(
    `/admin-pesantren/admins/${userId}/reset-password`
  );

  return data;
};

export const releasePesantrenAdmin = async (userId) => {
  const { data } = await axiosClient.post(
    `/admin-pesantren/admins/${userId}/release`
  );

  return data;
};

export const approvePesantrenAdmin = async (userId) => {
  const { data } = await axiosClient.post(
    `/admin-pesantren/admins/${userId}/approve`
  );

  return data;
};

/** Tarik data pesantren & NIP terbaru dari MPJApps (snapshot lokal). */
export const syncPesantren = async () => {
  const { data } = await axiosClient.post("/admin-pesantren/sync");

  return data;
};
