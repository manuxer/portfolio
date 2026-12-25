import { lazy, Suspense, useEffect } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router";
import { MotionConfig } from "motion/react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NavProgress } from "@/components/NavProgress";
import { LightboxProvider } from "@/components/Lightbox";
import { SITE_URL } from "@/data/pages";
import { endIntro, introWillPlay } from "@/lib/intro";

// The first-load intro (GSAP) is its own chunk, fetched only when it will play.
const Intro = lazy(() =>
  import("@/intro/Intro").catch(() => {
    endIntro();
    return { default: () => null };
  }),
);

export function Layout() {
  const { pathname } = useLocation();

  // Phones share a page by its canonical address, so it follows the visitor from page to page.
  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = SITE_URL + pathname.replace(/(.)\/$/, "$1");
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <LightboxProvider>
        <a href="#main" className="skip-link btn btn-primary btn-sm">
          Skip to content
        </a>
        <NavProgress />
        <Navbar />
        <main id="main">
          <Outlet />
        </main>
        <Footer />
        <ScrollRestoration />
        {introWillPlay && (
          <Suspense fallback={null}>
            <Intro />
          </Suspense>
        )}
      </LightboxProvider>
    </MotionConfig>
  );
}
