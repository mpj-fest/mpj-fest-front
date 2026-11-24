import { useEffect } from "react";

import SplashScreen from "@/components/shared/SplashScreen";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useAuthStore } from "@/app/store/authStore";

export default function AuthInitializer({
  children,
}) {
  const token = useAuthStore(
    (state) => state.token
  );

  const user = useAuthStore(
    (state) => state.user
  );

  const setUser = useAuthStore(
    (state) => state.setUser
  );

  const logout = useAuthStore(
    (state) => state.logout
  );

  const {
    data,
    isLoading,
    isSuccess,
    isError,
    error,
  } = useCurrentUser();

  useEffect(() => {
    if (isSuccess && data?.data) {
      setUser(data.data);
    }

    if (!isError) {
      return;
    }

    /*
     * Hanya 401 yang berarti sesi benar-benar mati (token dicabut/kedaluwarsa).
     *
     * Dulu SEMUA kegagalan /auth/me — server 500, timeout, jaringan pesantren
     * putus, atau 429 saat ramai — ikut memanggil logout(), sehingga pengguna
     * terlempar ke halaman login padahal tokennya masih sah. Sekarang kegagalan
     * sementara cukup diabaikan: pengguna tetap memakai data tersimpan dan
     * permintaan berikutnya mencoba lagi.
     */
    const status = error?.response?.status;

    if (status === 401) {
      logout();
    }
  }, [
    data,
    isSuccess,
    isError,
    error,
    setUser,
    logout,
  ]);

  // Splash hanya saat TIDAK ada user tersimpan (fresh load).
  // Jika user sudah ter-hydrasi dari localStorage, langsung render —
  // validasi token tetap berjalan di background.
  if (token && isLoading && !user) {
    return <SplashScreen />;
  }

  return children;
}
