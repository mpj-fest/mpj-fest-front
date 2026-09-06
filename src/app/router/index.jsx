import { createBrowserRouter } from "react-router-dom";

import { routes } from "./routes";
import RouteError from "@/components/shared/RouteError";

export const router = createBrowserRouter([
  {
    // Error boundary global: setiap error render pada rute ditampilkan
    // sebagai layar ramah (RouteError), bukan stack/blank bawaan React Router.
    errorElement: <RouteError />,
    children: routes,
  },
]);
