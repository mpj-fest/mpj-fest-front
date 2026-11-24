import axios from "axios";

const axiosClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "https://api-fest.mediapondokjatim.id/api/",
  timeout: 30000, // 30 detik
  headers: {
    Accept: "application/json",
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token");

    // Jangan menimpa header yang sudah disetel pemanggil (mis. token voting).
    if (token && !config.headers.Authorization) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  }
);

/*
 * Satu gerbang keluar untuk sesi yang benar-benar tidak valid.
 *
 * Dulu setiap respons 401 langsung menghapus token dan melempar pengguna ke
 * /login — termasuk 401 dari salah sandi, dari permintaan tanpa token, dan
 * dari permintaan serentak. Di panel super admin itu terasa seperti "logout
 * sendiri": beberapa permintaan berjalan bersamaan, satu di antaranya 401,
 * lalu seluruh sesi ikut dibuang.
 *
 * Sekarang:
 *  - hanya 401 pada permintaan yang memang membawa token yang dianggap sesi mati;
 *  - halaman login/register dan endpoint /auth/login dikecualikan;
 *  - pengalihan hanya sekali walau banyak permintaan gagal bersamaan.
 */
let sedangDialihkan = false;

function akhiriSesi() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  const jalur = window.location.pathname;

  const diHalamanAuth =
    jalur.startsWith("/login") ||
    jalur.startsWith("/register") ||
    jalur.startsWith("/klaim-akun");

  if (diHalamanAuth || sedangDialihkan) {
    return;
  }

  sedangDialihkan = true;
  window.location.href = "/login";
}

function permintaanTanpaToken(config) {
  const url = String(config?.url || "");

  return (
    url.includes("/auth/login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/password")
  );
}

/**
 * Permintaan voting publik memakai token voter Google, bukan sesi panel.
 * 401 di sini tidak boleh mengakhiri sesi pengurus.
 */
function permintaanVoting(config) {
  const url = String(config?.url || "");

  return url.includes("/voting/");
}

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const config = error.config;

    const punyaToken =
      Boolean(config?.headers?.Authorization) ||
      Boolean(localStorage.getItem("token"));

    if (status === 401 && punyaToken && !permintaanTanpaToken(config) && !permintaanVoting(config)) {
      akhiriSesi();
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
