/**
 * Still shots for the project reels: pictures that move a little, so a scene without a video still
 * plays. Each one is sized to the box the player gives it, and most follow the scene's caption
 * (`active` is the caption line that's showing).
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion } from "motion/react";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { Img } from "@/components/Img";
import { cn } from "@/lib/cn";
import type { ImageSource } from "@/lib/image";
import { ease } from "@/lib/motion";
import { fit, ratioOf, type Box, type Figure } from "./reel";

/** How a picture sits on the stage: cut out along its own shape, or as a card with rounded corners. */
const LOOK = {
  cutout: "[filter:drop-shadow(0_0_1px_rgb(255_255_255/0.45))_drop-shadow(0_24px_30px_rgb(0_0_0/0.55))]",
  card: "rounded-[10px] shadow-[0_24px_50px_-20px_rgb(0_0_0/0.8)]",
} as const;

type Look = keyof typeof LOOK;

const display = "font-[family-name:var(--font-display)] font-semibold tracking-[-0.045em] tabular-nums";

/** The window title bar used for desktop screens. */
export function TitleBar({ height }: { height: number }) {
  return (
    <div className="flex items-center gap-1.5 bg-[#2b2b2e] px-3" style={{ height }} aria-hidden="true">
      <span className="h-2 w-2 rounded-full bg-white/25" />
      <span className="h-2 w-2 rounded-full bg-white/25" />
      <span className="h-2 w-2 rounded-full bg-white/25" />
    </div>
  );
}

/** Keeps text-heavy content inside the box: laid out at up to `width`, and scaled down if it's too tall. */
export function Fit({ box, width, children, className }: { box: Box; width: number; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const w = Math.min(box.w, width);
  const scale = height > box.h ? box.h / height : 1;
  // The outer box takes the scaled size, so the stage centres what you see.
  return (
    <div style={{ width: w * scale, height: height ? height * scale : undefined }}>
      <div
        ref={ref}
        className={className}
        style={{ width: w, transform: scale < 1 ? `scale(${scale})` : undefined, transformOrigin: "0 0" }}
      >
        {children}
      </div>
    </div>
  );
}

/* ───────────────────────── pictures ───────────────────────── */

/**
 * The case study's hero, easing out of a slow zoom. In a tall space it's cropped square around
 * `focus`, unless `crop` is off (for a picture that has to stay whole, like a logo).
 */
export function HeroShot({
  src,
  alt,
  focus = "50% 50%",
  crop = true,
  box,
  reduced,
}: {
  src: ImageSource;
  alt: string;
  focus?: string;
  crop?: boolean;
  box: Box;
  reduced: boolean;
}) {
  const ratio = ratioOf(src, 1.6);
  const portrait = crop && box.h > box.w * 1.2;
  const size = fit(box, portrait ? 1 : ratio);
  return (
    <div
      className="overflow-hidden rounded-[18px] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-white/10"
      style={{ width: size.w, height: size.h }}
    >
      <motion.div
        className="h-full w-full"
        initial={{ scale: reduced ? 1 : 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 6, ease: ease.out }}
      >
        <Img
          src={src}
          alt={alt}
          sizes={`${Math.ceil(size.h * ratio)}px`}
          className="h-full w-full object-cover"
          style={portrait ? { objectPosition: focus } : undefined}
        />
      </motion.div>
    </div>
  );
}

/** One picture that rises into place, with an optional coloured glow behind it. */
export function Rise({
  src,
  alt,
  box,
  reduced,
  look = "cutout",
  glow,
  maxH = 600,
}: {
  src: ImageSource;
  alt: string;
  box: Box;
  reduced: boolean;
  look?: Look;
  /** A colour such as rgb(76 217 100 / 0.35). */
  glow?: string;
  maxH?: number;
}) {
  const ratio = ratioOf(src);
  let h = Math.min(box.h * 0.96, maxH);
  let w = h * ratio;
  if (w > box.w * 0.96) {
    w = box.w * 0.96;
    h = w / ratio;
  }
  return (
    <div className="relative grid place-items-center" style={{ width: w, height: h }}>
      {glow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-25%] rounded-full opacity-60 blur-3xl"
          style={{ background: `radial-gradient(closest-side, ${glow}, transparent)` }}
        />
      )}
      <motion.div
        className="relative h-full w-full"
        initial={{ y: reduced ? 0 : 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: ease.out, delay: 0.1 }}
      >
        <Img src={src} alt={alt} sizes={`${Math.ceil(w)}px`} className={cn("h-full w-full object-contain", LOOK[look])} />
      </motion.div>
    </div>
  );
}

export interface StripItem {
  src: ImageSource;
  alt: string;
  /** Width over height, if the picture's own isn't right. */
  ratio?: number;
  /** Sized by width, like an email or a laptop, instead of by height like a phone. */
  wide?: boolean;
  look?: Look;
}

/** Pictures in a row; the one the caption names slides to the middle. */
export function Strip({ items, active, box, reduced }: { items: StripItem[]; active: number; box: Box; reduced: boolean }) {
  const tallH = Math.min(box.h * 0.94, 560);
  const wideW = Math.min(tallH * 0.97, box.w * 0.86);
  const gap = Math.max(14, tallH * 0.055);
  const sizes = items.map((u) => {
    const ratio = u.ratio ?? ratioOf(u.src);
    if (u.wide) return { w: wideW, h: wideW / ratio };
    const w = Math.min(tallH * ratio, box.w * 0.86);
    return { w, h: w / ratio };
  });
  const lefts = sizes.map((_, i) => sizes.slice(0, i).reduce((sum, s) => sum + s.w + gap, 0));
  const center = lefts[active] + sizes[active].w / 2;

  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute left-0 top-0 h-full"
        initial={false}
        animate={{ x: box.w / 2 - center }}
        transition={reduced ? { duration: 0 } : { duration: 0.75, ease: ease.inOut }}
      >
        {items.map((u, i) => {
          const s = sizes[i];
          return (
            <motion.div
              key={u.alt}
              className="absolute"
              style={{ left: lefts[i], top: (box.h - s.h) / 2, width: s.w, height: s.h }}
              initial={false}
              animate={{ opacity: i === active ? 1 : 0.35, scale: i === active ? 1 : 0.88 }}
              transition={reduced ? { duration: 0 } : { duration: 0.6, ease: ease.out }}
            >
              <Img
                src={u.src}
                alt={u.alt}
                sizes={`${Math.ceil(s.w)}px`}
                className={cn("h-full w-full object-contain", LOOK[u.look ?? (u.wide ? "card" : "cutout")])}
              />
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

export interface ScreenItem {
  src: ImageSource;
  alt: string;
}

/**
 * Screens of one flow, shown one at a time like taps through an app: in a phone (`bezel`), or as
 * cut-out screens. The screen the caption names slides in from the right (`push`), rises like a
 * new chat message (`rise`) or fades in (`fade`).
 */
export function Screens({
  screens,
  active,
  box,
  reduced,
  frame = "cutout",
  enter = "push",
  maxH = 600,
}: {
  screens: ScreenItem[];
  active: number;
  box: Box;
  reduced: boolean;
  frame?: "bezel" | "cutout";
  enter?: "push" | "rise" | "fade";
  maxH?: number;
}) {
  const ratio = ratioOf(screens[0].src, 0.46);
  const bezel = frame === "bezel" ? 7 : 0;
  let h = Math.min(box.h * (bezel ? 1 : 0.96), maxH) - bezel * 2;
  let w = h * ratio;
  if (w + bezel * 2 > box.w * 0.96) {
    w = box.w * 0.96 - bezel * 2;
    h = w / ratio;
  }
  const radius = Math.round((w + bezel * 2) * 0.13);
  const shift = enter === "push" ? { x: w * 0.22, y: 0 } : enter === "rise" ? { x: 0, y: 28 } : { x: 0, y: 0 };

  const layers = screens.map((s, i) => {
    const offset = i - active;
    return (
      <motion.div
        key={s.alt}
        className="absolute inset-0"
        initial={false}
        animate={
          offset === 0
            ? { opacity: 1, x: 0, y: 0 }
            : offset < 0
              ? { opacity: 0, x: -shift.x * 0.4, y: -shift.y * 0.4 }
              : { opacity: 0, x: shift.x, y: shift.y }
        }
        transition={reduced ? { duration: 0 } : { duration: 0.7, ease: ease.out }}
        aria-hidden={offset !== 0}
      >
        <Img
          src={s.src}
          alt={s.alt}
          sizes={`${Math.ceil(w)}px`}
          className={cn("h-full w-full", bezel ? "object-cover object-top" : cn("object-contain", LOOK.cutout))}
        />
      </motion.div>
    );
  });

  if (!bezel) return <div className="relative" style={{ width: w, height: h }}>{layers}</div>;
  return (
    <div
      className="bg-[#1c1c1e] shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/15"
      style={{ width: w + bezel * 2, height: h + bezel * 2, padding: bezel, borderRadius: radius }}
    >
      <div className="relative h-full w-full overflow-hidden bg-white" style={{ borderRadius: radius - bezel }}>
        {layers}
      </div>
    </div>
  );
}

export interface WindowScreen {
  src: ImageSource;
  alt: string;
  /** Where the picture is cropped from, as a CSS position. The top by default. */
  focus?: string;
  /** Moves in on a part of the screen once it's showing: scale, around a point in percent. */
  zoom?: { scale: number; x: number; y: number };
}

/** Desktop screens in a window that change in place, and can move in on a detail. */
export function Window({
  screens,
  active,
  ratio,
  box,
  reduced,
}: {
  screens: WindowScreen[];
  active: number;
  /** The window's shape, width over height; pictures are cropped to it. */
  ratio: number;
  box: Box;
  reduced: boolean;
}) {
  const bar = 22;
  const w = Math.floor(Math.min(box.w, (box.h - bar) * ratio));
  const h = Math.floor(w / ratio);
  return (
    <div
      className="overflow-hidden rounded-[12px] bg-white shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/15"
      style={{ width: w, height: h + bar }}
    >
      <TitleBar height={bar} />
      <div className="relative overflow-hidden" style={{ height: h }}>
        {screens.map((s, i) => (
          <motion.div
            key={s.alt}
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: i === active ? 1 : 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.6, ease: ease.out }}
            aria-hidden={i !== active}
          >
            <motion.div
              className="h-full w-full"
              style={{ transformOrigin: s.zoom ? `${s.zoom.x}% ${s.zoom.y}%` : "50% 50%" }}
              initial={false}
              animate={{ scale: i === active && s.zoom && !reduced ? s.zoom.scale : 1 }}
              transition={{ duration: 1.6, ease: ease.inOut, delay: i === active ? 0.5 : 0 }}
            >
              <Img
                src={s.src}
                alt={s.alt}
                sizes={`${Math.ceil(w * (s.zoom?.scale ?? 1))}px`}
                className="h-full w-full object-cover"
                style={{ objectPosition: s.focus ?? "50% 0%" }}
              />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/**
 * A desktop screen with numbered markers, which come in one caption line at a time. The current
 * one is named next to its marker, and the screen moves in a little towards it.
 */
export function Spotlight({
  src,
  alt,
  points,
  active,
  box,
  reduced,
}: {
  src: ImageSource;
  alt: string;
  points: Array<{ title: string; x: number; y: number; zoom?: number }>;
  active: number;
  box: Box;
  reduced: boolean;
}) {
  const ratio = ratioOf(src, 1.5);
  const bar = 22;
  const w = Math.floor(Math.min(box.w, (box.h - bar) * ratio));
  const h = Math.floor(w / ratio);
  const current = points[active];
  return (
    <div
      className="overflow-hidden rounded-[12px] bg-white shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/15"
      style={{ width: w, height: h + bar }}
    >
      <TitleBar height={bar} />
      <div className="relative overflow-hidden" style={{ height: h }}>
        <motion.div
          className="relative h-full w-full"
          initial={false}
          animate={{
            scale: reduced ? 1 : (current?.zoom ?? 1),
            originX: (current?.x ?? 50) / 100,
            originY: (current?.y ?? 50) / 100,
          }}
          transition={{ duration: 1.2, ease: ease.inOut }}
        >
          <Img src={src} alt={alt} sizes={`${Math.ceil(w * 1.5)}px`} className="h-full w-full object-cover" />
          {points.map((p, i) => (
            <motion.span
              key={p.title}
              aria-hidden="true"
              className="absolute"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              initial={false}
              animate={{ opacity: i <= active ? 1 : 0, scale: i <= active ? 1 : 0.4 }}
              transition={reduced ? { duration: 0 } : { duration: 0.45, ease: ease.out, delay: i === active ? 0.35 : 0 }}
            >
              <span className="absolute left-0 top-0 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center">
                {i === active && !reduced && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-[#1768c9]"
                    initial={{ scale: 1, opacity: 0.55 }}
                    animate={{ scale: 2.1, opacity: 0 }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <span
                  className={cn(
                    "relative grid h-7 w-7 place-items-center rounded-full text-[0.8rem] font-semibold text-white ring-2 ring-white transition-colors duration-500",
                    i === active ? "bg-[#1768c9]" : "bg-[#1768c9]/60",
                  )}
                >
                  {i + 1}
                </span>
              </span>
              {i === active && (
                <motion.span
                  className={cn(
                    "absolute top-0 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#0b0b0d]/85 px-2.5 py-1 text-[0.78rem] font-semibold text-white",
                    p.x > 62 ? "right-5" : "left-5",
                  )}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: reduced ? 0 : 0.6 }}
                >
                  {p.title}
                </motion.span>
              )}
            </motion.span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/* ───────────────────────── numbers and words ───────────────────────── */

/** Big numbers that rise in one after another: a grid for an even count, rows for an odd one. */
export function Figures({ items, reduced }: { items: Figure[]; reduced: boolean }) {
  const delay = (i: number) => 0.25 + i * 0.5;
  const rise = (i: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: ease.out, delay: delay(i) },
  });
  const value = (f: Figure, i: number) => (
    <>
      {f.text ?? <Tally figure={f} delay={delay(i)} reduced={reduced} />}
      {f.unit && <span className="ml-1 text-[0.45em] tracking-[-0.02em]">{f.unit}</span>}
    </>
  );

  if (items.length % 2 === 1) {
    return (
      <div className="grid w-full max-w-[600px] grid-cols-[auto_minmax(0,1fr)] gap-x-5 sm:gap-x-8">
        {items.map((f, i) => (
          <motion.div
            key={f.label}
            className="col-span-2 grid grid-cols-subgrid items-baseline border-t border-white/15 py-4 sm:py-6"
            {...rise(i)}
          >
            <p className={cn(display, "text-[2.1rem] leading-none sm:text-[2.8rem] lg:text-[3.2rem]")}>{value(f, i)}</p>
            <p className="text-[0.9rem] leading-snug text-white/65 sm:text-[1rem]">{f.label}</p>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid w-full max-w-[600px] grid-cols-2 gap-x-5 gap-y-6 sm:gap-x-10 sm:gap-y-10">
      {items.map((f, i) => (
        <motion.div key={f.label} className="border-t border-white/15 pt-3 sm:pt-4" {...rise(i)}>
          <p className={cn(display, "text-[2.1rem] leading-none sm:text-[3rem] lg:text-[3.4rem]")}>{value(f, i)}</p>
          <p className="mt-2 text-[0.85rem] leading-snug text-white/65 sm:text-[0.98rem]">{f.label}</p>
        </motion.div>
      ))}
    </div>
  );
}

/** A number that counts up once, after a delay. */
function Tally({ figure, delay, reduced }: { figure: Figure; delay: number; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { value = 0, prefix = "", suffix = "" } = figure;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = `${prefix}${value}${suffix}`;
      return;
    }
    const controls = animate(0, value, {
      duration: 1.2,
      delay,
      ease: ease.out,
      onUpdate: (v) => {
        el.textContent = `${prefix}${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [value, prefix, suffix, delay, reduced]);
  return (
    <>
      <span className="sr-only">{`${prefix}${value}${suffix}`}</span>
      <span ref={ref} aria-hidden="true">
        {prefix}0{suffix}
      </span>
    </>
  );
}

export interface CardItem {
  label?: string;
  title: string;
  text?: string;
  items?: string[];
}

/**
 * Short cards that come in one after another: side by side when there's room, stacked when not.
 * `picked` lights one of them up, for the option that was chosen.
 */
export function Cards({ items, picked, box, reduced }: { items: CardItem[]; picked?: number; box: Box; reduced: boolean }) {
  const side = box.w >= 560;
  return (
    <Fit box={box} width={side ? 640 : 460}>
      <div
        className={cn("grid", side ? "gap-4" : "gap-3")}
        style={side ? { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` } : undefined}
      >
        {items.map((c, i) => {
          const lit = picked === i;
          const dim = picked !== undefined && !lit;
          const soft = lit ? "text-black/70" : "text-white/70";
          return (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: reduced ? 0 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: ease.out, delay: 0.2 + i * 0.35 }}
            >
              <div
                className={cn(
                  "h-full rounded-[20px] p-4 ring-1 transition-[background-color,color,opacity] duration-700 sm:p-5",
                  lit ? "bg-white text-[#0b0b0d] ring-white" : "bg-white/[0.07] text-white ring-white/12",
                  dim && "opacity-[0.45]",
                )}
              >
                {c.label && (
                  <p
                    className={cn(
                      "flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.08em]",
                      lit ? "text-[#1768c9]" : "text-white/55",
                    )}
                  >
                    {lit && <Check size={13} strokeWidth={3} aria-hidden="true" />}
                    {c.label}
                  </p>
                )}
                <p className={cn("text-[1.02rem] font-semibold leading-snug tracking-[-0.015em] sm:text-[1.1rem]", c.label && "mt-1.5")}>
                  {c.title}
                </p>
                {c.text && <p className={cn("mt-1.5 text-[0.9rem] leading-snug sm:text-[0.95rem]", soft)}>{c.text}</p>}
                {c.items && (
                  <ul className="mt-2.5 space-y-1.5">
                    {c.items.map((item) => (
                      <li key={item} className={cn("flex gap-2 text-[0.88rem] leading-snug sm:text-[0.93rem]", soft)}>
                        <span className="mt-[0.5em] h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </Fit>
  );
}

/** Before and after, one row at a time: what was there, and what replaced it. */
export function Pairs({ head, rows, box, reduced }: { head: [string, string]; rows: Array<[string, string]>; box: Box; reduced: boolean }) {
  const side = box.w >= 520;
  const rise = (i: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: ease.out, delay: 0.25 + i * 0.6 },
  });
  return (
    <Fit box={box} width={600}>
      <div
        className={cn(
          "grid text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-white/50",
          side ? "grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)] gap-x-4" : "grid-cols-[auto_auto_1fr] items-center gap-x-2",
        )}
      >
        <p>{head[0]}</p>
        <ArrowRight size={14} strokeWidth={2.4} aria-hidden="true" className={cn("text-white/35", side && "mx-auto self-center")} />
        <p>{head[1]}</p>
      </div>
      <div className="mt-3">
        {rows.map(([before, after], i) => (
          <motion.div
            key={after}
            className={cn(
              "border-t border-white/15 py-3 sm:py-4",
              side && "grid grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)] items-baseline gap-x-4",
            )}
            {...rise(i)}
          >
            <p className="text-[0.95rem] leading-snug text-white/55 sm:text-[1.02rem]">{before}</p>
            {side ? (
              <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" className="mx-auto translate-y-[0.2em] text-[var(--brand-blue)]" />
            ) : (
              <ArrowDown size={14} strokeWidth={2.4} aria-hidden="true" className="my-1 text-[var(--brand-blue)]" />
            )}
            <p className="text-[0.98rem] font-medium leading-snug text-white sm:text-[1.05rem]">{after}</p>
          </motion.div>
        ))}
      </div>
    </Fit>
  );
}

export interface Person {
  name: string;
  role: string;
  src: ImageSource;
  alt: string;
  text?: string;
  items?: string[];
}

/** The people a case was designed for, on cards: side by side when there's room, in rows when not. */
export function People({ people, box, reduced }: { people: Person[]; box: Box; reduced: boolean }) {
  const side = box.w >= 540;
  return (
    <Fit box={box} width={side ? 200 * people.length + 16 * (people.length - 1) : 460}>
      <div
        className={cn("grid", side ? "gap-4" : "gap-3")}
        style={side ? { gridTemplateColumns: `repeat(${people.length}, minmax(0, 1fr))` } : undefined}
      >
        {people.map((p, i) => (
          <motion.figure
            key={p.name}
            className={cn("rounded-[22px] bg-white text-[#0b0b0d]", side ? "p-4 pb-5" : "flex gap-4 p-3.5")}
            initial={{ opacity: 0, y: reduced ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: ease.out, delay: 0.2 + i * 0.4 }}
          >
            <Img
              src={p.src}
              alt={p.alt}
              sizes={side ? "170px" : "76px"}
              className={cn("object-contain", side ? "mx-auto block aspect-square w-[80%]" : "h-[76px] w-[76px] shrink-0")}
            />
            <figcaption className={side ? "mt-3" : "min-w-0 self-center"}>
              <span className="block text-[1.05rem] font-semibold leading-tight tracking-[-0.015em]">{p.name}</span>
              <span className="mt-0.5 block text-[0.72rem] font-semibold uppercase tracking-[0.07em] text-[#1768c9]">{p.role}</span>
              {p.text && <span className="mt-2 block text-[0.86rem] leading-snug text-black/70">{p.text}</span>}
              {p.items && (
                <span className="mt-2 block space-y-1">
                  {p.items.map((item) => (
                    <span key={item} className="flex gap-2 text-[0.86rem] leading-snug text-black/70">
                      <span className="mt-[0.5em] h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                      {item}
                    </span>
                  ))}
                </span>
              )}
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </Fit>
  );
}
