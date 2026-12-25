/**
 * Query yang sedang dipakai halaman tetapi tidak punya data karena sinyal
 * putus atau server bermasalah. Penolakan biasa (401, 403, 404, 422) punya
 * pesan sendiri di halamannya, jadi tidak dihitung.
 */
export const daftarGagalMuat = (queries) =>
  queries.filter((query) => {
    const { data, status, fetchStatus, error } = query.state;

    if (data !== undefined || !query.isActive()) return false;
    if (fetchStatus === "paused") return true;
    if (status !== "error" || fetchStatus === "fetching") return false;

    const kode = error?.response?.status;

    return kode === undefined || kode === 408 || kode === 429 || kode >= 500;
  });
