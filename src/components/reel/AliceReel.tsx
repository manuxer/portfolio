/**
 * A short reel of the ALICE case study (/projects/9): the problem, the idea, John, Sam and Jane's
 * conversations with ALICE, how the AI talks, and what testing showed. Its words and screens come
 * from the case study's own data.
 */
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { StoryCaseStudy } from "@/data/types";
import { ease } from "@/lib/motion";
import { Reel } from "./Reel";
import type { Box, Scene } from "./reel";
import { Cards, Figures, Fit, HeroShot, Pairs, People, Screens } from "./shots";

/** The stage is always dark, so the bar uses the dark theme's colours. */
const TONE = { positive: "#4cd964", neutral: "#ffcc4d", negative: "#ff6b5e" } as const;

const HERO_ALT =
  "Two phones with the A to Z app: the home screen, and the assistant asking “How can I help?”";

export function AliceReel({ project }: { project: StoryCaseStudy }) {
  const scenes = useMemo(() => scenesOf(project), [project]);
  return <Reel scenes={scenes} />;
}

function scenesOf(p: StoryCaseStudy): Scene[] {
  const trust = p.research.findings.find((f) => f.acceptance);

  /** One of the three conversations: its screens, with the decision behind each one as the caption. */
  const story = (s: StoryCaseStudy["walkthrough"]["stories"][number]): Scene => {
    const [name] = s.label.replace(/^Story \d+ · /, "").split(" · ");
    return {
      id: name.toLowerCase(),
      chapter: name,
      face: s.portrait,
      kicker: s.label.replace(/^Story \d+ · /, ""),
      title: s.title,
      beats: s.decisions.map((d, i) => ({ at: i * 4, text: d.text })),
      length: 12,
      media: ({ box, beat, reduced }) => (
        <Screens screens={s.screens} active={beat} frame="bezel" enter="rise" box={box} reduced={reduced} />
      ),
    };
  };

  return [
    {
      id: "intro",
      chapter: "Intro",
      kicker: "Amazon · Disability and Leave Services",
      title: p.title,
      // A word joiner keeps the years on one line.
      text: "Lead Product Designer, UX Researcher · 6\u00a0months · 2024–\u20602025",
      length: 4.5,
      media: ({ box, reduced }) => <HeroShot src={p.hero} alt={HERO_ALT} box={box} reduced={reduced} />,
    },
    {
      id: "problem",
      chapter: "Problem",
      kicker: "The problem",
      title: "To ask for help, employees first had to understand HR policy",
      text: "The old intake asked them to choose an HR category first. Most people didn’t know which one fit.",
      length: 7,
      media: ({ reduced }) => <Figures items={p.problem.stats} reduced={reduced} />,
    },
    {
      id: "idea",
      chapter: "Idea",
      kicker: "The idea",
      title: p.mainIdea.title,
      text: p.mainIdea.caption,
      length: 8.5,
      media: ({ box, reduced }) => <IdeaShot idea={p.mainIdea} box={box} reduced={reduced} />,
    },
    {
      id: "people",
      chapter: "People",
      kicker: "Personas",
      title: p.personas.title,
      length: 6,
      media: ({ box, reduced }) => (
        <People
          people={p.personas.items.map((x) => ({ name: x.name, role: x.tag, src: x.portrait, alt: x.alt, text: x.text }))}
          box={box}
          reduced={reduced}
        />
      ),
    },
    ...p.walkthrough.stories.map(story),
    {
      id: "tone",
      chapter: "Tone",
      kicker: "How the AI talks",
      title: p.behavior.title,
      text: p.behavior.intro,
      length: 7,
      media: ({ box, reduced }) => (
        <Pairs head={["Typical wording", `What ${p.product} says`]} rows={p.behavior.toneExamples} box={box} reduced={reduced} />
      ),
    },
    {
      id: "testing",
      chapter: "Results",
      kicker: "What testing showed",
      title: "Testing confirmed strong demand for AI help",
      text: "As long as people could see what the AI understood and reach a person when they needed one.",
      length: 6,
      media: ({ reduced }) =>
        trust?.acceptance ? <TrustShot title={trust.title} levels={trust.acceptance} reduced={reduced} /> : null,
    },
    {
      id: "measures",
      chapter: "Results",
      kicker: "Main goal",
      title: p.outcome.goal,
      text: "How I measure success",
      length: 5.5,
      media: ({ box, reduced }) => (
        <Cards items={p.outcome.measures.map((m) => ({ title: m.title, items: m.items }))} box={box} reduced={reduced} />
      ),
    },
  ];
}

/**
 * John's own words, then the fields a case manager needs, filled in one by one. Side by side when
 * there's room; on a narrow screen the fields take the message's place.
 */
function IdeaShot({ idea, box, reduced }: { idea: StoryCaseStudy["mainIdea"]; box: Box; reduced: boolean }) {
  const side = box.w >= 560;
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setFilled(true), side ? 1600 : 3000);
    return () => clearTimeout(timer);
  }, [side]);

  const label = "text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-white/55";
  const quote = (
    <figure>
      <figcaption className={label}>{idea.quoteLabel}</figcaption>
      <blockquote className="mt-3 rounded-[18px] rounded-br-[6px] bg-[#dbe8f8] px-4 py-3.5 text-[0.9rem] leading-snug text-[#16191f] sm:text-[0.95rem]">
        {idea.quote}
      </blockquote>
    </figure>
  );
  const fields = (
    <div>
      <p className={label}>{idea.fieldsLabel}</p>
      <motion.dl
        className="mt-3 rounded-[18px] bg-white px-4 py-1.5 text-[#16191f]"
        initial={false}
        animate={filled ? { opacity: 1, scale: 1 } : { opacity: 0.12, scale: reduced ? 1 : 0.97 }}
        transition={{ duration: 0.5, ease: ease.out }}
      >
        {idea.fields.map(([name, value], i) => (
          <motion.div
            key={name}
            className="border-t border-black/10 py-2.5 first:border-t-0"
            initial={false}
            animate={filled ? { opacity: 1, y: 0 } : { opacity: 0, y: reduced ? 0 : 8 }}
            transition={{ duration: 0.5, ease: ease.out, delay: filled && !reduced ? 0.2 + i * 0.4 : 0 }}
          >
            <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-black/50">{name}</dt>
            <dd className="mt-0.5 text-[0.92rem] font-semibold leading-snug sm:text-[0.98rem]">{value}</dd>
          </motion.div>
        ))}
      </motion.dl>
    </div>
  );

  if (side) {
    return (
      <Fit box={box} width={640}>
        <div className="grid grid-cols-[minmax(0,1fr)_22px_minmax(0,1fr)] items-center gap-3">
          {quote}
          <ArrowRight size={20} strokeWidth={2.2} aria-hidden="true" className="text-[var(--brand-blue)]" />
          {fields}
        </div>
      </Fit>
    );
  }
  return (
    <Fit box={box} width={420}>
      <div className="grid">
        <AnimatePresence initial={false}>
          <motion.div
            key={filled ? "fields" : "quote"}
            className="[grid-area:1/1]"
            initial={{ opacity: 0, y: reduced ? 0 : 14 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: ease.out, delay: 0.15 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            {filled ? fields : quote}
          </motion.div>
        </AnimatePresence>
      </div>
    </Fit>
  );
}

/** How much people trusted AI help: one bar that fills in turn, and the share of each group. */
function TrustShot({
  title,
  levels,
  reduced,
}: {
  title: string;
  levels: NonNullable<StoryCaseStudy["research"]["findings"][number]["acceptance"]>;
  reduced: boolean;
}) {
  return (
    <div className="w-full max-w-[560px]">
      <p className="text-[1.15rem] font-semibold tracking-[-0.015em] sm:text-[1.3rem]">{title}</p>
      <div className="mt-5 flex h-3.5 gap-1.5" role="img" aria-label={levels.map((l) => `${l.percentage}% ${l.label}`).join(", ")}>
        {levels.map((l, i) => (
          <motion.span
            key={l.label}
            className="h-full origin-left rounded-full"
            style={{ flexBasis: `${l.percentage}%`, background: TONE[l.tone] }}
            initial={{ scaleX: reduced ? 1 : 0, opacity: reduced ? 1 : 0.4 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 1.1, ease: ease.out, delay: 0.3 + i * 0.35 }}
          />
        ))}
      </div>
      <div className="mt-6 grid grid-cols-3 gap-4 sm:gap-8">
        {levels.map((l, i) => (
          <motion.div
            key={l.label}
            className="border-t-2 pt-3"
            style={{ borderColor: TONE[l.tone] }}
            initial={{ opacity: 0, y: reduced ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: ease.out, delay: 0.5 + i * 0.35 }}
          >
            <p className="font-[family-name:var(--font-display)] text-[2rem] font-semibold leading-none tracking-[-0.045em] tabular-nums sm:text-[2.8rem]">
              {l.percentage}%
            </p>
            <p className="mt-2 text-[0.85rem] leading-snug text-white/65 sm:text-[0.98rem]">{l.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
