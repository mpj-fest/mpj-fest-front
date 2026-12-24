import api from "@/lib/axios";

/** Master Data Super Admin: data vote, transportasi, dan keuangan lintas event. */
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

  finance: async (params = {}) =>
    (
      await api.get("/panel/master-data/finance", {
        params: bersihkan(params),
      })
    ).data,

  financeRefunds: async (params = {}) =>
    (
      await api.get("/panel/master-data/finance/refunds", {
        params: bersihkan(params),
      })
    ).data,

  financeOpenings: async () =>
    (await api.get("/panel/master-data/finance/openings")).data,

  simpanOpening: async (payload) =>
    (await api.post("/panel/master-data/finance/openings", payload)).data,

  hapusOpening: async (id) =>
    (await api.delete(`/panel/master-data/finance/openings/${id}`)).data,
};
