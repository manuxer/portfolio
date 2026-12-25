import { useMemo } from "react";
import { Maximize2 } from "lucide-react";
import { Img } from "@/components/Img";
import { Reveal } from "@/components/Reveal";
import { useLightbox, type LightboxItem } from "@/components/lightbox-context";
import type { GalleryImage } from "@/data/types";
import { cn } from "@/lib/cn";

interface GalleryProps {
  /** Unique per page — scopes thumbnail keys. */
  id: string;
  images: GalleryImage[];
  /** Pairs keep the images' order, row by row; columns pack pictures of any shape. */
  layout: "pairs" | "columns";
  className?: string;
}

const WIDE_SIZES = "(min-width: 1200px) 1112px, 94vw";
const PAIR_SIZES = "(min-width: 1200px) 544px, (min-width: 768px) 46vw, 92vw";
const COLUMN_SIZES = "(min-width: 1024px) 360px, (min-width: 640px) 46vw, 92vw";

export function Gallery({ id, images, layout, className }: GalleryProps) {
  const { open, register, hiddenKey } = useLightbox();
  const pairs = layout === "pairs";
  const items: LightboxItem[] = useMemo(
    () => images.map((img, i) => ({ key: `${id}-${i}`, src: img.src, alt: img.alt, look: img.panel && "paper" })),
    [id, images],
  );

  return (
    <div
      className={cn(
        pairs ? "grid items-start gap-5 md:grid-cols-2 md:gap-6" : "columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5",
        className,
      )}
    >
      {items.map((item, i) => {
        const { wide, panel } = images[i];
        return (
          <Reveal key={item.key} blur={false} y={28} className={pairs ? cn(wide && "md:col-span-2") : "break-inside-avoid"}>
            <button
              type="button"
              ref={(el) => {
                register(item.key, el);
                return () => register(item.key, null);
              }}
              onClick={() => open(items, i)}
              className={cn("gallery-item group media-frame", panel && "!grid place-items-center !bg-white")}
              style={{ visibility: hiddenKey === item.key ? "hidden" : undefined, aspectRatio: panel?.ratio }}
              aria-label={`Expand image ${i + 1} of ${items.length}: ${item.alt}`}
            >
              <Img
                src={item.src}
                alt={item.alt}
                sizes={!pairs ? COLUMN_SIZES : wide ? WIDE_SIZES : PAIR_SIZES}
                className={cn("block h-auto", !panel && "w-full")}
                style={panel && { width: `${(panel.fill ?? 1) * 100}%` }}
              />
              <span className="hover-chip glass glass-soft absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-fg">
                <Maximize2 size={16} strokeWidth={2} />
              </span>
            </button>
          </Reveal>
        );
      })}
    </div>
  );
}
