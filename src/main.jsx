import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { Toaster } from "sonner";

import "@fontsource-variable/geist";
import "./index.css";

import { router } from "./app/router";
import PageLoader from "./components/shared/PageLoader";
import AuthInitializer from "@/features/auth/components/AuthInitializer";
import DataGagalMuat from "@/components/shared/DataGagalMuat";
import AppErrorBoundary from "@/components/shared/AppErrorBoundary";
import { useAuthStore } from "@/app/store/authStore";
import { watchBuild } from "./app/buildWatcher";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data query bertahan 30 menit di cache — navigasi balik jadi instan
      // (data tetap di-refetch di background karena staleTime default 0)
      gcTime: 30 * 60 * 1000,
    },
  },
});

// Data akun sebelumnya tidak boleh tampil untuk akun berikutnya di perangkat
// yang sama, jadi cache dikosongkan setiap kali token berganti.
useAuthStore.subscribe((state, sebelumnya) => {
  if (state.token !== sebelumnya.token) queryClient.clear();
});

function AppLoader() {
  // Tanpa delay buatan — router langsung dirender.
  // Splash tunggal hanya dari AuthInitializer/ProtectedRoute (gate auth),
  // PageLoader hanya fallback saat chunk halaman diunduh (Suspense).
  return (
    <AppErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <RouterProvider router={router} />
      </Suspense>
    </AppErrorBoundary>
  );
}
window.onerror = function (
  message,
  source,
  lineno,
  colno,
  error
) {
  console.error(
    "GLOBAL ERROR:",
    error
  );
};

window.onunhandledrejection =
  function (event) {
    console.error(
      "PROMISE ERROR:",
      event.reason
    );
  };

watchBuild();

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthInitializer>
        <AppLoader />
      </AuthInitializer>

      <DataGagalMuat />

      <Toaster
        position="top-right"
        richColors
      />
    </QueryClientProvider>
  </React.StrictMode>
);