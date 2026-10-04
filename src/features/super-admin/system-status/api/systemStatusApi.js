import api from "@/lib/axios";

// Status server & aplikasi produksi (khusus Super Admin)
export const systemStatusApi = {
  // GET /admin/system-status
  async show() {
    const { data } = await api.get("/admin/system-status");
    return data;
  },
};
