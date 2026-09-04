import { create } from "zustand";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

export const useAuthStore =
  create((set) => ({
    // Hydrasi dari localStorage agar boot instan
    // (tanpa menunggu /auth/me — diverifikasi ulang di background oleh AuthInitializer)
    user: getStoredUser(),

    token:
      localStorage.getItem("token"),

    setUser: (user) => {
      if (user) {
        localStorage.setItem(
          "user",
          JSON.stringify(user)
        );
      } else {
        localStorage.removeItem("user");
      }

      set({ user });
    },

    login: (user, token) => {
      localStorage.setItem(
        "token",
        token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      set({
        user,
        token,
      });
    },

    logout: () => {
      localStorage.removeItem(
        "token"
      );

      localStorage.removeItem(
        "user"
      );

      set({
        user: null,
        token: null,
      });
    },
  }));
