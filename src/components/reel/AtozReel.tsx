/**
 * A short reel of the AtoZ case study (/projects/10): the problem, how the information is
 * organized, the early directions, the prototype from Profile to a saved name, the decisions
 * behind the final screens, accessibility and the impact. Its words, numbers and screens are the
 * case study's own.
 */
import { motion } from "motion/react";
import a11ySpecs from "@/assets/atoz/accessibility-specs.webp?responsive";
import directionA from "@/assets/atoz/direction-a.webp?responsive";
import directionB from "@/assets/atoz/direction-b.webp?responsive";
import directionC from "@/assets/atoz/direction-c.webp?responsive";
import hero from "@/assets/atoz/hero.webp?responsive";
import screenCategories from "@/assets/atoz/screen-categories.webp?responsive";
import screenEdit from "@/assets/atoz/screen-edit.webp?responsive";
import screenNames from "@/assets/atoz/screen-names.webp?responsive";
import prototypePoster from "@/assets/atoz/prototype-poster.webp";
import prototypeVideo from "@/assets/atoz/prototype.mp4";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";
import { Reel } from "./Reel";
import type { Box, Figure, Scene } from "./reel";
import { Cards, Figures, Fit, HeroShot, Rise, Screens, Strip } from "./shots";

const CATEGORY_GROUPS: Array<{ title: string; items: string[]; sensitive?: boolean }> = [
  { title: "Identity", items: ["Names", "Pronouns", "Birth information", "Other personal information"] },
  { title: "Contact", items: ["Contact information", "Addresses", "Emergency contacts"] },
  { title: "Legal and work", items: ["Marital status", "National IDs", "Work authorization and citizenship"] },
  { title: "Background", items: ["Education", "Languages"] },
  {
    title: "Self-ID (optional)",
    items: ["Gender and sexual orientation", "Race and ethnicity", "Military", "Disability"],
    sensitive: true,
  },
];

const RESULTS: Figure[] = [
  { value: 500, suffix: "K+", label: "personal information changes submitted by employees since launch" },
  { value: 26, suffix: "%", label: "of ESS page views are for self-identification" },
  { value: 100, suffix: "K", label: "new self-identification submissions worldwide" },
];

const SCENES: Scene[] = [
  {
    id: "intro",
    chapter: "Intro",
    kicker: "Amazon · AtoZ app",
    title: "Personal information management in AtoZ",
    // A word joiner keeps the years on one line.
    text: "Product Designer, UX Researcher · 2022–\u20602023 · 1.5M+ employees",
    length: 4.5,
    media: ({ box, reduced }) => (
      <HeroShot
        src={hero}
        alt="Three tilted AtoZ phone screens on a navy background: the personal information category list, the Profile screen with Manage personal information, and a name edit form with a Save button"
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "problem",
    chapter: "Problem",
    kicker: "The problem",
    title: "Employees couldn’t update their own personal information",
    text: "Even a name change or a new emergency contact meant asking an HR associate to do it.",
    length: 7,
    media: ({ box, reduced }) => (
      <Cards
        items={[
          { title: "Spread out", text: "Personal information lived in several products, and each one worked differently." },
          { title: "Hard to find", text: "In feedback, employees said they often didn’t know where to look." },
          { title: "Dependent on HR", text: "Even small changes needed an HR associate to make them." },
        ]}
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "structure",
    chapter: "Structure",
    kicker: "Information architecture",
    title: "16 categories, grouped by topic",
    text: "Common items come first. Sensitive, optional questions are at the end of the list.",
    length: 8,
    media: ({ box, reduced }) => <CategoriesShot box={box} reduced={reduced} />,
  },
  {
    id: "directions",
    chapter: "Directions",
    kicker: "Early directions",
    title: "I explored three early directions",
    text: "Each had a problem that showed up in testing.",
    beats: [
      { at: 0, text: "A · Tabs and one list. Everything was visible but hard to scan." },
      { at: 3, text: "B · A single row. It looked clean, but one row didn’t tell people what was inside." },
      { at: 6, text: "C · One long page. It mixed viewing and editing, and would get too long as more categories were added." },
    ],
    length: 9,
    media: ({ box, beat, reduced }) => (
      <Strip
        items={[
          { src: directionA, look: "card", alt: "Direction A: profile with tabs and a flat list of locked and editable fields" },
          { src: directionB, look: "card", alt: "Direction B: profile with a single Personal information row" },
          { src: directionC, look: "card", alt: "Direction C: one long personal information page with sections" },
        ]}
        active={beat}
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "prototype",
    chapter: "Prototype",
    kicker: "Prototype",
    title: "The whole flow, start to finish",
    text: "Changing a preferred name takes five taps and a few keystrokes.",
    beats: [
      { at: 0, text: "Tap Manage personal information on Profile." },
      { at: 1.4, text: "Choose Names from the category list." },
      { at: 2.9, text: "Tap Edit next to the preferred name." },
      { at: 4.4, text: "Change the first name and tap Save." },
      { at: 8.6, text: "Back on Names, the new preferred name is already there." },
    ],
    length: 13.6,
    rate: 0.8,
    video: {
      src: prototypeVideo,
      poster: prototypePoster,
      width: 720,
      height: 1752,
      frame: "phone",
      label:
        "Prototype video: from Profile, tap Manage personal information, choose Names, tap Edit next to the preferred name, change Anthony to Tony, tap Save, see Tony Stark on the Names screen, then go back to Profile",
    },
  },
  {
    id: "decisions",
    chapter: "Decisions",
    kicker: "Design decisions",
    title: "People see their details before they edit",
    beats: [
      { at: 0, text: "Each row shows what’s inside, so people know what they’ll find before they tap." },
      { at: 3, text: "Current values come first, so people can check them before changing anything." },
      { at: 6, text: "Editing happens on its own screen, where Save is the only primary button." },
    ],
    length: 9,
    media: ({ box, beat, reduced }) => (
      <Screens
        screens={[
          { src: screenCategories, alt: "Personal information screen listing categories with previews" },
          { src: screenNames, alt: "Names screen showing legal and preferred names with Edit, Add and Delete actions" },
          {
            src: screenEdit,
            alt: "Edit preferred name screen with a short explanation, filled-in fields, optional labels and a Save button",
          },
        ]}
        active={beat}
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "accessibility",
    chapter: "Accessibility",
    kicker: "Accessibility",
    title: "Accessibility was planned from the start",
    text: "I wrote accessibility specs for each screen as part of the handoff to engineering.",
    length: 6.5,
    media: ({ box, reduced }) => (
      <Rise
        src={a11ySpecs}
        alt="Accessibility specs on three screens: skip link, H1 headings, button labels and numbered tab order"
        look="card"
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "impact",
    chapter: "Impact",
    kicker: "Impact",
    title: "What changed after launch",
    length: 7,
    media: ({ reduced }) => <Figures items={RESULTS} reduced={reduced} />,
  },
];

export function AtozReel() {
  return <Reel scenes={SCENES} />;
}

/** The sixteen categories, group by group; the optional self-ID questions come last, set apart. */
function CategoriesShot({ box, reduced }: { box: Box; reduced: boolean }) {
  let n = 0;
  return (
    <Fit box={box} width={560}>
      <div className="space-y-4 sm:space-y-5">
        {CATEGORY_GROUPS.map((g) => (
          <div key={g.title}>
            <p className={cn("text-[0.72rem] font-semibold uppercase tracking-[0.08em]", g.sensitive ? "text-white" : "text-white/55")}>
              {g.title}
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5 sm:gap-2">
              {g.items.map((item) => {
                const i = n++;
                return (
                  <motion.li
                    key={item}
                    className={cn(
                      "rounded-full px-3 py-1 text-[0.82rem] font-medium leading-snug sm:text-[0.9rem]",
                      g.sensitive ? "bg-white text-[#0b0b0d]" : "bg-white/10 text-white ring-1 ring-white/12",
                    )}
                    initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: ease.out, delay: 0.2 + i * 0.12 }}
                  >
                    {item}
                  </motion.li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Fit>
  );
}
