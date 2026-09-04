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
  } = useCurrentUser();

  useEffect(() => {
    if (isSuccess && data?.data) {
      setUser(data.data);
    }

    if (isError) {
      logout();
    }
  }, [
    data,
    isSuccess,
    isError,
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