import api from "@/lib/axios";

/** Master Data Super Admin: data vote & peserta transportasi lintas event. */
const bersihkan = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== "" && v !== null && v !== undefined
    )
  );

export const masterDataApi = {
  votes: async (params = {}) =>
    (await api.get("/panel/master-data/votes", { params: bersihkan(params) }))
      .data,

  votePurchases: async (params = {}) =>
    (
      await api.get("/panel/master-data/vote-purchases", {
        params: bersihkan(params),
      })
    ).data,

  transport: async (params = {}) =>
    (
      await api.get("/panel/master-data/transport", {
        params: bersihkan(params),
      })
    ).data,
};
