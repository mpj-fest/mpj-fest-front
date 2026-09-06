import axiosClient from "@/lib/axios";

/** Cari pondok/pesantren via API publik MPJ (GET /pesantren?search=) */
export const searchPesantren = async (term) => {
  const response = await axiosClient.get("/pesantren", {
    params: { search: term },
  });

  return response.data?.data?.pesantren ?? [];
};
