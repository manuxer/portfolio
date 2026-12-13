/**
 * Building blocks shared by the long-form case studies (ALICE's CaseStory, the AtoZ page):
 * section headings, labelled cards, comparison tables and images that open in the lightbox.
 */
import type { ReactNode } from "react";
import { Maximize2 } from "lucide-react";
import { Img } from "@/components/Img";
import { useLightbox, type LightboxItem } from "@/components/lightbox-context";
import { Reveal } from "@/components/Reveal";
import type { Labelled } from "@/data/types";
import { useSpecular } from "@/hooks/useSpecular";
import { cn } from "@/lib/cn";

/** A section's heading: an optional eyebrow, the title and an optional lead paragraph. */
export function Heading({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      {eyebrow && (
        <Reveal>
          <p className="t-label">{eyebrow}</p>
        </Reveal>
      )}
      <Reveal delay={0.05}>
        <h2 className={cn("t-title", eyebrow && "mt-3")}>{title}</h2>
      </Reveal>
      {children && (
        <Reveal delay={0.1}>
          <p className="t-lead mt-5">{children}</p>
        </Reveal>
      )}
    </div>
  );
}

/** A heading inside a section: an optional eyebrow, an h3 and a short paragraph. */
export function SubHead({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      {eyebrow && (
        <Reveal>
          <p className="t-label">{eyebrow}</p>
        </Reveal>
      )}
      <Reveal delay={0.05}>
        <h3 className={cn("t-subtitle", eyebrow && "mt-3")}>{title}</h3>
      </Reveal>
      {children && (
        <Reveal delay={0.1}>
          <p className="t-body mt-3">{children}</p>
        </Reveal>
      )}
    </div>
  );
}

/** A titled block inside a section. */
export function SubBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-16 md:mt-20">
      <Reveal>
        <h3 className="t-subtitle">{title}</h3>
      </Reveal>
      <div className="mt-6">{children}</div>
    </div>
  );
}

export function SummaryCard({ item, soft = false }: { item: Labelled; soft?: boolean }) {
  const onPointerMove = useSpecular<HTMLDivElement>();
  return (
    <div
      onPointerMove={onPointerMove}
      className={cn("glass glass-rim specular h-full rounded-[28px] p-7", soft && "glass-soft rounded-[26px]")}
    >
      <p className="t-label">{item.label}</p>
      <p className="mt-3 text-[1.06rem] font-medium leading-snug tracking-[-0.016em] text-fg">{item.text}</p>
    </div>
  );
}

/**
 * One image of a group that opens in the lightbox (which pages through the group). `plain`
 * drops the framed card, for images with their own shape, such as phone screens.
 */
export function ZoomImage({
  group,
  index,
  sizes,
  label = "image",
  plain = false,
  className,
  imgClassName,
}: {
  group: LightboxItem[];
  index: number;
  sizes: string;
  /** What the image is, for the button's name: "Expand screen 2 of 4: …". */
  label?: string;
  plain?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  const { open, register, hiddenKey } = useLightbox();
  const item = group[index];
  const framed = !plain && !item.look;
  return (
    <button
      type="button"
      ref={(el) => {
        register(item.key, el);
        return () => register(item.key, null);
      }}
      onClick={() => open(group, index)}
      className={cn(
        "gallery-item group",
        framed ? "media-frame" : "relative",
        // Dark lines and text need their light panel on the dark theme; the viewer pads it the same.
        item.look === "paper" && "rounded-[22px] dark:bg-[#f5f5f7] dark:p-[3%]",
        className,
      )}
      style={{ visibility: hiddenKey === item.key ? "hidden" : undefined }}
      aria-label={`Expand ${label} ${index + 1} of ${group.length}: ${item.alt}`}
    >
      <Img src={item.src} alt={item.alt} sizes={sizes} className={cn("block h-auto w-full", imgClassName)} />
      <span className="hover-chip glass glass-soft absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-fg">
        <Maximize2 size={15} strokeWidth={2} />
      </span>
    </button>
  );
}

/** On phones each cell is preceded by its column's name (from data-label), styled like t-label. */
const CELL_LABEL =
  "max-md:before:mb-1 max-md:before:block max-md:before:text-[0.72rem] max-md:before:font-semibold max-md:before:uppercase max-md:before:tracking-[0.08em] max-md:before:text-fg-3 max-md:before:content-[attr(data-label)]";

/** A two-column comparison as a real table; on phones each row stacks, its column named above it. */
export function Pairs({ head, rows, className }: { head: [string, string]; rows: Array<[string, string]>; className?: string }) {
  return (
    <Reveal blur={false} className={className}>
      <div className="glass glass-rim overflow-hidden rounded-[24px]">
        <table className="w-full border-collapse text-left">
          <thead className="max-md:sr-only">
            <tr>
              {head.map((h) => (
                <th key={h} scope="col" className="t-label w-1/2 px-6 pb-3 pt-5 font-semibold md:px-7">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([a, b], i) => (
              <tr key={a} className={cn("hairline-t max-md:block max-md:px-6 max-md:py-5", i === 0 && "max-md:border-t-0")}>
                <td
                  data-label={head[0]}
                  className={cn("align-top leading-relaxed text-fg-2 max-md:block md:px-7 md:py-4", CELL_LABEL)}
                >
                  {a}
                </td>
                <td
                  data-label={head[1]}
                  className={cn("align-top font-medium leading-relaxed text-fg max-md:mt-3 max-md:block md:px-7 md:py-4", CELL_LABEL)}
                >
                  {b}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  );
}
