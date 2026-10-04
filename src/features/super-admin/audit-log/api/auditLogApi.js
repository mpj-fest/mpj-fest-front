import api from "@/lib/axios";

/** Jejak audit (activity_log) — khusus Super Admin. */
export const auditLogApi = {
  /**
   * @param {{q?: string, log_name?: string, from?: string, to?: string, page?: number, per_page?: number}} params
   */
  async list(params = {}) {
    const bersih = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined)
    );

    const { data } = await api.get("/admin/activity-log", { params: bersih });

    return data;
  },
};
