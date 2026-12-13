/**
 * The Hermes case study (/projects/11): an AI sign language interpreter for Deaf and hard
 * of hearing associates at Amazon. Its copy follows the Hermes case study deck (v3), in
 * the deck's order; its layout is built from the site's own parts: the scroll-zoom hero,
 * meta card, reveals, lightbox, prototype embed, next-project card and section dock.
 */
import type { ReactNode } from "react";
import { Ambient } from "@/components/Aurora";
import { CaseHero, MetaCard, NextProject } from "@/components/CaseStudyParts";
import { ContactCTA } from "@/components/ContactCTA";
import { Img } from "@/components/Img";
import type { LightboxItem } from "@/components/lightbox-context";
import { PrototypeEmbed } from "@/components/PrototypeEmbed";
import { Reveal, Stagger, StaggerItem } from "@/components/Reveal";
import { SectionDock } from "@/components/SectionDock";
import { Heading, Pairs, SubHead, SummaryCard, ZoomImage } from "@/components/StoryParts";
import { WordsReveal } from "@/components/WordsReveal";
import { nextProjectOf } from "@/data/projects";
import type { PageCaseStudy } from "@/data/types";
import { useTitle } from "@/hooks/useTitle";
import { cn } from "@/lib/cn";
import type { ImageSource } from "@/lib/image";
import { publicUrl } from "@/lib/site";
import anna from "@/assets/hermes/case/anna.webp?responsive";
import associates from "@/assets/hermes/case/associates.webp?responsive";
import avatarRig from "@/assets/hermes/case/avatar-rig.webp?responsive";
import feedbackQr from "@/assets/hermes/case/feedback-qr.webp?responsive";
import flowAnna from "@/assets/hermes/case/flow-anna.webp?responsive";
import flowJohn from "@/assets/hermes/case/flow-john.webp?responsive";
import fullscreen from "@/assets/hermes/case/fullscreen.webp?responsive";
import icons from "@/assets/hermes/case/icons.webp?responsive";
import interpreter from "@/assets/hermes/case/interpreter.webp?responsive";
import iterations from "@/assets/hermes/case/iterations.webp?responsive";
import john from "@/assets/hermes/case/john.webp?responsive";
import landing from "@/assets/hermes/case/landing.webp?responsive";
import mavisCart from "@/assets/hermes/case/mavis-cart.webp?responsive";
import menuStates from "@/assets/hermes/case/menu-states.webp?responsive";
import processMap from "@/assets/hermes/case/process.webp?responsive";
import releaseMlp from "@/assets/hermes/case/release-mlp.webp?responsive";
import releasePreMlp from "@/assets/hermes/case/release-pre-mlp.webp?responsive";
import session from "@/assets/hermes/case/session.webp?responsive";
import setup from "@/assets/hermes/case/setup.webp?responsive";
import siteVisits from "@/assets/hermes/case/site-visits.webp?responsive";
import solution from "@/assets/hermes/case/solution.webp?responsive";
import survey from "@/assets/hermes/case/survey.webp?responsive";
import testing from "@/assets/hermes/case/testing.webp?responsive";
import transcript from "@/assets/hermes/case/transcript.webp?responsive";
import wireframes from "@/assets/hermes/case/wireframes.webp?responsive";

const HERO_ALT = "Hermes logo: six hands fingerspelling H-E-R-M-E-S over an orange smile arrow, on navy";

const DOCK = [
  { id: "overview", label: "Overview" },
  { id: "research", label: "Research" },
  { id: "scope", label: "Scope" },
  { id: "design", label: "Design" },
  { id: "prototype", label: "Prototype" },
  { id: "launch", label: "Launch" },
  { id: "results", label: "Results" },
];

const display = "font-[family-name:var(--font-display)] font-semibold tracking-[-0.04em]";
/** Inverted panel: dark in the light theme, a raised surface in the dark theme. */
const inverted = "bg-fg text-bg dark:bg-surface dark:text-fg dark:shadow-[inset_0_0_0_1px_var(--hairline-strong)]";
/** The product's own blue, as in the deck's numbered markers. */
const productBlue = "bg-[#1768c9] text-white";

const SPLIT_SIZES = "(min-width: 1024px) 620px, 94vw";
const WIDE_SIZES = "(min-width: 1200px) 1120px, 94vw";

type Shot = { name: string; src: ImageSource; alt: string };
/** Images that page together in the lightbox. */
const group = (id: string, shots: Shot[]): LightboxItem[] => shots.map(({ name, src, alt }) => ({ key: `${id}-${name}`, src, alt }));

const ASSOCIATES = group("associates", [
  { name: "photos", src: associates, alt: "Four photos of Amazon associates in safety vests at work, one of them signing" },
]);
const SOLUTION = group("solution", [
  {
    name: "session",
    src: solution,
    alt: "Hermes session on a laptop: an AI avatar signing, with the caption “How are you all doing today?” and a control bar below",
  },
]);
const RESEARCH = group("research", [
  {
    name: "process",
    src: processMap,
    alt: "Process map in five phases: discovery and requirements, North Star flows and low-fidelity designs, reviews, usability testing and iteration, and leadership reviews and handoffs",
  },
  {
    name: "visits",
    src: siteVisits,
    alt: "Ten photos from site visits: a fulfillment center entrance at night, the GEG2 site sign, a break room with associates, warehouse aisles, a MAVIS cart with a large display, and associates at workstations",
  },
]);
const MAVIS = group("mavis", [
  { name: "cart", src: mavisCart, alt: "A MAVIS cart on the warehouse floor: a rolling stand with a large display, labeled “MAVIS cart”" },
]);
const DESIGN = group("design", [
  {
    name: "iterations",
    src: iterations,
    alt: "Screens from three design rounds, labeled First, Second and Third, moving from gray wireframes to the final high-fidelity session and survey screens",
  },
  { name: "wireframes", src: wireframes, alt: "Grayscale wireframes in three columns labeled Configure, Session and Feedback" },
  {
    name: "landing",
    src: landing,
    alt: "Hermes landing page on a laptop: “Welcome to Hermes!” with two options, Start a new session and Join a session",
  },
  {
    name: "setup",
    src: setup,
    alt: "The Start a session window on a laptop: session type set to Start Up Meeting, captions in English, the built-in mic selected with a live input level meter, a consent checkbox, and a Start session button",
  },
  {
    name: "session",
    src: session,
    alt: "The Hermes session screen: a signing avatar in the center, the caption “How are you all doing today?”, a control bar at the bottom right, and the note “Hermes may not always be accurate” below",
  },
  {
    name: "transcript",
    src: transcript,
    alt: "The session screen with the transcript panel open beside the avatar, each line with a timestamp",
  },
  {
    name: "interpreter",
    src: interpreter,
    alt: "The Choose your interpreter window, showing five avatars of different backgrounds to pick from",
  },
  { name: "fullscreen", src: fullscreen, alt: "Full screen mode: the avatar and transcript fill the whole display, with no app header" },
  {
    name: "survey",
    src: survey,
    alt: "The Help us improve survey: two ratings from 1 to 5, for the overall experience and the quality of interpretation, with Maybe later and Submit buttons",
  },
  { name: "qr", src: feedbackQr, alt: "Help us improve: a QR code to scan for detailed feedback, with Cancel and Confirm buttons" },
  {
    name: "icons",
    src: icons,
    alt: "Custom icons for transcript, closed captions, settings, full screen and interpreter, each paired with its tooltip, and the finished control bar",
  },
  {
    name: "states",
    src: menuStates,
    alt: "A grid of the caption size and caption language menus in rest, hover, press and focus states, each selected and not selected",
  },
  {
    name: "avatar",
    src: avatarRig,
    alt: "A realistic avatar’s face next to a diagram of its facial rig, with yellow control points for the brows, eyes, mouth, lips and neck",
  },
]);
const LAUNCH = group("launch", [
  {
    name: "testing",
    src: testing,
    alt: "Two photos from usability sessions in a site training room: associates and the design team at tables, with Hermes on a projector screen",
  },
  {
    name: "pre-mlp",
    src: releasePreMlp,
    alt: "The pre-MLP session screen: large captions fill the main area, with no avatar, and a transcript panel with timestamps sits on the right",
  },
  {
    name: "mlp",
    src: releaseMlp,
    alt: "The MLP session screen: the signing avatar fills the main area with a caption under it, and the same transcript panel sits on the right",
  },
]);

/** The session screen's four principles, with where the deck marks each one (percent of the screen). */
const SESSION_POINTS: Array<{ title: string; text: string; x: number; y: number }> = [
  { title: "Visibility", text: "The signing avatar comes first, sized for a large shared screen", x: 63.46, y: 28.53 },
  { title: "Legibility", text: "Large, high-contrast captions, on by default", x: 30.19, y: 77.03 },
  { title: "Trust", text: "A clear note that the interpretation is AI-generated and may not always be accurate", x: 30.19, y: 92.72 },
  {
    title: "User control",
    text: "Transcript, captions and interpreter in one bar. Caption size, language and full screen in Settings.",
    x: 73.08,
    y: 86.16,
  },
];

const FLOW: Array<{ title: string; text: string; who?: { name: string; src: ImageSource } }> = [
  { title: "Set up", text: "A MAVIS cart, or a laptop for trainings", who: { name: "John", src: flowJohn } },
  { title: "Open", text: "The Hermes web app, in a browser" },
  { title: "Sign in", text: "Automatic, with single sign-on" },
  { title: "Settings", text: "Session type, language and audio input" },
  { title: "Start or join", text: "A new session, or one already running" },
  { title: "Session", text: "The avatar signs, with captions and a transcript", who: { name: "Anna", src: flowAnna } },
  { title: "End", text: "At any time" },
  { title: "Feedback", text: "A short survey" },
];

export default function HermesCaseStudy({ project }: { project: PageCaseStudy }) {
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
                <p className="t-eyebrow">UX | Product design | Research | AI accessibility</p>
              </Reveal>
              <Reveal delay={0.05}>
                <p className="t-label mt-6 !text-fg">Hermes</p>
              </Reveal>
              <WordsReveal as="h1" text={project.title} className="t-headline mt-3" delay={0.05} stagger={0.05} />
              <Reveal delay={0.25}>
                <p className="t-lead mt-6 max-w-2xl">
                  Hermes is an AI sign language interpreter for Deaf and hard of hearing (DHH) associates at Amazon. The
                  goal was for them to get the same information as everyone else, every day, without having to ask for it.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.2} blur={false}>
              <MetaCard
                items={[
                  ["Company", "Amazon", "Disability and Leave Services"],
                  ["My role", "Lead Product Designer", "From the first research visit to the long-term vision"],
                  ["Timeline", "10 months", "2025"],
                  ["Users", "3,500+ DHH associates", "In the US"],
                  ["Platform", "Web app", "On MAVIS carts and laptops"],
                ]}
              />
            </Reveal>
          </div>

          <Reveal className="mt-14 md:mt-20">
            <h2 className="t-subtitle">The short version</h2>
          </Reveal>
          <Stagger className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              {
                label: "Problem",
                text: "There aren’t enough sign language interpreters. At Amazon, 20–40% of interpreter requests went unfilled, so DHH associates missed safety updates and waited for trainings.",
              },
              {
                label: "What I did",
                text: "As Lead Product Designer, I framed the problem, ran research with DHH associates, defined the product, and designed and delivered the MLP.",
              },
              {
                label: "Result",
                text: "In pilot sites, coverage for daily meetings rose from about 60% to over 90%, and setting up a session takes under a minute.",
              },
            ].map((item) => (
              <StaggerItem key={item.label} className="h-full">
                <SummaryCard item={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ── Context: my role, the problem, the users, the cost ── */}
      <section id="overview" className="section section-alt">
        <div className="container-x space-y-28 md:space-y-36">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <Heading eyebrow="Context" title="My role" />
              <Lead>
                <b className="font-semibold text-fg">Lead Product Designer,</b> from the first research visit to the
                long-term vision.
              </Lead>
              <Lead>
                Much of my work was bringing clarity: keeping the team grounded in what users needed, and getting everyone
                to agree on what success meant.
              </Lead>
            </div>
            <div className="space-y-10">
              <ListBlock
                label="What I owned"
                items={[
                  "Problem framing",
                  "Research with Deaf and hard of hearing associates",
                  "Product definition",
                  "MLP design and delivery",
                  "Long-term vision",
                ]}
              />
              <ListBlock
                label="Who I worked with"
                items={["Product, engineering, accessibility and legal", "Interpreters and accessibility specialists"]}
              />
            </div>
          </div>

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <Heading eyebrow="The problem" title="Not enough interpreters" />
              <Lead>
                There’s a worldwide shortage of sign language interpreters, and little awareness of Deaf culture at work.
              </Lead>
              <Lead>At Amazon, associates missed safety updates, waited for trainings, and took less part in daily meetings.</Lead>
            </div>
            <div>
              <Label>At Amazon</Label>
              <StatRows
                rows={[
                  ["20–40%", "of requests to third-party vendors went unfilled"],
                  ["11–79%", "unfilled, varying by use case"],
                  ["0%", "fill rate at our Reno, Nevada site"],
                ]}
              />
            </div>
          </div>

          <Split media={<ZoomByName group={ASSOCIATES} name="photos" sizes={SPLIT_SIZES} />}>
            <Heading eyebrow="The users" title="Over 3,500 associates" />
            <Lead>
              Deaf and hard of hearing (DHH) associates in the US who need interpreters, many of them several times a day.
            </Lead>
            <ListBlock
              className="mt-8"
              label="What gets in the way"
              items={["Manual booking", "Last-minute cancellations", "No backup when a session falls through"]}
            />
          </Split>

          {/* Phones read title, figures, then the text that refers to them; wide screens put the figures beside. */}
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-0">
            <div>
              <Heading eyebrow="The cost" title="The business case" />
            </div>
            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <Label>Spent on sign language services</Label>
              <StatRows
                rows={[
                  ["~$70M", "in 2024"],
                  ["~$100M", "in 2025"],
                ]}
              />
            </div>
            <div>
              <Lead>Even with that spend, access was inconsistent and coverage had gaps.</Lead>
              <ListBlock
                className="mt-8"
                label="Risks it left open"
                items={["Accessibility and inclusion", "Legal", "Culture", "Operations"]}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── What Hermes does ── */}
      <section className="section">
        <div className="container-x">
          <Split media={<ZoomByName group={SOLUTION} name="session" sizes={SPLIT_SIZES} />}>
            <Heading eyebrow="The solution" title="What Hermes does" />
            <Lead>An AI avatar interprets speech into ASL in real time, with live captions and a transcript.</Lead>
            <Lead>Human interpreters stay the first choice. Hermes covers the meetings they can’t.</Lead>
            <Note>
              We built it after a build-versus-buy review. Nothing on the market met Amazon’s scale, speed and range of use
              cases.
            </Note>
          </Split>
        </div>
      </section>

      {/* ── Research ── */}
      <section id="research" className="section section-alt overflow-hidden">
        <Ambient variant="b" />
        <div className="container-x relative">
          <div className="max-w-3xl">
            <Heading eyebrow="Research" title="How I worked" />
            <Lead>Every phase included DHH associates: focus groups, site visits and usability tests.</Lead>
            <Lead>
              Engineering got the MLP designs early, so they could start sooner and flag problems while changes were cheap.
            </Lead>
            <Note>Each phase ended with product, accessibility and legal reviews.</Note>
          </div>
          <Reveal blur={false} className="mt-10 md:mt-14">
            <ZoomByName group={RESEARCH} name="process" sizes={WIDE_SIZES} />
          </Reveal>

          <Block>
            <Split media={<ZoomByName group={RESEARCH} name="visits" sizes={SPLIT_SIZES} />}>
              <SubHead title="Site visits, day and night shifts" />
              <Lead>I ran research on both shifts and brought the core team with me, so nobody had to imagine the problem.</Lead>
              <Lead>The biggest unknown was whether DHH associates would trust AI-generated signing at all.</Lead>
            </Split>
          </Block>

          <Block>
            <SubHead title="What I asked" />
            <Stagger as="ul" className="mt-6 border-b border-[var(--hairline)]" stagger={0.06}>
              {[
                ["At work", ["“What does your typical workday look like?”", "“How can Start Up Meetings be improved for you?”"]],
                [
                  "Outside work",
                  [
                    "“In your daily life, how do you communicate with hearing people?”",
                    "“What works well outside of Amazon that you wish you had at work?”",
                  ],
                ],
                [
                  "Technology",
                  ["“Have you used an ASL avatar before? What did you like or dislike?”", "“How big would you want this on your screen?”"],
                ],
              ].map(([topic, questions]) => (
                <StaggerItem
                  as="li"
                  key={topic as string}
                  className="hairline-t grid gap-2 py-5 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8 md:py-6"
                >
                  <h4 className="font-semibold tracking-[-0.016em] text-fg">{topic}</h4>
                  <div className="space-y-1.5">
                    {(questions as string[]).map((q) => (
                      <p key={q} className="t-body-lg">
                        {q}
                      </p>
                    ))}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Note>
              I also showed three avatar examples, one at a time and then side by side, and asked people what each one was
              saying.
            </Note>
          </Block>

          <Block>
            <SubHead title="13 findings from the site visits" />
            <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-12">
              <ListBlock
                label="Shaped Hermes"
                items={[
                  "Interpreters often unavailable",
                  "Night shift had even less support",
                  "Captions and phone apps already in use",
                  "Not everyone uses ASL (SEE, PSE)",
                  "Human interpreters still preferred",
                  "Noise and distance hurt remote interpreting",
                  "Mixed trust in new technology",
                  "Avatars can feel glitchy or impersonal",
                ]}
              />
              <ListBlock
                label="Bigger than Hermes"
                items={[
                  "Sites often don’t know a DHH hire is coming",
                  "Managers need Deaf culture training",
                  "Mixed feelings about red safety vests",
                  "Managers don’t know the tools that exist",
                  "Slower career growth than hearing peers",
                ]}
              />
            </div>
          </Block>

          <Block>
            <SubHead title="What research changed" />
            <Pairs
              className="mt-6"
              head={["We started with", "Research showed"]}
              rows={[
                ["An AI innovation project", "A need for reliable, everyday access"],
                ["Improving signing quality", "Many associates had no interpretation at all"],
                ["Training modules first", "The most urgent need was in short safety briefings"],
                ["Two-way AI conversation", "One-way communication felt safer and more credible"],
              ]}
            />
            <Note>Also: night-shift associates were hit hardest, and captions mattered even to people who don’t sign.</Note>
          </Block>

          <Reveal className="mt-20 md:mt-28" blur={false}>
            <figure className={cn("rounded-[32px] p-8 md:p-14", inverted)}>
              <figcaption className="t-label !text-current opacity-70">The question I put to the team</figcaption>
              <blockquote
                className={cn(display, "mt-4 max-w-4xl text-[clamp(1.6rem,1.1rem+2vw,2.6rem)] leading-[1.15]")}
              >
                How do we make sure Deaf and hard of hearing associates get the same information as everyone else, every
                day, in a way they trust?
              </blockquote>
              <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed opacity-80">
                That changed what success meant. Success meant associates could count on Hermes every day. A perfect avatar
                mattered less.
              </p>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ── Scope: the first use case, the people, the flow, the hardware ── */}
      <section id="scope" className="section">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <Heading eyebrow="Scope" title="Start Up Meetings first" />
              <Lead>
                Short briefings before each shift, where managers share safety updates, daily goals and priorities.
              </Lead>
              <Lead>The team first wanted to start with training modules. Research pointed here instead.</Lead>
            </div>
            <div>
              <Label>Why start here</Label>
              <Reasons
                items={[
                  ["They happen every day", "Before every shift, so Hermes gets used and tested often"],
                  ["They’re time-sensitive", "Safety updates can’t wait for an interpreter to be booked"],
                  ["They’re mostly one-way", "The manager speaks and associates follow along"],
                  ["An AI mistake does the least harm", "Messages are short, and captions are there as a backup"],
                ]}
              />
            </div>
          </div>

          <Block>
            <SubHead title="Anna and John" />
            <Stagger className="mt-8 grid gap-10 md:grid-cols-2 md:gap-12">
              <StaggerItem>
                <Persona
                  name="Anna"
                  role="Deaf associate"
                  portrait={anna}
                  alt="Line drawing of Anna, a woman with short hair tied up, in a soft blue and peach circle"
                  items={[
                    "Wants the same information as her coworkers, at the same time",
                    "Doesn’t want to rely on favors or summaries",
                    "Struggles to keep up at Start Up Meetings when no interpreter is there",
                  ]}
                />
              </StaggerItem>
              <StaggerItem>
                <Persona
                  name="John"
                  role="Manager who runs Start Up Meetings"
                  portrait={john}
                  alt="Line drawing of John, a man with combed-back hair and stubble, in a soft blue and peach circle"
                  items={["Responsible for keeping everyone informed", "Needs tools that don’t slow him down", "Needs something that just works"]}
                />
              </StaggerItem>
            </Stagger>
            <Reveal className="mt-10">
              <p className="t-body-lg font-semibold !text-fg">Hermes works when neither of them has to think about accessibility.</p>
            </Reveal>
          </Block>

          <Block>
            <SubHead title="User flow" />
            <Stagger as="ol" className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4 md:gap-x-6" stagger={0.05}>
              {FLOW.map((step, i) => (
                <StaggerItem as="li" key={step.title}>
                  <div className="flex h-14 items-end">
                    {step.who && (
                      <span className="flex items-center gap-2.5">
                        <Img
                          src={step.who.src}
                          alt=""
                          sizes="48px"
                          className="h-12 w-12 rounded-full bg-[#f4f4f4] object-cover object-top"
                        />
                        <span className="text-[0.92rem] font-semibold text-fg">{step.who.name}</span>
                      </span>
                    )}
                  </div>
                  <div className="mt-3 border-t-[3px] border-fg pt-4">
                    <p className="text-[0.92rem] font-semibold tabular-nums text-[var(--brand-blue)]">{i + 1}</p>
                    <h4 className="mt-1 text-[1.1rem] font-semibold leading-snug tracking-[-0.018em] text-fg">{step.title}</h4>
                    <p className="t-body mt-1 text-[0.95rem]">{step.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </Block>

          <Block>
            <Split
              media={<ZoomByName group={MAVIS} name="cart" sizes="(min-width: 1024px) 420px, 94vw" className="mx-auto max-w-[420px]" />}
            >
              <SubHead title="No new hardware" />
              <Lead>
                Sites already had MAVIS carts with a large display for remote interpreting. Hermes runs in a browser on the
                same cart.
              </Lead>
              <ListBlock
                className="mt-8"
                label="Why it mattered"
                items={[
                  "Adoption depends on how easy something is",
                  "Managers skip tools that feel like extra work",
                  "Accessibility has to fit how the site runs",
                ]}
              />
            </Split>
          </Block>
        </div>
      </section>

      {/* ── Design: rounds, wireframes, the final screens and the parts behind them ── */}
      <section id="design" className="section section-alt">
        <div className="container-x">
          <Split media={<ZoomByName group={DESIGN} name="iterations" sizes={SPLIT_SIZES} />}>
            <Heading eyebrow="Design" title="Three rounds" />
            <RuledList
              className="mt-8"
              items={[
                <>
                  <b className="font-semibold">First:</b> layout and basic functions
                </>,
                <>
                  <b className="font-semibold">Second:</b> usability fixes, a few experiments, more features
                </>,
                <>
                  <b className="font-semibold">Third:</b> high fidelity, built on what testing showed
                </>,
              ]}
            />
            <Note>
              Feedback from DHH associates set the avatar size, the caption contrast, the screen layout and how the avatar
              moves.
            </Note>
          </Split>

          <Block>
            <Split reverse media={<ZoomByName group={DESIGN} name="wireframes" sizes={SPLIT_SIZES} />}>
              <SubHead title="Wireframes first" />
              <Lead>Before any visual design, I laid out the whole app in three stages: configure, session and feedback.</Lead>
              <Lead>Each screen does one job, so it reads easily on a shared display.</Lead>
            </Split>
          </Block>

          <Block>
            <Split media={<ZoomByName group={DESIGN} name="landing" sizes={SPLIT_SIZES} />}>
              <SubHead title="Start or join" />
              <Lead>Two clear choices: start a new session, or join one that’s already running.</Lead>
              <Note>Start and Join are patterns people already know. In testing, that meant faster onboarding and fewer errors.</Note>
            </Split>
          </Block>

          <Block>
            <Split reverse media={<ZoomByName group={DESIGN} name="setup" sizes={SPLIT_SIZES} />}>
              <SubHead title="Quick setup" />
              <Lead>Defaults are preselected. Most of the time, John just presses Start session.</Lead>
              <Reasons
                className="mt-6"
                items={[
                  ["Input level meter", "Background noise hurt accuracy, so John can check the mic before starting"],
                  ["Consent", "Voice and transcripts are stored to improve the service, so people agree first"],
                ]}
              />
            </Split>
          </Block>

          <Block>
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
              <div>
                <SubHead title="The session screen" />
                <Stagger as="ol" className="mt-6 space-y-5" stagger={0.06}>
                  {SESSION_POINTS.map((p, i) => (
                    <StaggerItem as="li" key={p.title} className="flex gap-4">
                      <Marker n={i + 1} />
                      <div>
                        <h4 className="text-[1.1rem] font-semibold leading-snug tracking-[-0.018em] text-fg">{p.title}</h4>
                        <p className="t-body mt-1">{p.text}</p>
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
              <Reveal blur={false} className="relative">
                <ZoomByName group={DESIGN} name="session" sizes={SPLIT_SIZES} />
                {/* The numbers from the list, where the deck marks them; the list carries the meaning. */}
                {SESSION_POINTS.map((p, i) => (
                  <span
                    key={p.title}
                    aria-hidden="true"
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  >
                    <Marker n={i + 1} ring />
                  </span>
                ))}
              </Reveal>
            </div>
          </Block>

          <Block>
            <Stagger className="grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              <StaggerItem>
                <ScreenCard group={DESIGN} name="transcript" title="Live transcript" lead="The transcript opens next to the avatar, with a timestamp on every line.">
                  If Anna misses something, she can catch up on her own, without asking a coworker.
                </ScreenCard>
              </StaggerItem>
              <StaggerItem>
                <ScreenCard group={DESIGN} name="interpreter" title="Choose an interpreter" lead="Associates can pick the interpreter they prefer.">
                  The avatars represent a mix of racial and ethnic backgrounds.
                </ScreenCard>
              </StaggerItem>
              <StaggerItem>
                <ScreenCard group={DESIGN} name="fullscreen" title="Full screen" lead="The avatar, captions and transcript take up the whole display.">
                  Distance from the screen was a known problem with remote interpreting. A bigger avatar makes facial
                  expressions and hand shapes easier to read.
                </ScreenCard>
              </StaggerItem>
            </Stagger>
          </Block>

          <Block>
            <Stagger className="grid gap-10 md:grid-cols-2 md:gap-6">
              <StaggerItem>
                <ScreenCard
                  group={DESIGN}
                  name="survey"
                  title="Feedback survey"
                  lead="Two quick ratings: the overall experience, and the quality of the interpretation."
                >
                  The answers fed accuracy data into the model and into our roadmap.
                </ScreenCard>
              </StaggerItem>
              <StaggerItem>
                <ScreenCard group={DESIGN} name="qr" title="Detailed feedback" lead="A QR code opens a longer feedback form on the associate’s own phone.">
                  Many associates already used phone apps to communicate at work.
                </ScreenCard>
              </StaggerItem>
            </Stagger>
          </Block>

          <Block>
            <Split media={<ZoomByName group={DESIGN} name="icons" sizes="(min-width: 1024px) 520px, 94vw" className="mx-auto max-w-[520px]" />}>
              <SubHead title="Icons with tooltips" />
              <Lead>Hermes needed icons the design system didn’t have, like transcript and closed captions.</Lead>
              <Lead>Every icon shows a tooltip on hover, so nobody has to guess what it does.</Lead>
              <Note>The key controls sit together in one bar, where they’re quick to reach.</Note>
            </Split>
          </Block>

          <Block>
            <Split
              reverse
              media={<ZoomByName group={DESIGN} name="states" sizes="(min-width: 1024px) 540px, 94vw" className="mx-auto max-w-[540px]" />}
            >
              <SubHead title="Settings menu states" />
              <Lead>
                The caption size and language menus in every state: rest, hover, press and focus, selected and not selected.
              </Lead>
              <Note>Clear focus states matter for people who use a keyboard.</Note>
            </Split>
          </Block>

          <Block>
            <Split media={<ZoomByName group={DESIGN} name="avatar" sizes={SPLIT_SIZES} />}>
              <SubHead title="The avatar" />
              <Lead>The hardest problem was getting facial expressions right while the avatar signs.</Lead>
              <Lead>
                I built the avatars with Unreal Engine MetaHumans: realistic faces, from a mix of racial and ethnic
                backgrounds.
              </Lead>
              <Note>On the right is the facial rig, with the control points used for animation.</Note>
            </Split>
          </Block>
        </div>
      </section>

      {/* ── Prototype (from the previous version of this page) ── */}
      <section id="prototype" className="section">
        <div className="container-x">
          <Heading title="Prototype" />
          <Reveal className="mt-10 md:mt-14" blur={false}>
            <PrototypeEmbed
              src={publicUrl("prototypes/hermes-avatar.html")}
              title="Hermes prototype: a live AI-interpreted session"
            />
          </Reveal>
        </div>
      </section>

      {/* ── Launch: testing, what it changed, how Hermes shipped ── */}
      <section id="launch" className="section section-alt">
        <div className="container-x">
          <Split
            media={<ZoomByName group={LAUNCH} name="testing" sizes="(min-width: 1024px) 440px, 94vw" className="mx-auto max-w-[440px]" />}
          >
            <Heading eyebrow="Launch" title="Testing on site" />
            <Lead>Qualitative tests with DHH associates and area managers, at the sites where they work.</Lead>
            <ListBlock
              className="mt-8"
              label="How I ran it"
              items={["4–6 DHH associates, plus one extra in case someone drops out", "Scheduled a week ahead", "Area managers interviewed too"]}
            />
            <Note>
              Watching people use Hermes showed small moments of discomfort, things they misread, and moments of delight.
            </Note>
          </Split>

          <Block>
            <SubHead title="What testing changed" />
            <Pairs
              className="mt-6"
              head={["What we learned", "What I changed"]}
              rows={[
                ["Speed and simplicity drive adoption", "One setup screen, with defaults preselected"],
                ["Large screens help people understand", "A layout for MAVIS carts, with a bigger avatar and more spacing"],
                ["Captions are essential", "Captions always on by default, with size controls"],
                ["Trust in AI is fragile", "A visible disclaimer, and captions and a transcript next to the avatar"],
                ["Noise affects accuracy", "An audio input check and simpler mic selection"],
                ["Familiar patterns reduce effort", "Start and Join, and fewer controls"],
              ]}
            />
          </Block>

          <Block>
            <SubHead title="Captions first, then the avatar">
              Engineering hit technical limits with the avatar, so we shipped captions and the transcript first. That kept the
              roadmap date without putting an unfinished avatar in front of associates who were already skeptical.
            </SubHead>
            <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-6">
              <Reveal blur={false}>
                <figure>
                  <figcaption className="mb-3 text-[1.05rem] text-fg-2">
                    <b className="mr-2 font-semibold text-fg">Pre-MLP</b>Captions and live transcript
                  </figcaption>
                  <ZoomByName group={LAUNCH} name="pre-mlp" sizes="(min-width: 768px) 540px, 94vw" />
                </figure>
              </Reveal>
              <Reveal blur={false} delay={0.08}>
                <figure>
                  <figcaption className="mb-3 text-[1.05rem]">
                    <b className="mr-2 font-semibold text-fg">MLP</b>
                    <span className="font-semibold text-[var(--brand-blue)]">Signing avatar added</span>
                  </figcaption>
                  <ZoomByName group={LAUNCH} name="mlp" sizes="(min-width: 768px) 540px, 94vw" />
                </figure>
              </Reveal>
            </div>
          </Block>
        </div>
      </section>

      {/* ── Results ── */}
      <section id="results" className="section overflow-hidden">
        <Ambient variant="c" />
        <div className="container-x relative">
          <Heading eyebrow="Impact" title="Results" />
          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 md:mt-14 lg:grid-cols-4">
            {[
              ["90%+", "Coverage for daily meetings in pilot sites, up from about 60%"],
              ["30–40%", "More real-time participation in meetings"],
              ["< 1 min", "To set up a session, with 50–60% less effort"],
              ["80%+", "Confidence and repeat usage"],
            ].map(([n, text]) => (
              <StaggerItem key={n} className="h-full">
                <div className="glass glass-rim h-full rounded-[28px] p-7">
                  <p className={cn(display, "whitespace-nowrap text-[clamp(2.4rem,1.9rem+1.6vw,3.2rem)] leading-none text-fg")}>{n}</p>
                  <p className="t-body mt-3">{text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <div className="mt-14 grid gap-10 md:grid-cols-2 md:gap-12">
            <ListBlock
              label="Other results"
              items={[
                "Equal access on every shift, including nights",
                "20–25% fewer onboarding delays caused by interpreter availability",
                "Less need for interpreters in 20–30% of high-frequency use cases",
              ]}
            />
            <ListBlock
              label="What associates told us"
              items={["They felt less anxious in meetings", "They felt more confident they weren’t missing safety information"]}
            />
          </div>
        </div>
      </section>

      {/* ── What I learned ── */}
      <section className="section section-alt">
        <div className="container-x">
          <Heading eyebrow="Reflection" title="What I learned" />
          <Stagger as="ol" className="mt-10 border-b border-[var(--hairline)] md:mt-14" stagger={0.06}>
            {[
              [
                "Let research set the direction",
                "It moved us from training modules to Start Up Meetings, and showed what not to build yet, like two-way conversation.",
              ],
              ["Start where an AI mistake does the least harm", "And be honest about what the AI can’t do yet."],
              ["Cut what doesn’t help people understand", "If a screen or a control didn’t help someone follow the meeting, I removed it."],
            ].map(([title, text]) => (
              <StaggerItem
                as="li"
                key={title}
                className="hairline-t grid gap-2 py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12 md:py-9"
              >
                <h3 className="text-[clamp(1.3rem,1.1rem+0.7vw,1.7rem)] font-semibold leading-snug tracking-[-0.024em] text-fg">
                  {title}
                </h3>
                <p className="t-body-lg">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-10 md:mt-14">
            <p className="t-lead max-w-3xl !text-fg">
              My biggest lesson was that good accessibility work is often about doing less, with more care.
            </p>
          </Reveal>
        </div>
      </section>

      <NextProject next={next} />
      <ContactCTA />
      <SectionDock items={DOCK} />
    </article>
  );
}

/* ───────────────────────── parts ───────────────────────── */

function Lead({ children }: { children: ReactNode }) {
  return (
    <Reveal delay={0.1}>
      <p className="t-body-lg mt-4">{children}</p>
    </Reveal>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <Reveal delay={0.12}>
      <p className="t-body mt-5 max-w-3xl">{children}</p>
    </Reveal>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <p className="t-label">{children}</p>;
}

/** Space between blocks inside a section. */
function Block({ children }: { children: ReactNode }) {
  return <div className="mt-24 md:mt-32">{children}</div>;
}

/** Text beside an image; `reverse` puts the image first on wide screens. */
function Split({ media, reverse = false, children }: { media: ReactNode; reverse?: boolean; children: ReactNode }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={cn(reverse && "lg:order-2")}>{children}</div>
      <Reveal blur={false} className={cn(reverse && "lg:order-1")}>
        {media}
      </Reveal>
    </div>
  );
}

function RuledList({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <Stagger as="ul" className={cn("border-b border-[var(--hairline)]", className)} stagger={0.05}>
      {items.map((item, i) => (
        <StaggerItem as="li" key={i} className="hairline-t py-3.5 text-[1.02rem] leading-snug text-fg">
          {item}
        </StaggerItem>
      ))}
    </Stagger>
  );
}

function ListBlock({ label, items, className }: { label: string; items: string[]; className?: string }) {
  return (
    <div className={className}>
      <Reveal>
        <Label>{label}</Label>
      </Reveal>
      <RuledList className="mt-3" items={items} />
    </div>
  );
}

/** Big figures with a label beside each; every figure shares one column, as wide as the widest. */
function StatRows({ rows }: { rows: Array<[figure: string, label: string]> }) {
  return (
    <Stagger className="mt-3 grid grid-cols-[max-content_minmax(0,1fr)] border-b border-[var(--hairline)]" stagger={0.06}>
      {rows.map(([figure, label]) => (
        <StaggerItem key={figure} className="hairline-t col-span-2 grid grid-cols-subgrid items-center gap-x-6 py-6">
          <p className={cn(display, "whitespace-nowrap text-[clamp(2.4rem,1.8rem+2.2vw,3.8rem)] leading-none text-fg")}>{figure}</p>
          <p className="t-body-lg">{label}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

function Reasons({ items, className }: { items: Array<[title: string, text: string]>; className?: string }) {
  return (
    <Stagger as="ul" className={cn("mt-3 border-b border-[var(--hairline)]", className)} stagger={0.06}>
      {items.map(([title, text]) => (
        <StaggerItem as="li" key={title} className="hairline-t py-4">
          <h4 className="text-[1.08rem] font-semibold leading-snug tracking-[-0.016em] text-fg">{title}</h4>
          <p className="t-body mt-1">{text}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

function Persona({
  name,
  role,
  portrait,
  alt,
  items,
}: {
  name: string;
  role: string;
  portrait: ImageSource;
  alt: string;
  items: string[];
}) {
  return (
    <div>
      <div className="flex items-center gap-5">
        <Img src={portrait} alt={alt} sizes="112px" className="h-28 w-28 shrink-0 rounded-[24px] bg-[#f4f4f4] object-cover" />
        <div>
          <h4 className="t-subtitle">{name}</h4>
          <p className="t-body mt-1">{role}</p>
        </div>
      </div>
      <RuledList className="mt-6" items={items} />
    </div>
  );
}

/** A numbered marker in the product's blue; `ring` outlines it for placing on a screen. */
function Marker({ n, ring = false }: { n: number; ring?: boolean }) {
  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-full text-[0.9rem] font-semibold tabular-nums",
        productBlue,
        ring && "border-[3px] border-[#f4f4f4] shadow-[0_2px_8px_rgb(0_0_0/0.25)] max-sm:h-7 max-sm:w-7 max-sm:border-2 max-sm:text-[0.75rem]",
      )}
    >
      {n}
    </span>
  );
}

/** One image of a lightbox group, found by its name (keys are "group-name"; group ids have no hyphen). */
function ZoomByName({ group: items, name, sizes, className }: { group: LightboxItem[]; name: string; sizes: string; className?: string }) {
  const index = items.findIndex((item) => item.key.slice(item.key.indexOf("-") + 1) === name);
  return <ZoomImage group={items} index={index} sizes={sizes} className={className} />;
}

/** A product screen with its title, a lead and a note under it. */
function ScreenCard({
  group: items,
  name,
  title,
  lead,
  children,
}: {
  group: LightboxItem[];
  name: string;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <figure>
      <ZoomByName group={items} name={name} sizes="(min-width: 1024px) 360px, (min-width: 768px) 46vw, 94vw" />
      <figcaption className="mt-5 px-1">
        <h3 className="text-[1.2rem] font-semibold leading-snug tracking-[-0.02em] text-fg">{title}</h3>
        <p className="t-body-lg mt-2 !text-fg">{lead}</p>
        <p className="t-body mt-2">{children}</p>
      </figcaption>
    </figure>
  );
}
