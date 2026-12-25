import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, createMemoryRouter, type RouteObject } from "react-router";
import { RouterProvider } from "react-router/dom";
import "@fontsource-variable/inter";
import "./styles/index.css";
import { Layout } from "@/components/Layout";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";

const routes: RouteObject[] = [
  {
    path: "/",
    Component: Layout,
    HydrateFallback: () => null,
    children: [
      { index: true, Component: Home },
      { path: "projects", lazy: () => import("@/pages/Projects") },
      { path: "projects/:id", lazy: () => import("@/pages/Project") },
      { path: "sandbox", lazy: () => import("@/pages/Sandbox") },
      { path: "about", lazy: () => import("@/pages/About") },
      { path: "resume", lazy: () => import("@/pages/Resume") },
      { path: "*", Component: NotFound },
    ],
  },
];

// `npm run build:embed` keeps routing in memory so the site works inside a
// host that owns the URL (e.g. a preview frame); the real site uses the URL.
// VITE_START_PATH opens such a preview on a given page (default: the home page).
const inMemory = import.meta.env.VITE_ROUTER === "memory";

// The router files scroll positions under each history entry's key. A page opened by its address has
// none yet and would be "default" like every other, so it would start as far down as the last one was
// left. A key of its own starts it at the top, and a reload still finds its place.
if (!inMemory && !history.state?.key) {
  history.replaceState({ ...history.state, key: Math.random().toString(36).slice(2, 10) }, "");
}

const router = inMemory
  ? createMemoryRouter(routes, { initialEntries: [import.meta.env.VITE_START_PATH || "/"] })
  : createBrowserRouter(routes, { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
