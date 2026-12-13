import { createContext, useContext } from "react";
import type { ImageSource } from "@/lib/image";

export interface LightboxItem {
  /** Unique across the page; ties a slide back to its thumbnail. */
  key: string;
  src: ImageSource;
  alt: string;
  /**
   * For an image with a transparent background. "cutout" sits straight on the page, with no
   * frame (photos, devices). "paper" has dark lines and text, so it gets a light panel wherever
   * what's behind it is dark: the dark theme and the viewer. Unset: an opaque image in a frame.
   */
  look?: "cutout" | "paper";
}

export interface LightboxContextValue {
  open: (items: LightboxItem[], index: number) => void;
  register: (key: string, el: HTMLElement | null) => void;
  hiddenKey: string | null;
}

export const LightboxContext = createContext<LightboxContextValue | null>(null);

export function useLightbox() {
  const ctx = useContext(LightboxContext);
  if (!ctx) throw new Error("useLightbox must be used inside <LightboxProvider>");
  return ctx;
}
