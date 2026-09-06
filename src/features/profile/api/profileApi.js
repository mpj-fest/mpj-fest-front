import axiosClient from "@/lib/axios";

/** Perbarui informasi data diri (self-service) */
export const updateProfile = async (payload) => {
  const response = await axiosClient.put("/auth/profile", payload);

  return response.data;
};
