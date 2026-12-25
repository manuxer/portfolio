/**
 * Parts shared by the two USPS usability studies, the PO Locator (/projects/12) and the Postal
 * Store (/projects/13). Their copy and images come from the old portfolio pages; these parts
 * lay them out like the site's other case studies: the hero and header, numbered objectives
 * and steps, findings beside their images, and images that open in the lightbox.
 */
import type { ReactNode } from "react";
import { CaseHero, CheckBadge, MetaCard } from "@/components/CaseStudyParts";
import { CountUp } from "@/components/CountUp";
import { Reveal, Stagger, StaggerItem } from "@/components/Reveal";
import { Heading, SummaryCard, ZoomImage } from "@/components/StoryParts";
import { SIZES, USERS, type Gallery } from "@/components/usps-gallery";
import { WordsReveal } from "@/components/WordsReveal";
import type { Labelled, PageCaseStudy } from "@/data/types";
import { cn } from "@/lib/cn";

const display = "font-[family-name:var(--font-display)] font-semibold tracking-[-0.045em] tabular-nums";
const cardTitle = "text-[1.15rem] font-semibold leading-snug tracking-[-0.02em] text-fg";
const number = (i: number) => String(i + 1).padStart(2, "0");

/* ───────────────────────── header ───────────────────────── */

export function StudyHeader({
  project,
  heroAlt,
  lead,
  meta,
  summary,
}: {
  project: PageCaseStudy;
  heroAlt: string;
  lead: string;
  meta: Array<[label: string, value: string, detail?: string]>;
  summary: Labelled[];
}) {
  return (
    <>
      <CaseHero id={project.id} image={project.hero} alt={heroAlt} />
      <section className="relative pb-20 pt-14 md:pb-28 md:pt-20">
        <div className="container-x relative">
          <div className="grid gap-10 lg:grid-cols-3 lg:gap-16">
            <div className="lg:col-span-2">
              <Reveal>
                <p className="t-eyebrow">UX | Research</p>
              </Reveal>
              <WordsReveal as="h1" text={project.title} className="t-headline mt-4" delay={0.05} stagger={0.05} />
              <Reveal delay={0.25}>
                <p className="t-lead mt-6 max-w-2xl">{lead}</p>
              </Reveal>
            </div>
            <Reveal delay={0.2} blur={false}>
              <MetaCard items={meta} />
            </Reveal>
          </div>

          <Reveal className="mt-14 md:mt-20">
            <h2 className="t-subtitle">The short version</h2>
          </Reveal>
          <Stagger className="mt-6 grid gap-5 md:grid-cols-3">
            {summary.map((item) => (
              <StaggerItem key={item.label} className="h-full">
                <SummaryCard item={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}

/* ───────────────────────── images ───────────────────────── */

/** One image that opens in the lightbox, with an optional label or the old pages' USPS credit under it. */
export function Figure<K extends string>({
  gallery: g,
  name,
  sizes,
  caption,
  credit = false,
  className,
  frameClassName,
}: {
  gallery: Gallery<K>;
  name: K;
  sizes: string;
  /** A short label under the image, such as "Mobile". */
  caption?: string;
  /** Credit the image to USPS, as the old pages did. */
  credit?: boolean;
  className?: string;
  /** Classes for the image's button, such as a width for a phone screen. */
  frameClassName?: string;
}) {
  const item = g.items[g.index[name]];
  return (
    <Reveal blur={false} className={className}>
      <figure>
        <ZoomImage group={g.items} index={g.index[name]} sizes={sizes} label="image" className={frameClassName} />
        {caption ? (
          <figcaption className="t-label mt-3">{caption}</figcaption>
        ) : (
          credit && (
            <figcaption className={cn("mt-2.5 text-right text-[0.8rem] text-fg-3", item.look && "pr-1")}>©USPS</figcaption>
          )
        )}
      </figure>
    </Reveal>
  );
}

/** Phone screens side by side, kept narrow so they read at the size of a phone. */
export function Phones<K extends string>({ gallery: g, names, className }: { gallery: Gallery<K>; names: K[]; className?: string }) {
  return (
    <div className={cn("grid max-w-[720px] grid-cols-3 gap-3 md:gap-5", className)}>
      {names.map((name) => (
        <Figure key={name} gallery={g} name={name} sizes={SIZES.phone} />
      ))}
    </div>
  );
}

/* ───────────────────────── text ───────────────────────── */

export function Bullets({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("space-y-2.5", className)}>
      {items.map((item) => (
        <li key={item} className="t-body flex gap-3">
          <span className="mt-[0.68em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-blue)]" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Statements with a check mark, as in the other case studies' key features. */
export function Checks({ items, className }: { items: string[]; className?: string }) {
  return (
    <Stagger as="ul" className={cn("grid gap-x-10 gap-y-5", className)} stagger={0.05}>
      {items.map((item) => (
        <StaggerItem as="li" key={item} className="flex items-start gap-4">
          <CheckBadge />
          <span className="text-[1.08rem] font-medium leading-snug text-fg">{item}</span>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/** A glass card with a title and a list. */
export function ListCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="glass glass-soft glass-rim h-full rounded-[26px] p-7">
      <h3 className={cardTitle}>{title}</h3>
      <Bullets items={items} className="mt-4" />
    </div>
  );
}

export type Line = string | { text: string; sub: string[] };

/** Numbered lines between hairlines; a line can carry its own short items as chips. */
export function Numbered({ items, className }: { items: Line[]; className?: string }) {
  return (
    <Stagger as="ol" className={cn("border-b border-[var(--hairline)]", className)} stagger={0.05}>
      {items.map((item, i) => {
        const { text, sub } = typeof item === "string" ? { text: item, sub: [] } : item;
        return (
          <StaggerItem
            as="li"
            key={text}
            className="hairline-t grid grid-cols-[44px_minmax(0,1fr)] gap-x-3 py-5 md:grid-cols-[64px_minmax(0,1fr)] md:py-6"
          >
            <span className={cn(display, "pt-0.5 text-[0.95rem] text-fg-3")}>{number(i)}</span>
            <div>
              <p className="text-[1.08rem] font-medium leading-snug tracking-[-0.016em] text-fg">{text}</p>
              {sub.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {sub.map((s) => (
                    <li key={s} className="chip glass glass-soft">
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}

/** The steps of the work as numbered cards. */
export function Steps({ items, className }: { items: string[]; className?: string }) {
  return (
    <Stagger as="ol" className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)} stagger={0.05}>
      {items.map((item, i) => (
        <StaggerItem as="li" key={item} className="glass glass-soft glass-rim h-full rounded-[22px] p-6">
          <span className={cn(display, "block text-[1.6rem] leading-none text-[var(--brand-blue)]")}>{number(i)}</span>
          <p className="mt-4 font-medium leading-snug tracking-[-0.012em] text-fg">{item}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/* ───────────────────────── findings ───────────────────────── */

export type Tone = "finding" | "recommendation";

/** "Finding" or "Recommendation", in the colour of a problem or a fix. */
export function Tag({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <p
      className={cn(
        "t-label flex items-center gap-2",
        tone === "finding" ? "!text-[var(--negative)]" : "!text-[var(--positive)]",
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </p>
  );
}

/**
 * One statement and its images: a finding, a recommendation or a step of the test. The images
 * sit beside the text on wider screens, or under it with `stack`.
 */
export function Row({
  tone,
  label,
  title,
  text = [],
  points = [],
  stack = false,
  className,
  children,
}: {
  tone?: Tone;
  label?: string;
  title?: string;
  text?: string[];
  points?: string[];
  stack?: boolean;
  className?: string;
  /** The images. */
  children?: ReactNode;
}) {
  const copy = (
    <Reveal className={cn((stack || !children) && "max-w-3xl")}>
      {label && (tone ? <Tag tone={tone}>{label}</Tag> : <p className="t-label">{label}</p>)}
      {title && (
        <h3 className={cn("text-[1.3rem] font-semibold leading-snug tracking-[-0.022em] text-fg md:text-[1.45rem]", label && "mt-3")}>
          {title}
        </h3>
      )}
      {text.map((t) => (
        <p key={t} className="t-body mt-3">
          {t}
        </p>
      ))}
      {points.length > 0 && <Bullets items={points} className="mt-4" />}
    </Reveal>
  );

  if (!children) return <div className={className}>{copy}</div>;
  if (stack) {
    return (
      <div className={className}>
        {copy}
        <div className="mt-8">{children}</div>
      </div>
    );
  }
  return (
    <div className={cn("grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 lg:gap-16", className)}>
      {copy}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** A finding and its recommendations, set off from the next by a hairline. */
export function FindingGroup({ children }: { children: ReactNode }) {
  return <div className="hairline-t space-y-12 pt-12 md:space-y-16 md:pt-16">{children}</div>;
}

/* ───────────────────────── sections the two studies share ───────────────────────── */

export function ObjectivesSection({ objectives, process }: { objectives: Line[]; process: string[] }) {
  return (
    <section id="objectives" className="section">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
          <Heading title="Objectives" />
          <Numbered items={objectives} />
        </div>
        <div className="mt-24 md:mt-32">
          <Heading title="Process" />
          <Steps items={process} className="mt-10 md:mt-12" />
        </div>
      </div>
    </section>
  );
}

export function ResearchSection({
  illustration,
  discovery,
  surveys,
  surveyImages,
  interviews,
  session,
}: {
  illustration: ReactNode;
  discovery: string[];
  surveys: string[];
  surveyImages: ReactNode;
  interviews: string[];
  session: string[];
}) {
  return (
    <section id="research" className="section section-alt">
      <div className="container-x">
        <Heading title="Research" />
        <div className="mt-10 md:mt-12">{illustration}</div>
        <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
          <StaggerItem className="h-full">
            <ListCard title="Discovery" items={discovery} />
          </StaggerItem>
          <StaggerItem className="h-full">
            <ListCard title="User surveys" items={surveys} />
          </StaggerItem>
          <StaggerItem className="h-full">
            <ListCard title="User interviews" items={interviews} />
          </StaggerItem>
        </Stagger>

        <div className="mt-20 md:mt-24">
          <Reveal>
            <h3 className="t-subtitle">User surveys</h3>
          </Reveal>
          <div className="mt-8">{surveyImages}</div>
        </div>

        <div className="mt-20 grid gap-8 md:mt-24 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
          <Reveal>
            <p className="t-label">User interviews</p>
            <h3 className="t-subtitle mt-3">Session structure</h3>
          </Reveal>
          <Numbered items={session} />
        </div>
      </div>
    </section>
  );
}

export function UserGroupsSection({
  lines,
  sessions,
  sessionsText,
}: {
  lines: string[];
  sessions: number;
  sessionsText: string;
}) {
  return (
    <section id="users" className="section">
      <div className="container-x">
        <Heading title="User groups" />
        {lines.map((line, i) => (
          <Reveal key={line} delay={0.1 + i * 0.05}>
            <p className={cn("t-lead max-w-3xl", i === 0 ? "mt-5" : "mt-3")}>{line}</p>
          </Reveal>
        ))}
        <div className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:gap-6">
          <Figure gallery={USERS} name="consumer" sizes={SIZES.pair} caption="Consumers" />
          <Figure gallery={USERS} name="business" sizes={SIZES.pair} caption="Business users" />
        </div>
        <Reveal className="mt-10 md:mt-14 md:flex md:items-baseline md:gap-5">
          <CountUp
            value={sessions}
            className={cn(display, "block text-[clamp(3.4rem,2rem+5vw,5.5rem)] leading-none text-[var(--brand-blue)]")}
          />
          <p className="t-body-lg mt-3 max-w-2xl md:mt-0">{sessionsText}</p>
        </Reveal>
      </div>
    </section>
  );
}

/** The product's highlights, with an optional image beside them and images under them. */
export function HighlightsBlock({
  title,
  items,
  aside,
  children,
}: {
  title: string;
  items: string[];
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mt-24 md:mt-32">
      <div className={cn(aside !== undefined && "grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16")}>
        <div>
          <Reveal>
            <h3 className="t-subtitle">{title}</h3>
          </Reveal>
          <Checks items={items} className={cn("mt-8", aside === undefined && "md:grid-cols-2")} />
        </div>
        {aside}
      </div>
      {children && <div className="mt-10 md:mt-14">{children}</div>}
    </div>
  );
}

export function DeliverySection<K extends string>({ gallery: g, name }: { gallery: Gallery<K>; name: K }) {
  return (
    <section id="delivery" className="section section-alt">
      <div className="container-x">
        <Heading title="Final report and design handoff" />
        <Figure gallery={g} name={name} sizes={SIZES.full} className="mt-10 md:mt-12" />
      </div>
    </section>
  );
}
