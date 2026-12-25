import { useRef } from "react";
import { Link } from "react-router";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { BackPill } from "@/components/BackPill";
import { CountUp } from "@/components/CountUp";
import { Img } from "@/components/Img";
import { HERO_SIZES, mediaTransitionName, preloadImage, type ImageSource } from "@/lib/image";
import { Reveal, Stagger, StaggerItem } from "@/components/Reveal";
import type { AcceptanceLevel, ProjectSummary } from "@/data/types";
import { useSpecular } from "@/hooks/useSpecular";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";

/* ───────────────────────── hero ───────────────────────── */

/**
 * Inset hero media. It carries the same view-transition name as the project
 * card, so the card image grows into it, then parallaxes as you scroll.
 */
export function CaseHero({
  id,
  image,
  alt,
  logo = false,
  className,
  imgClassName,
}: {
  id: number;
  image: ImageSource;
  alt: string;
  /** Shown whole, on white, in a lower frame. */
  logo?: boolean;
  className?: string;
  /** Added to the image, e.g. to keep the key part in view on narrow screens. */
  imgClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);

  return (
    <div className="container-x pt-[92px] md:pt-28">
      <div ref={ref} className="relative">
        <div
          className={cn(
            "card-media",
            logo ? "h-[34vh] min-h-[250px] bg-white md:h-[50vh]" : "h-[52vh] min-h-[320px] md:h-[66vh]",
            className,
          )}
          style={{ viewTransitionName: mediaTransitionName(id) }}
        >
          <motion.div className="absolute inset-0" style={{ scale, y }}>
            <Img
              src={image}
              alt={alt}
              sizes={HERO_SIZES}
              priority
              className={cn("h-full w-full", logo ? "object-contain" : "object-cover", imgClassName)}
            />
          </motion.div>
        </div>
        <BackPill className="absolute left-4 top-4 md:left-6 md:top-6" />
      </div>
    </div>
  );
}

/* ───────────────────────── header ───────────────────────── */

/** Label, value and an optional detail line under the value. */
export function MetaCard({ items }: { items: Array<[label: string, value: string, detail?: string]> }) {
  const onPointerMove = useSpecular<HTMLDListElement>();
  return (
    <dl onPointerMove={onPointerMove} className="glass glass-rim specular rounded-[28px] px-7 py-3">
      {items.map(([label, value, detail], i) => (
        <div key={label} className={cn("py-4", i > 0 && "hairline-t")}>
          <dt className="t-label">{label}</dt>
          <dd className="mt-1.5 text-[1.06rem] font-semibold leading-snug tracking-[-0.018em] text-fg">
            {value}
            {detail && <span className="mt-0.5 block text-[0.92rem] font-normal tracking-normal text-fg-2">{detail}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ───────────────────────── research ───────────────────────── */

const toneColor: Record<AcceptanceLevel["tone"], string> = {
  positive: "var(--positive)",
  neutral: "var(--neutral)",
  negative: "var(--negative)",
};

/** One bar, its segments growing in turn: the whole split at a glance. */
export function AcceptanceBar({
  levels,
  className,
}: {
  levels: Array<Pick<AcceptanceLevel, "label" | "percentage" | "tone">>;
  className?: string;
}) {
  return (
    <div className={cn("flex h-3.5 w-full gap-1.5", className)} role="img" aria-label={levels.map((l) => `${l.label} ${l.percentage}%`).join(", ")}>
      {levels.map((l, i) => (
        <motion.span
          key={l.label}
          className="h-full origin-left rounded-full"
          style={{ flexBasis: `${l.percentage}%`, background: toneColor[l.tone] }}
          initial={{ scaleX: 0, opacity: 0.4 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 1.1, ease: ease.out, delay: 0.15 + i * 0.18 }}
        />
      ))}
    </div>
  );
}

/** The split in words, a coloured dot for each segment of the bar. */
export function AcceptanceLegend({ levels }: { levels: Array<Pick<AcceptanceLevel, "label" | "percentage" | "tone">> }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[0.92rem] text-fg-2">
      {levels.map((l) => (
        <li key={l.label} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: toneColor[l.tone] }} />
          <span>
            <span className="font-semibold tabular-nums text-fg">{l.percentage}%</span> {l.label}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The split as a bar, then a card for each group: its share, what it was like and what people said. */
export function Acceptance({ levels }: { levels: AcceptanceLevel[] }) {
  return (
    <div>
      <AcceptanceBar levels={levels} />
      <Stagger className="mt-8 grid gap-5 md:grid-cols-3">
        {levels.map((l) => (
          <StaggerItem key={l.label} className="h-full">
            <div className="glass glass-soft glass-rim h-full rounded-[26px] p-7">
              <CountUp
                value={l.percentage}
                suffix="%"
                className="font-[family-name:var(--font-display)] text-[3.2rem] font-semibold leading-none tracking-[-0.045em] tabular-nums"
              />
              <span className="mt-4 block h-1 w-10 rounded-full" style={{ background: toneColor[l.tone] }} />
              <h4 className="mt-4 text-[1.1rem] font-semibold tracking-[-0.02em] text-fg">{l.label}</h4>
              <p className="mt-2 text-[0.97rem] leading-relaxed text-fg-2">{l.characteristics}</p>
              <p className="mt-4 text-[0.92rem] italic leading-relaxed text-fg-3">“{l.feedback}”</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}

/* ───────────────────────── outcome ───────────────────────── */

export function CheckBadge() {
  return (
    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--positive)_14%,transparent)] text-[var(--positive)]">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: ease.out, delay: 0.3 }}
        />
      </svg>
    </span>
  );
}

export function KeyFeatures({ features }: { features: string[] }) {
  return (
    <Stagger as="ul" className="grid gap-x-10 gap-y-5 md:grid-cols-2" stagger={0.05}>
      {features.map((f) => (
        <StaggerItem as="li" key={f} className="flex items-start gap-4">
          <CheckBadge />
          <span className="text-[1.08rem] font-medium leading-snug text-fg">{f}</span>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export function TechChips({ items }: { items: string[] }) {
  return (
    <Stagger className="flex flex-wrap gap-3" stagger={0.04}>
      {items.map((t) => (
        <StaggerItem key={t}>
          <span className="chip glass glass-soft transition-transform duration-500 ease-[var(--ease-spring)] hover:-translate-y-0.5">
            {t}
          </span>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/* ───────────────────────── next project ───────────────────────── */

export function NextProject({ next }: { next: ProjectSummary }) {
  const warm = () => void preloadImage(next.image, HERO_SIZES);

  return (
    <section className="section pb-0" data-dock-end>
      <div className="container-x">
        <Reveal blur={false} y={40}>
          <Link
            to={`/projects/${next.id}`}
            viewTransition
            className="group relative block rounded-[30px] outline-offset-[6px]"
            onPointerEnter={warm}
            onFocus={warm}
            onTouchStart={warm}
          >
            <div
              className={cn("card-media aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]", next.logo && "bg-white")}
              style={{ viewTransitionName: mediaTransitionName(next.id), backgroundColor: next.whole }}
            >
              {/* A logo or a word stays whole, in the space above the caption. */}
              <Img
                src={next.image}
                alt=""
                sizes={HERO_SIZES}
                className={cn(
                  "w-full",
                  next.logo ? "h-[70%] object-contain" : "h-full object-cover",
                  next.whole && "max-sm:h-[70%] max-sm:scale-[1.2] max-sm:object-contain",
                )}
              />
            </div>
            {/* Frosted caption: the artwork stays visible but never fights the type. */}
            <div className="glass glass-rim absolute inset-x-3 bottom-3 flex flex-col gap-5 rounded-[22px] p-5 text-white [--glass-bg:rgb(12_12_14/0.66)] [--glass-blur:28px] [--glass-highlight:rgb(255_255_255/0.22)] [--glass-stroke:rgb(255_255_255/0.16)] sm:flex-row sm:items-center sm:justify-between md:inset-x-5 md:bottom-5 md:p-7">
              <div className="min-w-0">
                <p className="t-label !text-white/80">Next project</p>
                <h2 className="mt-1.5 text-[clamp(1.35rem,1rem+1.6vw,2.25rem)] font-semibold leading-tight tracking-[-0.03em] text-white">
                  {next.title}
                </h2>
              </div>
              <span className="btn btn-sm shrink-0 self-start bg-white text-[#1d1d1f] sm:self-auto dark:bg-[var(--btn-bg)] dark:text-[var(--btn-fg)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.22)]">
                View project <ArrowRight size={16} className="nudge-x" />
              </span>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
