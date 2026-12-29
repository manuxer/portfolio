/**
 * The pre-boarding case study (/projects/14): Joining Amazon, from accepting an offer to Day 1,
 * told through Damien, a new hire, and Emma, his manager. It follows the leave case study's layout
 * (/projects/8) and its parts: the hero, meta card, summary cards, numbered findings and rules,
 * screen tiles that open in the lightbox, the results, key features, the next-project card and the
 * section dock. The wording comes from the 15-minute case study deck.
 */
import type { ReactNode } from "react";
import { Ambient } from "@/components/Aurora";
import { CaseHero, KeyFeatures, MetaCard, NextProject } from "@/components/CaseStudyParts";
import { ContactCTA } from "@/components/ContactCTA";
import { CountUp } from "@/components/CountUp";
import { Img } from "@/components/Img";
import type { LightboxItem } from "@/components/lightbox-context";
import { Reveal, Stagger, StaggerItem } from "@/components/Reveal";
import { JoiningReel } from "@/components/reel/JoiningReel";
import { SectionDock } from "@/components/SectionDock";
import { Heading, NumberedList, SubBlock, SummaryCard, ZoomImage } from "@/components/StoryParts";
import { WordsReveal } from "@/components/WordsReveal";
import { nextProjectOf } from "@/data/projects";
import type { Labelled, PageCaseStudy, Point } from "@/data/types";
import { useTitle } from "@/hooks/useTitle";
import { cn } from "@/lib/cn";
import type { ImageSource } from "@/lib/image";
import bgcFaqs from "@/assets/joining/bgc-faqs.webp?responsive";
import bgcProgress from "@/assets/joining/bgc-progress.webp?responsive";
import damien from "@/assets/joining/damien.webp?responsive";
import dayOneHome from "@/assets/joining/day1-home.webp?responsive";
import dayOneSignIn from "@/assets/joining/day1-sign-in.webp?responsive";
import emailContacts from "@/assets/joining/email-contacts.webp?responsive";
import emma from "@/assets/joining/emma.webp?responsive";
import homeReady from "@/assets/joining/home-ready.webp?responsive";
import homeStart from "@/assets/joining/home-start.webp?responsive";
import hubDamien from "@/assets/joining/hub-damien.webp?responsive";
import hubPending from "@/assets/joining/hub-pending.webp?responsive";
import hubTeam from "@/assets/joining/hub-team.webp?responsive";
import laptopPick from "@/assets/joining/laptop-pick.webp?responsive";
import loginPick from "@/assets/joining/login-pick.webp?responsive";
import loginSaved from "@/assets/joining/login-saved.webp?responsive";
import myhrAnswers from "@/assets/joining/myhr-answers.webp?responsive";
import myhrAsk from "@/assets/joining/myhr-ask.webp?responsive";
import myhrReply from "@/assets/joining/myhr-reply.webp?responsive";
import signIn from "@/assets/joining/sign-in.webp?responsive";
import stepMenu from "@/assets/joining/step-menu.webp?responsive";
import steps from "@/assets/joining/steps.webp?responsive";
import webHome from "@/assets/joining/web-home.webp?responsive";
import welcomeEmail from "@/assets/joining/welcome-email.webp?responsive";

const DOCK = [
  { id: "overview", label: "Overview" },
  { id: "research", label: "Research" },
  { id: "approach", label: "Approach" },
  { id: "new-hire", label: "New hire" },
  { id: "manager", label: "Manager" },
  { id: "results", label: "Results" },
];

const HERO_ALT =
  "Three A to Z phone screens: Damien’s pre-boarding home 28 days before his first day, the same home five days out with all 11 steps complete, and A to Z on Day 1 with a welcome banner";

const display = "font-[family-name:var(--font-display)] font-semibold tracking-[-0.045em] tabular-nums";
/** Inverted panel: dark in the light theme, a raised surface in the dark theme. */
const inverted = "bg-fg text-bg dark:bg-surface dark:text-fg dark:shadow-[inset_0_0_0_1px_var(--hairline-strong)]";
const callout = "glass glass-soft glass-rim max-w-3xl rounded-[22px] p-6 leading-relaxed text-fg md:p-7";
const cardTitle = "text-[1.15rem] font-semibold tracking-[-0.02em] text-fg";
/** A hairline in the text colour, so it shows on plain and inverted cards alike. */
const rule = "border-t border-[color-mix(in_srgb,currentColor_16%,transparent)]";

/* ───────────────────────── copy ───────────────────────── */

const SUMMARY: Labelled[] = [
  {
    label: "The problem",
    text: "Between accepting an offer and Day\u00a01, new hires were on their own, and their managers couldn’t see how they were doing.",
  },
  {
    label: "What I did",
    text: "Led the design from start to finish, including research, journey mapping, the step and status model, the new hire and manager screens, and usability testing.",
  },
  {
    label: "The result",
    text: "The Day-1 ready rate went from 40% to 85%, and status questions to HR fell by 45% per new hire.",
  },
];

interface Person {
  name: string;
  role: string;
  face: ImageSource;
  alt: string;
  text: string;
}

const DAMIEN: Person = {
  name: "Damien",
  role: "New hire · SDE II",
  face: damien,
  alt: "Illustration of Damien",
  text: "He just accepted an offer as a software engineer in Seattle. He’s excited, and a little nervous. Before he starts, he has 11 steps to finish, like a background check, work authorization and choosing his laptop.",
};

const EMMA: Person = {
  name: "Emma",
  role: "Hiring manager",
  face: emma,
  alt: "Illustration of Emma",
  text: "She manages a team of engineers. She was glad Damien said yes, but she couldn’t see his progress until his first day. If something went wrong, she found out late and had to chase people to fix it.",
};

const SIDES = [
  {
    who: "The new hire",
    person: DAMIEN,
    issues: [
      "Information was spread across many tools and emails.",
      "It was hard to tell if a step was really done.",
      "A missed step could delay the start date.",
    ],
  },
  {
    who: "The manager",
    person: EMMA,
    issues: [
      "No way to see how a new hire was doing.",
      "Problems meant chasing several teams by email.",
      "No way to be sure the new hire would be ready.",
    ],
  },
];

const METHODS = ["12 new-hire interviews", "7 manager interviews", "Time with recruiters and HR", "Review of HR help requests"];

const FINDINGS: Point[] = [
  { title: "People felt unsure for weeks", text: "The steps only took a few hours, but people didn’t know where things stood." },
  {
    title: "Most questions were about waiting",
    text: "People asked most about steps they couldn’t do anything about, like the background check.",
  },
  {
    title: "Every team had its own tool",
    text: "Each step came with its own email, website or contact, and the new hire had to track them all.",
  },
];

const RULES: Point[] = [
  { title: "One place", text: "Every step, status and contact in one app." },
  { title: "Show progress", text: "People always know where they stand." },
  { title: "Explain the wait", text: "Say who is working on it and what comes next." },
  { title: "Help on every step", text: "Answers next to each step, and an easy way to reach a person." },
  { title: "Same app on Day\u00a01", text: "The pre-boarding app becomes the employee app." },
];

const OPTIONS = [
  {
    label: "Option A",
    title: "A separate website",
    pros: "Quick to build.",
    cons: "Another login, and people stop using it on Day\u00a01.",
  },
  { label: "Option B", title: "An email checklist", pros: "Very little to build.", cons: "Email can’t show progress." },
  {
    label: "Option C",
    title: "Inside the A\u00a0to\u00a0Z app",
    pros: "Sign-in and alerts already exist, and new hires keep using it once they start.",
    cons: "Hardest to build, since new hires aren’t employees yet.",
    chosen: true,
  },
];

interface Stat {
  value: number;
  suffix?: string;
  label: string;
}

const DAMIEN_STATS: Stat[] = [
  { value: 28, label: "days to Day\u00a01" },
  { value: 11, label: "steps to finish" },
];

/** Every step is in one of four states; the colour matches the pill in the app. */
const STATES = [
  { name: "Action needed", tone: "var(--neutral)", text: "His turn, sorted by due date." },
  { name: "In progress", tone: "var(--brand-blue)", text: "Someone at Amazon is working on it." },
  { name: "Locked", tone: "var(--fg-3)", text: "Waiting on another step, and it says which one." },
  { name: "Complete", tone: "var(--positive)", text: "Done, with the date it was finished." },
];

const EMMA_POINTS: Point[] = [
  {
    title: "Damien appears in her team list",
    text: "He’s tagged “Pending start,” and an email links her straight to him.",
  },
  { title: "She can see what she needs to do", text: "Like reviewing his bio and planning his onboarding." },
  { title: "She never sees private details", text: "Like screening, immigration or health information." },
];

const RESULT_STATS: Stat[] = [
  { value: 0, label: "missed start dates from unfinished steps, in the pilot across 12 hires" },
  { value: 45, suffix: "%", label: "fewer status questions to HR per new hire" },
  { value: 65, suffix: "%", label: "fewer emails from managers chasing progress" },
  { value: 95, suffix: "%", label: "of new hires felt ready for Day\u00a01 in the pre-start survey" },
];

const KEY_FEATURES = [
  "Welcome email with a countdown and named contacts",
  "Sign-in with a personal email",
  "Home screen with four step states",
  "Background check tracker with FAQs",
  "MyHR help on every step, with request tracking",
  "Safe defaults for logins and laptops",
  "Day\u00a01 in the same app",
  "“Pending start” tag and two tasks in Manager Hub",
  "No screening, immigration or health details for managers",
];

const NEXT_STEPS: Point[] = [
  { title: "Early warnings", text: "Warn recruiters and managers early when a new hire might miss their start date." },
  { title: "An assistant in MyHR", text: "Answer common questions and hand harder ones to a person." },
  { title: "Transfers and international moves", text: "Reuse the same steps and states for both." },
];

const LEARNED: Point[] = [
  {
    title: "Waiting is when people need the most support",
    text: "When there’s nothing they can do, they still need to know what’s happening.",
  },
  {
    title: "People shouldn’t have to know how the company is organized",
    text: "Each step had a different owner behind the scenes, but the new hire saw one list.",
  },
  {
    title: "Sensible defaults stop people from getting stuck",
    text: "Small choices can hold someone up, so every choice needs a safe default.",
  },
];

/* ───────────────────────── screens ───────────────────────── */

/**
 * How a screen sits on its tile. Phone screens are 248px wide, and their boxes are tall enough for
 * the tallest one, so the captions in a row line up. Wider screens fill the tile.
 */
type Shape = "phone" | "wide" | "half" | "web";

interface Screen {
  src: ImageSource;
  alt: string;
  shape: Shape;
  title?: string;
  text?: string;
}

const SHAPES: Record<Shape, { tile: string; img: string; sizes: string; box?: string; cutout?: boolean }> = {
  phone: {
    tile: "w-[280px] md:w-[296px]",
    img: "w-[248px]",
    sizes: "248px",
    box: "min-h-[655px] md:min-h-[671px]",
    cutout: true,
  },
  wide: { tile: "w-full max-w-[468px]", img: "w-[420px]", sizes: "(min-width: 768px) 420px, 78vw" },
  half: { tile: "w-full", img: "w-full", sizes: "(min-width: 1200px) 520px, (min-width: 768px) 44vw, 86vw" },
  web: { tile: "w-full", img: "w-[720px]", sizes: "(min-width: 820px) 720px, 86vw" },
};

const screens = (id: string, items: Screen[]) => ({
  items,
  group: items.map(
    (s, i): LightboxItem => ({ key: `${id}-${i}`, src: s.src, alt: s.alt, look: SHAPES[s.shape].cutout ? "cutout" : undefined }),
  ),
});

const START = screens("start", [
  {
    src: welcomeEmail,
    shape: "phone",
    title: "Welcome email",
    text: "Days to go, start date and office address are right at the top.",
    alt: "Welcome email on a phone: Welcome to Amazon Damien, 28 days until your first day, with the date and office address",
  },
  {
    src: emailContacts,
    shape: "phone",
    title: "Who to contact",
    text: "It names his recruiter and manager, so he knows who to ask.",
    alt: "The rest of the welcome email: how to sign in to the pre-boarding portal or the A to Z app, and contacts for his recruiter and manager",
  },
  {
    src: signIn,
    shape: "phone",
    title: "Sign in",
    text: "He signs in with his personal email, so there’s no new account to create.",
    alt: "A to Z log-in: employees use the username on their badge, and new joiners and alumni use their personal email address",
  },
]);

const HOME = screens("home", [
  {
    src: homeStart,
    shape: "phone",
    title: "Home",
    text: "His countdown and a progress bar, with 0 of 11 steps done.",
    alt: "A to Z pre-boarding home: Welcome to Amazon Damien, 28 days until your first day, with the date, office address and 0 of 11 steps complete",
  },
  {
    src: steps,
    shape: "phone",
    title: "Steps",
    text: "Due-soon warnings, and a locked step that says what it’s waiting on.",
    alt: "Steps to complete: relocation is locked until the background check is complete, and the next steps are due in 7 days",
  },
  {
    src: stepMenu,
    shape: "phone",
    title: "Step menu",
    text: "He can jump between steps from a menu at the top of every page.",
    alt: "The pre-boarding steps menu open, listing all 11 steps with due-in-9-days warnings and completed steps",
  },
  {
    src: webHome,
    shape: "web",
    title: "On the web",
    text: "The same countdown and steps in A\u00a0to\u00a0Z on the web, with culture content kept to one side.",
    alt: "The pre-boarding portal on the web: a welcome banner with 28 days to go, the steps to complete with filters, and a culture card beside them",
  },
]);

const BGC = screens("bgc", [
  {
    src: bgcProgress,
    shape: "phone",
    title: "Progress",
    text: "A simple tracker shows each stage of the check. The time and due date are up front, with his recruiter’s name and email.",
    alt: "Complete Background check step: a 45 minute activity, due in 7 days and in progress, with a tracker for submitting information, processing and information shared",
  },
  {
    src: bgcFaqs,
    shape: "phone",
    title: "FAQs",
    text: "The FAQs come from real questions, like “Can I still start on time?” Buttons at the bottom go to the next step.",
    alt: "Background check FAQs, including whether he can start if the check isn’t done on time, then buttons to the next and previous steps",
  },
]);

const HELP = screens("help", [
  {
    src: myhrAnswers,
    shape: "phone",
    title: "Answers",
    text: "Every step links to MyHR, already on the right topic. Common answers show first.",
    alt: "MyHR Contact Us page with FAQs, a Was this information helpful check and a Request option with a response time of 1 business day",
  },
  {
    src: myhrAsk,
    shape: "phone",
    title: "Ask",
    text: "If they don’t help, he can send a request and hear back within one business day.",
    alt: "Create a request form titled Request update on BGC, with a message asking for an update on the background check",
  },
  {
    src: myhrReply,
    shape: "phone",
    title: "Reply",
    text: "Requests go to the right team, and he can track the reply.",
    alt: "Request details: Damien’s message asking for an update, and a reply from MyHR live support saying the check should be done by tomorrow",
  },
]);

const DEFAULTS = screens("defaults", [
  {
    src: loginPick,
    shape: "phone",
    title: "Pick a login",
    text: "Suggested logins come first, and he can still make his own. If he skips it, one is picked for him by the due date.",
    alt: "Choose your login: suggested logins such as dfritz and damienfritz, an option to create your own, and a Save button",
  },
  {
    src: loginSaved,
    shape: "phone",
    title: "What’s next",
    text: "Each confirmation says what happens next. His manager gives him his login on his first day.",
    alt: "Choose your Login marked Complete, with a note that his manager will share his login and a temporary password on his first day",
  },
  {
    src: laptopPick,
    shape: "phone",
    title: "Pick a laptop",
    text: "People moving from an intern or contractor role can keep the laptop they already have.",
    alt: "Choose your IT equipment: keep the existing Amazon-issued system, or pick a Mac or Windows laptop, with a keyboard layout choice",
  },
]);

const DAY_ONE = screens("day1", [
  {
    src: homeReady,
    shape: "phone",
    title: "Ready",
    text: "Five days out, all 11 steps are done.",
    alt: "Pre-boarding home five days before his first day, with 11 of 11 steps complete",
  },
  {
    src: dayOneSignIn,
    shape: "phone",
    title: "Day\u00a01 sign-in",
    text: "On Day\u00a01, he signs in with his new work login.",
    alt: "A to Z log-in on Day 1 with a Welcome to day 1 banner asking him to log in as a corporate Amazonian",
  },
  {
    src: dayOneHome,
    shape: "phone",
    title: "Welcome",
    text: "A welcome banner starts onboarding, and pay, time off and benefits show up in the menu.",
    alt: "A to Z home with an It’s official, you’re an Amazonian now banner, a Begin Onboarding button and the employee menu",
  },
]);

const HUB = screens("hub", [
  {
    src: hubPending,
    shape: "wide",
    alt: "Close-up of Emma’s team table: Damien Fritz, SDE II, L5, tagged Pending start",
  },
  {
    src: hubTeam,
    shape: "half",
    title: "Her team list",
    text: "The Manager Hub home she uses every day, with Damien in her team list.",
    alt: "Manager Hub home: Emma’s team members table, with Damien Fritz tagged Pending start and two actions, review submitted bio and create an onboarding plan",
  },
  {
    src: hubDamien,
    shape: "half",
    title: "Damien’s page",
    text: "The two things she needs to do before he starts, with his start date and job details.",
    alt: "Damien’s page in Manager Hub: your actions for Damien, review his submitted bio and create an onboarding plan, and his start date with a link to adjust it",
  },
]);

/* ───────────────────────── page ───────────────────────── */

export default function JoiningCaseStudy({ project }: { project: PageCaseStudy }) {
  useTitle(project.title);
  const next = nextProjectOf(project.id);

  return (
    <article>
      <CaseHero id={project.id} image={project.hero} alt={HERO_ALT} />

      {/* ── Header and the short version ── */}
      <section className="relative pb-20 pt-14 md:pb-28 md:pt-20">
        <div className="container-x relative">
          <div className="grid gap-10 lg:grid-cols-3 lg:gap-16">
            <div className="lg:col-span-2">
              <Reveal>
                <p className="t-eyebrow">UX | Product design | Research</p>
              </Reveal>
              <Reveal delay={0.05}>
                <p className="t-label mt-6 !text-fg">A&nbsp;to&nbsp;Z, MyHR and Manager Hub</p>
              </Reveal>
              <WordsReveal as="h1" text={project.title} className="t-headline mt-3" delay={0.05} stagger={0.05} />
              <Reveal delay={0.25}>
                <p className="t-lead mt-6 max-w-2xl">
                  How I redesigned the weeks between a job offer and Day&nbsp;1 at Amazon. New hires get one app that takes them
                  all the way to their first day, and their managers can follow along.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.2} blur={false}>
              <MetaCard
                items={[
                  ["Company", "Amazon"],
                  ["Timeline", "6 months"],
                  ["Year", "2023"],
                  ["My role", "Lead Product Designer"],
                  ["Products", "A\u00a0to\u00a0Z app and web, MyHR, Manager Hub, email"],
                  ["Worked with", "PM, engineering, Recruiting, HR Ops, MyHR, IT, Screening and Immigration"],
                ]}
              />
            </Reveal>
          </div>

          <Stagger className="mt-12 grid gap-5 md:mt-16 md:grid-cols-3">
            {SUMMARY.map((item) => (
              <StaggerItem key={item.label} className="h-full">
                <SummaryCard item={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ── Reel: the whole case in about a minute ── */}
      <section id="reel" className="relative pb-20 md:pb-28">
        <div className="container-x">
          <JoiningReel />
        </div>
      </section>

      {/* ── Overview: the problem ── */}
      <section id="overview" className="section section-alt">
        <div className="container-x">
          <Heading eyebrow="Overview" title="Between “yes” and Day&nbsp;1, new hires were on their own" />
          <div className="mt-8 max-w-3xl space-y-5">
            <Reveal>
              <p className="t-body-lg">
                Once someone accepted an offer, nobody really looked after them until their first day. Recruiting had handed
                them off. Screening, immigration, IT and HR each handled one step. So the new hire ended up keeping track of
                everything themselves, across different emails and websites.
              </p>
            </Reveal>
            <Reveal>
              <p className="t-body-lg">
                It’s also a stressful time. Many people have just left their old job, and some are moving to a new city.
              </p>
            </Reveal>
          </div>

          <SubBlock title="New hires and managers both struggled">
            <Stagger className="grid gap-5 md:grid-cols-2">
              {SIDES.map((side) => (
                <StaggerItem key={side.who} className="h-full">
                  <div className="surface-card h-full p-7 md:p-8">
                    <div className="flex items-center gap-4">
                      <Face person={side.person} className="h-14 w-14" sizes="56px" />
                      <div>
                        <h4 className={cardTitle}>{side.who}</h4>
                        <p className="t-label mt-1">{side.person.name}</p>
                      </div>
                    </div>
                    <ul className="mt-6 space-y-3">
                      {side.issues.map((issue) => (
                        <li key={issue} className="flex gap-3 leading-relaxed text-fg">
                          <span className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--negative)]" />
                          {issue}
                        </li>
                      ))}
                    </ul>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-6">
              <p className={callout}>Both problems came from the same gap, so one shared system could help both groups.</p>
            </Reveal>
          </SubBlock>
        </div>
      </section>

      {/* ── Research ── */}
      <section id="research" className="section overflow-hidden">
        <Ambient variant="b" />
        <div className="container-x relative">
          <Heading eyebrow="Research" title="What I found">
            I talked to recent new hires and hiring managers. I spent time with recruiters and HR staff, and I looked at
            the questions people sent to the HR help desk before they started.
          </Heading>
          <Reveal className="mt-8">
            <ul className="flex flex-wrap gap-2">
              {METHODS.map((m) => (
                <li key={m} className="chip glass glass-soft">
                  {m}
                </li>
              ))}
            </ul>
          </Reveal>
          <NumberedPoints items={FINDINGS} className="mt-12 md:mt-16" />
        </div>
      </section>

      {/* ── Approach: the rules and the big decision ── */}
      <section id="approach" className="section section-alt">
        <div className="container-x space-y-28 md:space-y-36">
          <div>
            <Heading eyebrow="Design rules" title="Five rules I set for the design">
              From that research, I wrote five simple rules for the design.
            </Heading>
            <NumberedList items={RULES} className="mt-10 md:mt-14" />
            <Reveal className="mt-8">
              <p className={callout}>
                Once the partner teams signed off on them, these rules made my job easier. When a team wanted to send its own email or
                build its own page, I could point back to what everyone had agreed.
              </p>
            </Reveal>
          </div>

          <div>
            <Heading eyebrow="The big decision" title="Where should this live?">
              I recommended the hardest option because people keep using it after Day&nbsp;1.
            </Heading>
            <Stagger className="mt-10 grid gap-5 md:mt-14 lg:grid-cols-3">
              {OPTIONS.map((o) => (
                <StaggerItem key={o.label} className="h-full">
                  <div className={cn("h-full rounded-[26px] p-7", o.chosen ? inverted : "glass glass-soft glass-rim text-fg")}>
                    <div className="flex items-center gap-3">
                      <p className="t-label !text-current opacity-70">{o.label}</p>
                      {o.chosen && (
                        <span className="rounded-full bg-[var(--brand-blue-fill)] px-2.5 py-0.5 text-[0.8rem] font-semibold text-white">
                          Chosen
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 text-[1.25rem] font-semibold tracking-[-0.022em]">{o.title}</h3>
                    <dl className="mt-5">
                      <div className={cn(rule, "py-3.5")}>
                        <dt className="text-[0.92rem] opacity-70">Pros</dt>
                        <dd className="mt-1 leading-snug">{o.pros}</dd>
                      </div>
                      <div className={cn(rule, "py-3.5")}>
                        <dt className="text-[0.92rem] opacity-70">Cons</dt>
                        <dd className="mt-1 leading-snug">{o.cons}</dd>
                      </div>
                    </dl>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-8">
              <p className={callout}>
                I recommended building inside the A&nbsp;to&nbsp;Z app over a separate website or an email checklist. Every Amazon
                employee already uses A&nbsp;to&nbsp;Z. It was the hardest option to build, because new hires don’t have an employee
                account yet. But it already had sign-in, notifications and a design system, and people keep using it after
                Day&nbsp;1.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Part 1: Damien, the new hire ── */}
      <section id="new-hire" className="section">
        <div className="container-x">
          <Heading eyebrow="Part 1 · The new hire" title="Meet Damien" />
          <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
            <PersonaCard person={DAMIEN} />
            <Stats items={DAMIEN_STATS} className="grid-cols-2" />
          </div>

          <div className="mt-24 space-y-24 md:mt-32 md:space-y-32">
            <div>
              <StoryHead face={DAMIEN} label="Damien · Getting started" title="A clear first email">
                Damien’s first contact is a welcome email. It uses the same welcome picture as the app, so the app feels
                familiar when he opens it.
              </StoryHead>
              <Tiles set={START} className="mt-12" />
            </div>

            <div>
              <StoryHead face={DAMIEN} label="Damien · Home" title="Always know where you stand">
                The home screen shows Damien what he needs to do next. At the top he sees his countdown and a progress bar,
                and every step has one of four states.
              </StoryHead>
              <Stagger as="ul" className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {STATES.map((s) => (
                  <StaggerItem as="li" key={s.name} className="h-full">
                    <div className="glass glass-soft glass-rim h-full rounded-[20px] p-5">
                      <span
                        className="inline-block rounded-full px-3 py-1 text-[0.85rem] font-semibold text-fg"
                        style={{
                          background: `color-mix(in srgb, ${s.tone} 18%, transparent)`,
                          boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${s.tone} 45%, transparent)`,
                        }}
                      >
                        {s.name}
                      </span>
                      <p className="mt-3 leading-snug text-fg-2">{s.text}</p>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
              <Reveal className="mt-6">
                <p className={callout}>
                  Every team had its own names for these statuses. It took me a lot of meetings to get every team to use these
                  four, but once they did, the screens were much easier to design.
                </p>
              </Reveal>
              <Tiles set={HOME} from={0} to={3} className="mt-12" />
              <div className="mx-auto mt-6 max-w-[920px]">
                <Tile screen={HOME.items[3]} group={HOME.group} index={3} />
              </div>
            </div>

            <Reveal blur={false}>
              <figure className="surface-card mx-auto max-w-4xl p-8 md:p-12">
                <figcaption className="t-label">From usability testing</figcaption>
                <blockquote className="mt-5 font-[family-name:var(--font-display)] text-[1.4rem] font-semibold leading-snug tracking-[-0.02em] text-fg md:text-[1.9rem]">
                  “Being able to go back to all the tasks is a very good navigation feature… We can see the progress up here
                  too, which is also very helpful.”
                </blockquote>
                <p className="mt-5 text-fg-2">New hire, usability session</p>
              </figure>
            </Reveal>

            <div>
              <StoryHead face={DAMIEN} label="Damien · Background check" title="Making the wait easier">
                The background check is where people feel most anxious. It can take days, and there’s nothing the new hire
                can do to speed it up. So I designed the page to show him what was happening while he waited.
              </StoryHead>
              <Tiles set={BGC} className="mt-12" />
            </div>

            <div>
              <StoryHead face={DAMIEN} label="Damien · Getting help" title="Help on every step">
                Sometimes Damien still needs a person. Every step has a “Contact MyHR” link that opens help about
                pre-boarding.
              </StoryHead>
              <Tiles set={HELP} className="mt-12" />
              <Reveal className="mt-10">
                <p className={callout}>
                  It helps HR too, because fewer requests get lost and people send fewer “any update?” messages.
                </p>
              </Reveal>
            </div>

            <div>
              <StoryHead face={DAMIEN} label="Damien · Small choices" title="Every choice has a safe default">
                Pre-boarding has a lot of small choices, and any of them can hold someone up. So I gave every choice a safe default.
              </StoryHead>
              <Tiles set={DEFAULTS} className="mt-12" />
            </div>

            <div>
              <StoryHead face={DAMIEN} label="Damien · Day&nbsp;1" title="Day&nbsp;1 in the same app">
                Damien signs in to the same app he’s been using for weeks. He doesn’t need to download anything or learn a
                new app, which was one of the main reasons I recommended building this inside A&nbsp;to&nbsp;Z.
              </StoryHead>
              <Tiles set={DAY_ONE} className="mt-12" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Part 2: Emma, the manager ── */}
      <section id="manager" className="section section-alt">
        <div className="container-x">
          <Heading eyebrow="Part 2 · The manager" title="Meet Emma" />
          <div className="mt-10 max-w-3xl md:mt-14">
            <PersonaCard person={EMMA} />
          </div>

          <div className="mt-24 md:mt-32">
            <StoryHead face={EMMA} label="Emma · Manager Hub" title="Emma’s view">
              For managers, I used a tool they already know. Emma uses Manager Hub every day to manage her team, so that’s
              where Damien shows up.
            </StoryHead>
            <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-14">
              <Tile screen={HUB.items[0]} group={HUB.group} index={0} className="mx-auto lg:mx-0" />
              <Stagger as="ul" className="grid gap-x-10 border-b border-[var(--hairline)] sm:grid-cols-2 lg:grid-cols-1" stagger={0.06}>
                {EMMA_POINTS.map((p) => (
                  <StaggerItem as="li" key={p.title} className="hairline-t py-5">
                    <h4 className={cardTitle}>{p.title}</h4>
                    <p className="t-body mt-1.5">{p.text}</p>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {HUB.items.slice(1).map((s, i) => (
                <Tile key={s.alt} screen={s} group={HUB.group} index={i + 1} />
              ))}
            </div>
            <Reveal className="mt-10">
              <p className={callout}>
                Pre-boarding includes very personal information, like background check results, immigration status and
                health accommodations. Emma never sees any of that. If something might delay the start date, the right team
                contacts her directly. On Day&nbsp;1, the “Pending start” tag goes away, and Damien is part of her team.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Results ── */}
      <section id="results" className="section overflow-hidden">
        <Ambient variant="c" />
        <div className="container-x relative">
          <Heading eyebrow="Results" title="How I measured success">
            Before launch, I worked with my PM to decide how to measure success.
          </Heading>

          <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-stretch lg:gap-14">
            <Reveal blur={false} className="h-full">
              <div className={cn("flex h-full flex-col rounded-[28px] p-7 md:p-9", inverted)}>
                <p className="t-label !text-current opacity-70">Main measure</p>
                <h3 className="mt-3 text-[1.5rem] font-semibold tracking-[-0.025em]">Day-1 ready rate</h3>
                <p className="mt-2 leading-relaxed opacity-80">
                  New hires who finished every required step a few days before starting.
                </p>
                <p className={cn(display, "mt-auto pt-10 text-[3.2rem] leading-none md:text-[4rem]")}>
                  <span className="opacity-55">40%</span>
                  <span aria-hidden="true" className="mx-3 opacity-55">
                    →
                  </span>
                  <span className="sr-only">to</span>
                  <CountUp value={85} suffix="%" />
                </p>
              </div>
            </Reveal>
            <Stats items={RESULT_STATS} className="sm:grid-cols-2" />
          </div>

          <SubBlock title="Key features">
            <KeyFeatures features={KEY_FEATURES} />
          </SubBlock>
        </div>
      </section>

      {/* ── What's next and what I learned ── */}
      <section className="section section-alt">
        <div className="container-x space-y-28 md:space-y-36">
          <div>
            <Heading title="What I’d do next" />
            <Stagger className="mt-10 grid gap-5 md:mt-14 md:grid-cols-3">
              {NEXT_STEPS.map((item) => (
                <StaggerItem key={item.title} className="h-full">
                  <div className="glass glass-soft glass-rim h-full rounded-[26px] p-7">
                    <h3 className="text-[1.2rem] font-semibold tracking-[-0.022em] text-fg">{item.title}</h3>
                    <p className="t-body mt-2">{item.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <div>
            <Heading title="What I learned" />
            <Stagger className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-10">
              {LEARNED.map((item) => (
                <StaggerItem key={item.title} className="hairline-t pt-6">
                  <h3 className="text-[1.2rem] font-semibold tracking-[-0.022em] text-fg">{item.title}</h3>
                  <p className="t-body mt-2">{item.text}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      <NextProject next={next} />
      <ContactCTA />
      <SectionDock items={DOCK} />
    </article>
  );
}

/* ───────────────────────── parts ───────────────────────── */

/** A round portrait. */
function Face({ person, className, sizes }: { person: Person; className: string; sizes: string }) {
  return (
    <span className={cn("shrink-0 overflow-hidden rounded-full bg-white shadow-[inset_0_0_0_1px_var(--hairline)]", className)}>
      <Img src={person.face} alt="" sizes={sizes} className="h-full w-full object-cover" />
    </span>
  );
}

/** A person's card: portrait, role, name and a short description. */
function PersonaCard({ person }: { person: Person }) {
  return (
    <Reveal blur={false}>
      <div className="surface-card flex flex-col gap-6 p-7 sm:flex-row sm:items-center md:p-8">
        <span className="h-28 w-28 shrink-0 overflow-hidden rounded-full bg-white shadow-[inset_0_0_0_1px_var(--hairline)]">
          <Img src={person.face} alt={person.alt} sizes="112px" className="h-full w-full object-cover" />
        </span>
        <div>
          <span className="inline-block rounded-full bg-[color-mix(in_srgb,var(--brand-blue)_14%,transparent)] px-3 py-1 text-[0.85rem] font-semibold text-fg">
            {person.role}
          </span>
          <h3 className="t-subtitle mt-3">{person.name}</h3>
          <p className="t-body mt-2">{person.text}</p>
        </div>
      </div>
    </Reveal>
  );
}

/** Headline numbers, each over a hairline with its label. */
function Stats({ items, className }: { items: Stat[]; className?: string }) {
  return (
    <Stagger className={cn("grid gap-8 md:gap-10", className)}>
      {items.map((s) => (
        <StaggerItem key={s.label} className="hairline-t pt-6">
          <p className={cn(display, "text-[3.4rem] leading-none text-fg")}>
            <CountUp value={s.value} suffix={s.suffix} />
          </p>
          <p className="mt-3 max-w-[30ch] leading-relaxed text-fg-2">{s.label}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/** Numbered points side by side on wider screens. */
function NumberedPoints({ items, className }: { items: Point[]; className?: string }) {
  return (
    <Stagger as="ol" className={cn("grid gap-8 md:grid-cols-3 md:gap-10", className)}>
      {items.map((s, i) => (
        <StaggerItem as="li" key={s.title} className="hairline-t pt-6">
          <span className="font-[family-name:var(--font-display)] text-[0.95rem] font-semibold tabular-nums text-fg-3">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className={cn(cardTitle, "mt-2")}>{s.title}</h3>
          <p className="t-body mt-2">{s.text}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/** A story's heading: the person's face, the story label and its title, then a lead. */
function StoryHead({ face, label, title, children }: { face: Person; label: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      <Reveal className="flex items-center gap-4">
        <Face person={face} className="h-14 w-14" sizes="56px" />
        <div>
          <p className="t-label">{label}</p>
          <h3 className="t-subtitle mt-1">{title}</h3>
        </div>
      </Reveal>
      {children && (
        <Reveal delay={0.1}>
          <p className="t-body-lg mt-6">{children}</p>
        </Reveal>
      )}
    </div>
  );
}

/** A row of screens. Phones scroll the tiles sideways; wider screens wrap them, centred. */
function Tiles({
  set,
  from = 0,
  to,
  className,
}: {
  set: { items: Screen[]; group: LightboxItem[] };
  from?: number;
  to?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "-mx-[clamp(20px,5vw,44px)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(20px,5vw,44px)] pb-2 no-scrollbar md:mx-0 md:flex-wrap md:justify-center md:gap-6 md:overflow-visible md:px-0 md:pb-0",
        className,
      )}
    >
      {set.items.slice(from, to).map((s, i) => (
        <Tile key={s.alt} screen={s} group={set.group} index={from + i} />
      ))}
    </div>
  );
}

/**
 * A screen on its tile, at its natural proportions, with an optional title and caption below.
 * Phone screens keep their rounded shape and get a soft shadow that follows it.
 */
function Tile({ screen, group, index, className }: { screen: Screen; group: LightboxItem[]; index: number; className?: string }) {
  const shape = SHAPES[screen.shape];
  return (
    <Reveal blur={false} delay={Math.min(index, 4) * 0.06} className={cn("flex shrink-0 snap-center", shape.tile, className)}>
      <figure className="flex w-full flex-col">
        <div className={cn("grid grid-cols-1 place-items-center rounded-[28px] bg-[var(--bg-2)] p-4 md:p-6", shape.box)}>
          <ZoomImage
            group={group}
            index={index}
            sizes={shape.sizes}
            label="screen"
            plain
            className={cn("max-w-full", shape.img)}
            imgClassName={
              shape.cutout ? "drop-shadow-[0_10px_24px_rgba(0,0,0,0.12)]" : "rounded-[12px] shadow-[0_10px_28px_rgba(0,0,0,0.12)]"
            }
          />
        </div>
        {screen.title && (
          <figcaption className="mt-5 px-1">
            <h4 className="text-[1.1rem] font-semibold tracking-[-0.02em] text-fg">{screen.title}</h4>
            {screen.text && <p className="t-body mt-1.5">{screen.text}</p>}
          </figcaption>
        )}
      </figure>
    </Reveal>
  );
}
