/**
 * The AI leave case study (/projects/8): employees ask for leave in the A to Z Assistant (AZA)
 * and case managers review documents with Aza in USC. It follows ALICE's layout (/projects/9)
 * and its parts: the hero, meta card, summary cards, method lists, the AI acceptance split,
 * numbered principles, screen tiles that open in the lightbox, the When / The AI table, key
 * features, the next-project card and the section dock.
 */
import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import { Ambient } from "@/components/Aurora";
import { Acceptance, CaseHero, KeyFeatures, MetaCard, NextProject, TechChips } from "@/components/CaseStudyParts";
import { ContactCTA } from "@/components/ContactCTA";
import { CountUp } from "@/components/CountUp";
import { Img } from "@/components/Img";
import type { LightboxItem } from "@/components/lightbox-context";
import { LeaveReel } from "@/components/reel/LeaveReel";
import { LoopVideo } from "@/components/LoopVideo";
import { Reveal, Stagger, StaggerItem } from "@/components/Reveal";
import { SectionDock } from "@/components/SectionDock";
import { Heading, MethodsCard, NumberedList, Pairs, SubBlock, SummaryCard, ZoomImage } from "@/components/StoryParts";
import { WordsReveal } from "@/components/WordsReveal";
import { nextProjectOf } from "@/data/projects";
import type { AcceptanceLevel, Labelled, PageCaseStudy, Point } from "@/data/types";
import { useTitle } from "@/hooks/useTitle";
import { cn } from "@/lib/cn";
import type { ImageSource } from "@/lib/image";
import azaAnatomy from "@/assets/leave/aza-anatomy.webp?responsive";
import detailsProgress from "@/assets/leave/details-progress.webp?responsive";
import email from "@/assets/leave/email.webp?responsive";
import homeTile from "@/assets/leave/home-tile.webp?responsive";
import intakeDescribe from "@/assets/leave/intake-1-describe.webp?responsive";
import intakeUpload from "@/assets/leave/intake-2-upload.webp?responsive";
import intakeConfirm from "@/assets/leave/intake-3-confirm.webp?responsive";
import intakeApprove from "@/assets/leave/intake-4-approve.webp?responsive";
import intakeSubmitted from "@/assets/leave/intake-5-submitted.webp?responsive";
import john from "@/assets/leave/john.webp?responsive";
import johnFace from "@/assets/leave/john-face.webp?responsive";
import lockPending from "@/assets/leave/lock-pending.webp?responsive";
import maria from "@/assets/leave/maria.webp?responsive";
import mariaFace from "@/assets/leave/maria-face.webp?responsive";
import resolved from "@/assets/leave/resolved.webp?responsive";
import sms from "@/assets/leave/sms.webp?responsive";
import uscAction from "@/assets/leave/usc-action.webp?responsive";
import uscReco from "@/assets/leave/usc-reco.webp?responsive";
import uscTask from "@/assets/leave/usc-task.webp?responsive";
import askPoster from "@/assets/leave/play-ask-poster.webp";
import askVideo from "@/assets/leave/play-ask.mp4";
import johnPoster from "@/assets/leave/play-john-poster.webp";
import johnVideo from "@/assets/leave/play-john.mp4";
import reviewPoster from "@/assets/leave/play-review-poster.webp";
import reviewVideo from "@/assets/leave/play-review.mp4";

const DOCK = [
  { id: "overview", label: "Overview" },
  { id: "research", label: "Research" },
  { id: "approach", label: "Approach" },
  { id: "walkthrough", label: "Walkthrough" },
  { id: "behavior", label: "AI behavior" },
  { id: "outcome", label: "Outcome" },
];

const HERO_ALT =
  "USC document review with Aza beside a doctor’s letter, the fields it read outlined on the letter. In front, AZA summarizing John’s doctor’s note as an intermittent leave and asking him to confirm the details";

const display = "font-[family-name:var(--font-display)] font-semibold tracking-[-0.045em] tabular-nums";
/** Inverted panel: dark in the light theme, a raised surface in the dark theme. */
const inverted = "bg-fg text-bg dark:bg-surface dark:text-fg dark:shadow-[inset_0_0_0_1px_var(--hairline-strong)]";
const callout = "glass glass-soft glass-rim max-w-3xl rounded-[22px] p-6 leading-relaxed text-fg md:p-7";
const cardTitle = "text-[1.15rem] font-semibold tracking-[-0.02em] text-fg";

/* ───────────────────────── copy ───────────────────────── */

const SUMMARY: Labelled[] = [
  {
    label: "The problem",
    text: "Asking for leave was confusing, employees heard nothing after they submitted, and case managers checked every document by hand.",
  },
  {
    label: "What I did",
    text: "Led research on both sides, recommended building on the A\u00a0to\u00a0Z Assistant, and designed the chat intake, proactive updates and AI document review.",
  },
  {
    label: "The result",
    text: "35–45% less document review time, 25–30% faster case handling and 75% fewer incomplete submissions.",
  },
];

interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  /** A unit set smaller after the number, such as "min". */
  unit?: string;
  label: string;
}

const PROBLEM_STATS: Stat[] = [
  { value: 73, suffix: "%", label: "of employees found the intake confusing" },
  { value: 65, suffix: "%", label: "of first requests were missing supporting documents" },
  { value: 78, suffix: "%", label: "felt anxious because they couldn’t see their case status" },
  { value: 12, prefix: "~", unit: "min", label: "for a case manager to review one document by hand" },
];

const RESEARCH_GROUPS: Array<{ title: string; total: number; detail: string; methods: Array<[string, number]> }> = [
  {
    title: "Employees",
    total: 47,
    detail: "On short- and long-term disability leave across Amazon sites",
    methods: [
      ["One-on-one interviews", 12],
      ["Remote usability tests", 15],
      ["Survey responses", 47],
      ["Journey-mapping sessions", 8],
    ],
  },
  {
    title: "Case managers",
    total: 18,
    detail: "With 2–15 years of experience handling disability cases",
    methods: [
      ["Contextual inquiries", 8],
      ["Workflow shadowing", 6],
      ["Focus groups (5–6 each)", 2],
      ["Survey responses", 18],
    ],
  },
];

const FINDINGS: Point[] = [
  { title: "People don’t know the leave types", text: "Most employees didn’t know which leave to ask for or which documents to send." },
  {
    title: "Silence causes anxiety",
    text: "Many checked their email several times a day. They wanted to know: “Is someone working on my case?” and “When will I hear back?”",
  },
  {
    title: "Reviews were slow and manual",
    text: "Case managers checked dates, eligibility and missing documents by hand, and looked up policy across several tools.",
  },
  { title: "Trust needs a reason", text: "Case managers were open to automation only if they could see the reasoning behind it." },
  {
    title: "Associates work on their phones",
    text: "Warehouse associates preferred short, mobile-first steps, and some wanted voice input.",
  },
  {
    title: "Trust in AI varies",
    text: "Most people wanted to see what the AI understood and to have an easy way to reach a person.",
  },
];

const ACCEPTANCE: AcceptanceLevel[] = [
  {
    label: "Enthusiastic",
    percentage: 35,
    tone: "positive",
    characteristics: "Comfortable with AI and glad to save time.",
    feedback: "Loved the idea of not filling out forms manually.",
  },
  {
    label: "Cautiously optimistic",
    percentage: 45,
    tone: "neutral",
    characteristics: "Open to help, but worried about accuracy and privacy.",
    feedback: "Wanted to see AI responses before submission.",
  },
  {
    label: "Skeptical",
    percentage: 20,
    tone: "negative",
    characteristics: "Preferred people and worried about AI mistakes.",
    feedback: "Wanted an option to bypass AI entirely.",
  },
];

const AZA_STATS: Stat[] = [
  { value: 330, suffix: "K", label: "users since launch in 3 months" },
  { value: 1, suffix: "M+", label: "questions asked" },
  { value: 60, label: "countries" },
  { value: 16, label: "plugins across 15 platforms" },
];

const PRINCIPLES: Point[] = [
  {
    title: "Start by listening",
    text: "Begin with an open question. John explains his situation in his own words, and AZA picks out the details.",
  },
  {
    title: "Show what it understood",
    text: "Anything the AI works out comes back as a short summary to confirm or correct, like the summary of John’s doctor’s note.",
  },
  {
    title: "Ask before submitting",
    text: "AZA never submits a request on its own: John always taps Submit. In USC, Maria approves every action Aza takes.",
  },
  {
    title: "Keep it calm and simple",
    text: "Acknowledge the situation once, then help. Plain words, one question at a time, no medical labels.",
  },
  {
    title: "Always show what’s next",
    text: "Every conversation ends with a status, something to do and a way to reach a person.",
  },
];

/** The steps of every leave conversation; John decides at the marked ones. */
const STEPS: Array<{ name: string; text: string; person?: boolean }> = [
  { name: "Open", text: "“What can I help with?”" },
  { name: "Reflect", text: "Sums up what it understood" },
  { name: "Clarify", text: "Asks for what’s missing" },
  { name: "Confirm", text: "John checks the summary", person: true },
  { name: "Submit", text: "Only John can submit", person: true },
  { name: "Guide", text: "Case number and next steps" },
];

const LAYERS: Labelled[] = [
  {
    label: "Experience",
    text: "The AZA chat in A\u00a0to\u00a0Z, with summary cards, tap-to-answer buttons, document upload and feedback on every answer.",
  },
  {
    label: "AI",
    text: "Reads the employee’s message, works out the leave type, asks for anything missing and drafts the request.",
  },
  { label: "Data", text: "HR policies, the employee’s profile, the doctor’s note and the case record in My HR." },
  {
    label: "Safeguards",
    text: "Answers from policy, no medical or legal advice, only the data the case needs, asks when unsure, hands off to a person.",
  },
];

const PERSONAS = [
  {
    name: "John",
    role: "Employee",
    image: john,
    alt: "Illustration of John working at a laptop",
    text: "Fulfillment center manager. Needs surgery, then a medical test every week, and asks for leave on his phone between shifts.",
  },
  {
    name: "Maria",
    role: "Case manager",
    image: maria,
    alt: "Illustration of Maria working at her desk",
    text: "DLS case manager assigned to John’s case. Wants to resolve it quickly and keep him informed.",
  },
];

const INTAKE_STEPS: Point[] = [
  {
    title: "Start with a sentence",
    text: "John writes that he wants to request some time off. There are no leave types to pick from. AZA asks him to describe his situation in his own words.",
  },
  {
    title: "Share the doctor’s note",
    text: "AZA asks for a supporting document, reads John’s letter, recognizes an intermittent leave and sums it up: every Tuesday, about half a day, January 7 to March 25.",
  },
  {
    title: "Check before it’s sent",
    text: "John confirms the details, then approves the request. Nothing is sent until he taps Submit request, and he gets a case number and a link to My HR.",
  },
];

const INTAKE_NOTES = [
  "Plain language first, with suggestions like “Time off & leave” and no leave-type jargon.",
  "The input hints at the next step, for example “Upload supporting document.”",
  "John confirms twice: the details, then the submit.",
  "Every answer has a “Was this helpful?” control.",
];

const ASK_POINTS: Point[] = [
  { title: "Answers from the case record", text: "AZA pulls the request, its stage and its dates from My HR." },
  { title: "Progress shown in the chat", text: "Submitted, assigned and in progress, with an estimated date." },
  { title: "A link to the full request", text: "“View My HR request” opens the details page." },
  { title: "Clear about its limits", text: "Feedback buttons, and a note that answers may not always be accurate." },
];

const REVIEW_STEPS: Point[] = [
  {
    title: "Start from her usual tool",
    text: "Maria opens John’s case from her work list. One click on Review starts Aza with the case and documents already loaded, so there’s no prompt to write.",
  },
  {
    title: "A recommendation with reasons",
    text: "The dates on John’s letter don’t match his case. Aza shows both and recommends setting the leave to pending approval and sending John a follow-up email.",
  },
  {
    title: "Aza drafts, Maria sends",
    text: "Aza drafts the email in Maria’s name with both date ranges, so John knows exactly what to fix. Nothing is sent until she says yes.",
  },
];

const EXPLAIN: Point[] = [
  { title: "Starts from the task.", text: "No prompt to write." },
  { title: "Status first.", text: "“One document is pending verification.”" },
  { title: "Finding, then recommendation.", text: "The dates don’t match, so it recommends a next step." },
  { title: "Actions as buttons.", text: "Maria chooses what happens." },
  { title: "Sources and feedback.", text: "Under every answer." },
  { title: "Fields outlined on the letter.", text: "So Maria can check what Aza read." },
];

const QUOTES = [
  {
    quote: "My request is now resolved! This was such a seamless experience, and I was informed along the way.",
    who: "John · Employee",
    face: johnFace,
  },
  {
    quote: "Document review and automation saved me so much time. Hope John had a good experience through this process.",
    who: "Maria · Case manager",
    face: mariaFace,
  },
];

const WHEN_ROWS: Array<[string, string]> = [
  ["It misreads a document", "Shows its summary with a clear “No” button, so John can correct it."],
  ["It isn’t sure what someone needs", "Asks one follow-up question instead of guessing."],
  ["The dates don’t match the case", "Shows both sources and recommends a next step. Maria decides."],
  ["Someone asks if they’re eligible", "Answers only from policy and says “you may be eligible.”"],
  ["The case is complex", "Hands it to a DLS case manager, along with the conversation."],
];

const SAFEGUARDS: Labelled[] = [
  {
    label: "Trust",
    text: "Shows what it understood, asks before submitting, and puts sources and feedback under every answer.",
  },
  {
    label: "Privacy",
    text: "Collects only the data the case needs. Notifications name the request type and leave out medical details.",
  },
  {
    label: "Accessibility",
    text: "Plain language, tap-to-answer buttons, and accessibility reviews before every engineering handoff.",
  },
];

const PHASES = [
  { label: "Phase 1", employees: "Email notifications", managers: "Document extraction" },
  { label: "Phase 2", employees: "Mobile notifications", managers: "Document review summary" },
  { label: "Phase 3", employees: "Request status details and the A\u00a0to\u00a0Z Assistant", managers: "Task automation" },
];

type Result =
  | { figure: Omit<Stat, "label">; text: string }
  | { range: string; text: string }
  | { title: string; text: string; link?: { to: string; label: string } };

const RESULTS: Array<{ group: string; items: Result[] }> = [
  {
    group: "Employees",
    items: [
      { figure: { value: 75, suffix: "%" }, text: "fewer incomplete submissions" },
      { title: "Fewer status-check inquiries", text: "Updates now reach people first" },
      { title: "More trust in AI-assisted steps", text: "With a path to a person" },
    ],
  },
  {
    group: "Case managers",
    items: [
      { range: "35–45%", text: "less document review time" },
      { range: "25–30%", text: "shorter handling time for medical leave cases, with more cases handled on time" },
      { figure: { value: 40, prefix: "~", suffix: "%" }, text: "less switching between tools" },
    ],
  },
  {
    group: "Amazon",
    items: [
      {
        title: "A reusable pattern for AI in HR",
        text: "Other HR services can follow it, with people still making the decisions.",
      },
      {
        title: "Fed into ALICE",
        text: "My intake designs shaped ALICE, the plan for AI-powered requests across DLS.",
        link: { to: "/projects/9", label: "Read the ALICE case study" },
      },
    ],
  },
];

const KEY_FEATURES = [
  "Leave requests in plain language inside AZA",
  "Doctor’s note reading and summary",
  "Confirm-before-submit",
  "Five-stage status tracker with estimated dates",
  "Updates by email, text, push and home screen tile",
  "Status answers in AZA from the case record",
  "AI document review in USC",
  "Recommendations with reasons and sources",
  "Drafted emails, sent only after approval",
];

const NEXT_STEPS: Point[] = [
  {
    title: "Catch problems at upload",
    text: "Flag a date mismatch while John is uploading his letter, so there’s one less round trip.",
  },
  {
    title: "Voice input for associates",
    text: "Let associates on the floor describe their situation by voice, as research suggested.",
  },
];

const LEARNED: Point[] = [
  {
    title: "Showing its work builds trust",
    text: "People trusted the AI most when it showed what it understood and asked them to check.",
  },
  { title: "Build trust step by step", text: "Let people check the AI’s work first, then give it more to do." },
  { title: "Design the person’s role too", text: "The best results came when the AI supported Maria’s judgment." },
];

const TOOLS = ["Figma", "AI", "Conversation design", "Document extraction", "User research", "Accessibility", "Service design"];

/* ───────────────────────── screens ───────────────────────── */

/**
 * How a screen sits on its tile. Phone screens are 248px wide; wider screens fill the tile.
 */
type Shape = "phone" | "wide" | "half" | "desk";

interface Screen {
  src: ImageSource;
  alt: string;
  shape: Shape;
  title?: string;
  text?: string;
  /** Numbered pins for the list beside the screen, in its order. */
  marks?: Mark[];
}

/** Where a pin's tip sits, in percent of the screen's width and height, and which way it points. */
interface Mark {
  x: number;
  y: number;
  point: "left" | "right";
}

const SHAPES: Record<Shape, { tile: string; img: string; sizes: string; cutout?: boolean }> = {
  phone: { tile: "w-[280px] md:w-[296px]", img: "w-[248px]", sizes: "248px", cutout: true },
  wide: { tile: "w-[86vw] max-w-[468px]", img: "w-[420px]", sizes: "(min-width: 768px) 420px, 78vw" },
  half: { tile: "w-full", img: "w-full", sizes: "(min-width: 1200px) 520px, (min-width: 768px) 44vw, 86vw" },
  desk: { tile: "w-full", img: "w-full max-w-[920px]", sizes: "(min-width: 1200px) 920px, 88vw" },
};

/**
 * The prototype videos sit on the same panel as the screens. John's phone matches a phone tile;
 * the My HR panel is drawn at the same text size, so it is a little wider.
 */
const VIDEO_PANEL = "rounded-[28px] bg-[var(--bg-2)] p-4 md:p-6";
const PHONE_VIDEO = "mx-auto w-[280px] max-w-full md:w-[296px] lg:mx-0";
const PANEL_VIDEO = "mx-auto w-[352px] max-w-full md:w-[368px] lg:mx-0";

const screens = (id: string, items: Screen[]) => ({
  items,
  group: items.map(
    (s, i): LightboxItem => ({ key: `${id}-${i}`, src: s.src, alt: s.alt, look: SHAPES[s.shape].cutout ? "cutout" : undefined }),
  ),
});

const ANATOMY: LightboxItem[] = [
  {
    key: "anatomy-0",
    src: azaAnatomy,
    alt: "AZA panel on the A to Z website with its parts labeled: header, contextual bar, output area, input area and footer, and the plugin scope marked",
  },
];

const INTAKE = screens("intake", [
  {
    src: intakeDescribe,
    shape: "phone",
    title: "Describe the situation",
    text: "John explains what he needs in his own words",
    alt: "John asks to request time off, AZA asks what type of leave he needs or what his situation is, and John says he needs time off once a week for medical appointments for his surgery",
  },
  {
    src: intakeUpload,
    shape: "phone",
    title: "Upload the note",
    text: "So the request arrives complete",
    alt: "AZA asks John to upload supporting documentation from his healthcare provider, and John uploads Medical doc.pdf",
  },
  {
    src: intakeConfirm,
    shape: "phone",
    title: "Confirm the details",
    text: "John can say No if it’s wrong",
    alt: "AZA summarizes John’s medical document as an intermittent leave, weekly on Tuesdays for about half a day from 01/07/2025 to 03/25/2025, and asks if the details are accurate",
  },
  {
    src: intakeApprove,
    shape: "phone",
    title: "Approve the request",
    text: "Nothing is sent until John taps Submit request",
    alt: "AZA asks John whether it can proceed with creating his intermittent leave request, with a Submit request button",
  },
  {
    src: intakeSubmitted,
    shape: "phone",
    title: "Submitted",
    text: "Case number, dates and a link to My HR",
    alt: "AZA confirms John’s intermittent leave request was submitted, with case number, dates, duration and reason, plus Cancel request and View in MyHR links",
  },
]);

const UPDATES = screens("updates", [
  {
    src: detailsProgress,
    shape: "phone",
    title: "Status page",
    text: "Five stages, with an estimated date for the next one",
    alt: "A to Z request details: intermittent leave request assigned to an advisor, with case progress Submitted, Assigned, In progress, Pending response and Resolved",
  },
  {
    src: email,
    shape: "wide",
    title: "Email",
    text: "Confirms the update and the next steps",
    alt: "Email from Amazon My HR: your request is being reviewed and you will hear back in 2–3 business days, no action is required",
  },
  {
    src: sms,
    shape: "phone",
    title: "Text message",
    text: "Reaches people without work email",
    alt: "Text message from A to Z: pending review, intermittent leave, no action required, with a link to case details",
  },
  {
    src: lockPending,
    shape: "phone",
    title: "Push notification",
    text: "Seen without opening the app",
    alt: "Lock screen with an A to Z push notification, pending review: intermittent leave, and a matching text message",
  },
  {
    src: homeTile,
    shape: "phone",
    title: "Home screen tile",
    text: "Status next to shifts and pay",
    alt: "A to Z home screen with a pending review tile for the intermittent leave request",
  },
]);

const REVIEW = screens("review", [
  {
    src: uscAction,
    shape: "half",
    title: "Her work list",
    text: "Maria opens John’s case as usual",
    alt: "USC Action Center work list with John Smith’s case, Document received – myHR, highlighted at the top",
  },
  {
    src: uscTask,
    shape: "half",
    title: "One click on Review",
    text: "Aza starts with the case loaded",
    alt: "USC case view for John’s leave request with an Ask Aza box and a Review documents task with a Review button",
  },
]);

const EXPLAINED = screens("explain", [
  {
    src: uscReco,
    shape: "desk",
    alt: "USC with the Aza panel: a Review documents request, a status line, a finding that the dates don’t match with a recommendation, Adjudicate leave and Send follow up email buttons, sources, and the medical letter with extracted fields outlined",
    marks: [
      { x: 17.6, y: 27.7, point: "right" }, // the Review documents request
      { x: 0.7, y: 33.9, point: "right" }, // the status line
      { x: 0.7, y: 47.5, point: "right" }, // the finding and recommendation
      { x: 0.7, y: 68.2, point: "right" }, // the two action buttons
      { x: 0.7, y: 75.9, point: "right" }, // sources and feedback
      { x: 64.4, y: 32, point: "left" }, // the first outlined field on the letter
    ],
  },
]);

const RESOLVED = screens("resolved", [
  {
    src: resolved,
    shape: "phone",
    alt: "A to Z request details for John’s intermittent leave request, closed, with all five stages complete",
  },
]);

/* ───────────────────────── page ───────────────────────── */

export default function LeaveCaseStudy({ project }: { project: PageCaseStudy }) {
  useTitle(project.title);
  const next = nextProjectOf(project.id);

  return (
    <article>
      {/* On narrow screens the crop keeps John's phone in view. */}
      <CaseHero id={project.id} image={project.hero} alt={HERO_ALT} imgClassName="object-[70%_50%]" />

      {/* ── Header and the short version ── */}
      <section className="relative pb-20 pt-14 md:pb-28 md:pt-20">
        <div className="container-x relative">
          <div className="grid gap-10 lg:grid-cols-3 lg:gap-16">
            <div className="lg:col-span-2">
              <Reveal>
                <p className="t-eyebrow">UX | Product design | Research | AI</p>
              </Reveal>
              <Reveal delay={0.05}>
                <p className="t-label mt-6 !text-fg">A&nbsp;to&nbsp;Z Assistant and Aza in USC</p>
              </Reveal>
              <WordsReveal as="h1" text={project.title} className="t-headline mt-3" delay={0.05} stagger={0.05} />
              <Reveal delay={0.25}>
                <p className="t-lead mt-6 max-w-2xl">
                  Employees ask for leave in their own words in the A&nbsp;to&nbsp;Z Assistant, and case managers review documents
                  with Aza in USC, their case tool. A person approves every important decision.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.2} blur={false}>
              <MetaCard
                items={[
                  ["Company", "Amazon, Disability and Leave Services (DLS)"],
                  ["Timeline", "6 months"],
                  ["Year", "2024–2025"],
                  ["My role", "Lead Product Designer"],
                  ["Platform", "A\u00a0to\u00a0Z app, A\u00a0to\u00a0Z Assistant and USC (US)"],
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

      {/* ── Reel: the whole case in about a minute and a half ── */}
      <section id="reel" className="relative pb-20 md:pb-28">
        <div className="container-x">
          <LeaveReel />
        </div>
      </section>

      {/* ── Overview: the problem ── */}
      <section id="overview" className="section section-alt">
        <div className="container-x">
          <Heading eyebrow="Overview" title="The problem" />
          <div className="mt-8 max-w-3xl space-y-5">
            <Reveal>
              <p className="t-body-lg">
                When employees need surgery, care for family or recover from an illness, they may need time off. The old
                intake asked them to pick the right type of leave and attach the right documents, and most people didn’t
                know which one fit. After they submitted, they often heard nothing until they called or checked again.
              </p>
            </Reveal>
            <Reveal>
              <p className="t-body-lg">
                On the other side, DLS case managers lost time to status calls and checked every medical document by hand
                across several tools. Each problem made the other worse: incomplete requests caused delays, and delays
                caused more calls.
              </p>
            </Reveal>
          </div>
          <Stats items={PROBLEM_STATS} className="mt-14 md:mt-20" />
        </div>
      </section>

      {/* ── Research ── */}
      <section id="research" className="section overflow-hidden">
        <Ambient variant="b" />
        <div className="container-x relative">
          <Heading eyebrow="Research" title="Talking to both sides of every case">
            This work affected millions of employees and hundreds of case managers, so I led mixed-methods research with
            both groups.
          </Heading>

          <Stagger className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2">
            {RESEARCH_GROUPS.map((g) => (
              <StaggerItem key={g.title} className="h-full">
                <MethodsCard title={g.title} total={g.total} detail={g.detail} methods={g.methods} />
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal className="mt-20 md:mt-28">
            <h3 className="t-subtitle">What the research showed</h3>
          </Reveal>
          <Stagger as="ol" className="mt-6 grid gap-x-12 md:mt-8 md:grid-cols-2" stagger={0.06}>
            {FINDINGS.map((f) => (
              <StaggerItem as="li" key={f.title} className="hairline-t py-7">
                <h4 className="text-[1.15rem] font-semibold tracking-[-0.02em] text-fg">{f.title}</h4>
                <p className="t-body mt-2">{f.text}</p>
              </StaggerItem>
            ))}
          </Stagger>

          <SubBlock title="How ready people were for AI">
            <Acceptance levels={ACCEPTANCE} />
          </SubBlock>

          <Reveal className="mt-10 md:mt-12">
            <p className={callout}>
              So I designed for the cautious 45%: clear communication about what the AI is doing, a person who stays in
              charge, and strong privacy protections. For the skeptical 20%, a path to a person is always visible.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── Approach: building on AZA, principles, how it works ── */}
      <section id="approach" className="section section-alt">
        <div className="container-x space-y-28 md:space-y-36">
          <div>
            <Heading eyebrow="Approach" title="Building on the A&nbsp;to&nbsp;Z Assistant" />
            <div className="mt-8 max-w-3xl space-y-5">
              <Reveal>
                <p className="t-body-lg">
                  I recommended building the experience into AZA, the A&nbsp;to&nbsp;Z Assistant, where I was also one of the lead
                  product designers alongside the core team. It’s Amazon’s AI assistant for employees, with more than 17
                  specialized agents behind one chat, and leave support runs as a plugin inside it.
                </p>
              </Reveal>
              <Reveal>
                <p className="t-body-lg">
                  I also looked at redesigning the old form and at building a separate chatbot just for leave. AZA already
                  had people’s trust, it works on the web, in Slack and on mobile, and it lets employees and case managers
                  share the same case details. It also offers live HR support by chat or phone.
                </p>
              </Reveal>
            </div>
            <Reveal className="mt-12 md:mt-16" blur={false}>
              <figure className="mx-auto max-w-[1000px]">
                <ZoomImage group={ANATOMY} index={0} sizes="(min-width: 1200px) 1000px, 92vw" label="diagram" />
                <figcaption className="t-body mt-4 px-1">
                  The AZA panel anatomy I worked with. Leave support runs inside the plugin area.
                </figcaption>
              </figure>
            </Reveal>
            <Stats items={AZA_STATS} className="mt-14 md:mt-20" />
          </div>

          <div>
            <Heading eyebrow="Design principles" title="Five principles for every conversation">
              I set five principles and applied them to both John’s chat and Maria’s review.
            </Heading>
            <NumberedList items={PRINCIPLES} className="mt-10 md:mt-14" />
          </div>

          <div>
            <Heading eyebrow="How it works" title="How AZA builds a leave request" />
            <Stagger as="ol" className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:mt-14 lg:grid-cols-6">
              {STEPS.map((step, i) => (
                <StaggerItem as="li" key={step.name} className="h-full">
                  <div
                    className={cn(
                      "h-full rounded-[20px] p-5",
                      step.person
                        ? "bg-[color-mix(in_srgb,var(--brand-blue)_14%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--brand-blue)_45%,transparent)]"
                        : "glass glass-soft glass-rim",
                    )}
                  >
                    <span className="font-[family-name:var(--font-display)] text-[0.85rem] font-semibold tabular-nums text-fg/70">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-2 text-[1.05rem] font-semibold tracking-[-0.018em] text-fg">{step.name}</p>
                    <p className={cn("mt-1 text-[0.92rem] leading-snug", step.person ? "text-fg/75" : "text-fg-2")}>{step.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Stagger as="ol" className="mt-5 space-y-3" stagger={0.06}>
              {LAYERS.map((layer, i) => (
                <StaggerItem as="li" key={layer.label}>
                  {/* The last layer, the safeguards, wraps everything above it. */}
                  <div
                    className={cn(
                      "grid gap-2 rounded-[22px] p-6 md:grid-cols-[180px_minmax(0,1fr)] md:items-baseline md:gap-8 md:px-8",
                      i === LAYERS.length - 1 ? inverted : "glass glass-soft glass-rim text-fg",
                    )}
                  >
                    <p className="t-label !text-current opacity-70">{layer.label}</p>
                    <p className="leading-relaxed">{layer.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-8">
              <p className={callout}>
                The AI writes the words. The design decides when to show a card, when to show buttons and when to ask for
                approval.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Walkthrough: one case from both sides ── */}
      <section id="walkthrough" className="section">
        <div className="container-x">
          <Heading eyebrow="Walkthrough" title="One case, seen from both sides" />
          <Stagger className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2">
            {PERSONAS.map((p) => (
              <StaggerItem key={p.name} className="h-full">
                <div className="surface-card flex h-full flex-col gap-6 p-7 sm:flex-row sm:items-center md:p-8">
                  <span className="h-28 w-28 shrink-0 overflow-hidden rounded-full bg-white shadow-[inset_0_0_0_1px_var(--hairline)]">
                    <Img src={p.image} alt={p.alt} sizes="112px" className="h-full w-full object-cover object-[50%_20%]" />
                  </span>
                  <div>
                    <span className="inline-block rounded-full bg-[color-mix(in_srgb,var(--brand-blue)_14%,transparent)] px-3 py-1 text-[0.85rem] font-semibold text-fg">
                      {p.role}
                    </span>
                    <h3 className="t-subtitle mt-3">{p.name}</h3>
                    <p className="t-body mt-2">{p.text}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>

          <div className="mt-24 space-y-24 md:mt-32 md:space-y-32">
            {/* Story 1: the request */}
            <div>
              <StoryHead face={johnFace} label="Story 1 · John · Intermittent leave" title="From one sentence to a submitted request" />
              <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-16">
                <Reveal blur={false}>
                  <LoopVideo
                    src={johnVideo}
                    poster={johnPoster}
                    width={376}
                    height={812}
                    name="John’s request video"
                    label="Prototype video: John opens Ask A to Z and asks for time off. AZA asks him to describe his situation, then for a supporting document. He uploads his doctor’s letter, AZA identifies an intermittent leave and shows a summary, John confirms it and taps Submit request, and AZA shows the submitted request with a link to My HR"
                    className={PHONE_VIDEO}
                    frameClassName={VIDEO_PANEL}
                    videoClassName="rounded-[5%/2.3%] shadow-[0_10px_24px_rgba(0,0,0,0.12)]"
                  />
                </Reveal>
                <Steps items={INTAKE_STEPS} stacked />
              </div>
              <TileRow className="mt-12">
                {INTAKE.items.map((s, i) => (
                  <Tile key={s.alt} screen={s} group={INTAKE.group} index={i} />
                ))}
              </TileRow>
              <Reveal className="mt-10" blur={false}>
                <div className="glass glass-soft glass-rim max-w-3xl rounded-[22px] p-6 md:p-7">
                  <p className="t-label">Design notes</p>
                  <ul className="mt-3 space-y-2">
                    {INTAKE_NOTES.map((n) => (
                      <li key={n} className="flex gap-2.5 leading-relaxed text-fg">
                        <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-blue)]" />
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>

            {/* Story 1: updates */}
            <div>
              <StoryHead face={johnFace} label="Story 1 · John · Staying informed" title="Updates reach John without him asking">
                Many employees checked their email several times a day hoping for news. Each update now says what’s
                happening, when John will hear back, and whether he needs to do anything. Notifications name the request
                type and leave out medical details.
              </StoryHead>
              <TileRow className="mt-12">
                {UPDATES.items.map((s, i) => (
                  <Tile key={s.alt} screen={s} group={UPDATES.group} index={i} />
                ))}
              </TileRow>
            </div>

            {/* Story 1: asking AZA */}
            <div>
              <StoryHead face={johnFace} label="Story 1 · John · Asking AZA" title="John can ask AZA where his request stands" />
              <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-14">
                <Reveal blur={false}>
                  <LoopVideo
                    src={askVideo}
                    poster={askPoster}
                    width={434}
                    height={856}
                    name="the AZA status video"
                    label="Prototype video: John asks AZA for the status of his intermittent leave request, and AZA answers with the case number, its progress and a link to view the request in My HR"
                    className={PANEL_VIDEO}
                    frameClassName={VIDEO_PANEL}
                    videoClassName="rounded-[4.4%/2.25%] shadow-[0_10px_24px_rgba(0,0,0,0.12)]"
                  />
                </Reveal>
                <Stagger as="ul" className="grid gap-x-10 border-b border-[var(--hairline)] sm:grid-cols-2 lg:grid-cols-1" stagger={0.06}>
                  {ASK_POINTS.map((p) => (
                    <StaggerItem as="li" key={p.title} className="hairline-t py-5">
                      <h4 className={cardTitle}>{p.title}</h4>
                      <p className="t-body mt-1.5">{p.text}</p>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </div>

            {/* Story 2: the review */}
            <div>
              <StoryHead face={mariaFace} label="Story 2 · Maria · Document review" title="Aza reviews the documents, Maria decides">
                Maria spent about 12 minutes on every document. I designed an AI workflow in USC that pulls out the key data,
                flags problems and recommends next steps based on policy, with Maria approving every action.
              </StoryHead>
              <Steps items={REVIEW_STEPS} className="mt-10" />
              <div className="mt-12 grid gap-6 md:grid-cols-2">
                {REVIEW.items.map((s, i) => (
                  <Tile key={s.alt} screen={s} group={REVIEW.group} index={i} />
                ))}
              </div>
              <Reveal blur={false} className="mt-6">
                <LoopVideo
                  src={reviewVideo}
                  poster={reviewPoster}
                  width={1600}
                  height={1160}
                  name="Maria’s review video"
                  label="Prototype video: Maria clicks Review documents and Aza verifies John’s letter. It finds that the dates don’t match the case and recommends pending approval and a follow-up email. Maria chooses Adjudicate leave, Aza drafts the email to John, and Maria sends it"
                  frameClassName={cn(VIDEO_PANEL, "grid place-items-center")}
                  videoClassName="max-w-[920px] rounded-[12px] shadow-[0_10px_28px_rgba(0,0,0,0.12)]"
                />
              </Reveal>
            </div>

            {/* Story 2: explainable AI */}
            <div>
              <StoryHead face={mariaFace} label="Story 2 · Maria · Explainable AI" title="Aza explains every recommendation">
                Case managers told me they wouldn’t trust AI decisions they couldn’t check. So every recommendation shows the
                issue, why it matters, the policy behind it and the actions available.
              </StoryHead>
              <div className="mt-12 grid items-center gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
                <Tile screen={EXPLAINED.items[0]} group={EXPLAINED.group} index={0} />
                <Stagger as="ol" className="space-y-4" stagger={0.05}>
                  {EXPLAIN.map((p, i) => (
                    <StaggerItem as="li" key={p.title} className="flex gap-4">
                      <span
                        className={cn(
                          "grid h-8 w-8 shrink-0 place-items-center rounded-full text-[0.85rem] font-semibold tabular-nums",
                          inverted,
                        )}
                      >
                        {i + 1}
                      </span>
                      <p className="pt-1 leading-relaxed text-fg-2">
                        <span className="font-semibold text-fg">{p.title}</span> {p.text}
                      </p>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </div>

            {/* Later: resolved */}
            <div>
              <StoryHead label="Later" title="John’s case is resolved" />
              <div className="mt-12 grid grid-cols-1 items-center gap-10 md:grid-cols-[auto_minmax(0,1fr)] md:gap-14">
                <Tile screen={RESOLVED.items[0]} group={RESOLVED.group} index={0} className="mx-auto md:mx-0" />
                <div>
                  <Reveal>
                    <p className="t-body-lg max-w-2xl">
                      John uploads a corrected letter, Maria approves his leave, and every update shows Resolved.
                    </p>
                  </Reveal>
                  <Stagger className="mt-8 grid gap-5">
                    {QUOTES.map((q) => (
                      <StaggerItem key={q.who}>
                        <figure className="glass glass-soft glass-rim rounded-[26px] p-7">
                          <blockquote className="text-[1.1rem] leading-relaxed tracking-[-0.012em] text-fg">“{q.quote}”</blockquote>
                          <figcaption className="mt-4 flex items-center gap-3">
                            <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white">
                              <Img src={q.face} alt="" sizes="36px" className="h-full w-full object-cover" />
                            </span>
                            <span className="t-label">{q.who}</span>
                          </figcaption>
                        </figure>
                      </StaggerItem>
                    ))}
                  </Stagger>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How the AI behaves ── */}
      <section id="behavior" className="section section-alt">
        <div className="container-x">
          <Heading eyebrow="AI behavior" title="Designing how the AI behaves">
            The AI won’t say exactly the same thing every time, so in every phase I tested the same inputs across many runs
            and worked with engineering to tighten the answers. I also designed what it does when something goes wrong.
          </Heading>

          <Pairs className="mt-12 md:mt-16" head={["When…", "The AI…"]} rows={WHEN_ROWS} />

          <SubBlock title="Trust, privacy and accessibility">
            <Stagger className="grid gap-5 md:grid-cols-3">
              {SAFEGUARDS.map((item) => (
                <StaggerItem key={item.label} className="h-full">
                  <SummaryCard item={item} soft />
                </StaggerItem>
              ))}
            </Stagger>
          </SubBlock>
        </div>
      </section>

      {/* ── Outcome ── */}
      <section id="outcome" className="section overflow-hidden">
        <Ambient variant="c" />
        <div className="container-x relative">
          <Heading eyebrow="Outcome" title="What changed after launch" />

          <SubBlock title="Three launches, with the AI doing a little more each time">
            <Stagger className="grid gap-5 md:grid-cols-3">
              {PHASES.map((p) => (
                <StaggerItem key={p.label} className="h-full">
                  <div className="glass glass-soft glass-rim h-full rounded-[26px] p-7">
                    <p className="t-label">{p.label}</p>
                    <dl className="mt-4">
                      <div className="hairline-t py-3.5">
                        <dt className="text-[0.92rem] text-fg-2">Employees</dt>
                        <dd className="mt-1 font-semibold leading-snug text-fg">{p.employees}</dd>
                      </div>
                      <div className="hairline-t py-3.5">
                        <dt className="text-[0.92rem] text-fg-2">Case managers</dt>
                        <dd className="mt-1 font-semibold leading-snug text-fg">{p.managers}</dd>
                      </div>
                    </dl>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-6">
              <p className={callout}>
                I helped the project launch in phases. AI document extraction, starting with state award letters, went to 20
                case managers in September 2024, who checked every field it pulled. Five days later, it went to all case
                managers.
              </p>
            </Reveal>
          </SubBlock>

          <SubBlock title="Results">
            <Stagger className="grid gap-5 lg:grid-cols-3">
              {RESULTS.map((r) => (
                <StaggerItem key={r.group} className="h-full">
                  <div className="glass glass-rim h-full rounded-[28px] px-7 py-3">
                    <h4 className="t-label pb-1 pt-4">{r.group}</h4>
                    <ul>
                      {r.items.map((item, i) => (
                        <li key={item.text} className={cn("py-5", i > 0 && "hairline-t")}>
                          <ResultItem item={item} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </SubBlock>

          <SubBlock title="Key features">
            <KeyFeatures features={KEY_FEATURES} />
          </SubBlock>
        </div>
      </section>

      {/* ── What's next, what I learned, tools ── */}
      <section className="section section-alt">
        <div className="container-x space-y-28 md:space-y-36">
          <div>
            <Heading title="What I’d do next" />
            <Stagger className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2">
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

          <div>
            <Heading title="Technologies & tools" />
            <div className="mt-10 md:mt-14">
              <TechChips items={TOOLS} />
            </div>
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

function StatValue({ stat, className }: { stat: Omit<Stat, "label">; className?: string }) {
  return (
    <p className={cn(display, "leading-none text-fg", className)}>
      <CountUp value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
      {stat.unit && <span className="ml-1.5 text-[0.45em] tracking-[-0.02em]">{stat.unit}</span>}
    </p>
  );
}

/** Headline numbers, each over a hairline with its label. */
function Stats({ items, className }: { items: Stat[]; className?: string }) {
  return (
    <Stagger className={cn("grid gap-8 sm:grid-cols-2 md:gap-10 lg:grid-cols-4", className)}>
      {items.map((s) => (
        <StaggerItem key={s.label} className="hairline-t pt-6">
          <StatValue stat={s} className="text-[3.6rem]" />
          <p className="mt-3 max-w-[26ch] leading-relaxed text-fg-2">{s.label}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

function ResultItem({ item }: { item: Result }) {
  if ("figure" in item || "range" in item) {
    return (
      <>
        {"figure" in item ? (
          <StatValue stat={item.figure} className="text-[2.6rem]" />
        ) : (
          <p className={cn(display, "text-[2.6rem] leading-none text-fg")}>{item.range}</p>
        )}
        <p className="mt-2 leading-snug text-fg-2">{item.text}</p>
      </>
    );
  }
  return (
    <>
      <p className="text-[1.08rem] font-semibold leading-snug tracking-[-0.016em] text-fg">{item.title}</p>
      <p className="mt-1.5 leading-snug text-fg-2">{item.text}</p>
      {item.link && (
        <Link to={item.link.to} viewTransition className="link-chevron mt-3 text-[0.95rem]">
          {item.link.label}
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      )}
    </>
  );
}

/** A story's heading: the person's face, the story label and its title, then an optional lead. */
function StoryHead({ face, label, title, children }: { face?: ImageSource; label: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      <Reveal className="flex items-center gap-4">
        {face && (
          <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-white shadow-[inset_0_0_0_1px_var(--hairline)]">
            <Img src={face} alt="" sizes="56px" className="h-full w-full object-cover" />
          </span>
        )}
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

/** A story's numbered steps, side by side on wider screens, or one under another beside a video. */
function Steps({ items, stacked, className }: { items: Point[]; stacked?: boolean; className?: string }) {
  return (
    <Stagger as="ol" className={cn("grid gap-8", !stacked && "md:grid-cols-3 md:gap-10", className)}>
      {items.map((s, i) => (
        <StaggerItem as="li" key={s.title} className="hairline-t pt-6">
          <span className="font-[family-name:var(--font-display)] text-[0.95rem] font-semibold tabular-nums text-fg-3">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h4 className={cn(cardTitle, "mt-2")}>{s.title}</h4>
          <p className="t-body mt-2">{s.text}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/** Phones scroll the tiles sideways; wider screens wrap them, centred. */
function TileRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "-mx-[clamp(20px,5vw,44px)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(20px,5vw,44px)] pb-2 no-scrollbar md:mx-0 md:flex-wrap md:justify-center md:gap-6 md:overflow-visible md:px-0 md:pb-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A screen on its tile, at its natural proportions, with an optional title and caption below.
 * Screens with transparent edges keep their own shape and get a soft shadow that follows it.
 */
function Tile({ screen, group, index, className }: { screen: Screen; group: LightboxItem[]; index: number; className?: string }) {
  const shape = SHAPES[screen.shape];
  return (
    <Reveal blur={false} delay={Math.min(index, 4) * 0.06} className={cn("flex shrink-0 snap-center", shape.tile, className)}>
      <figure className="flex w-full flex-col">
        {/* Pins can hang off the screen's left edge, so a screen with pins gets more room there. */}
        <div
          className={cn(
            "grid flex-1 grid-cols-1 place-items-center rounded-[28px] bg-[var(--bg-2)] p-4 md:p-6",
            screen.marks && "pl-8 md:pl-10",
          )}
        >
          <ZoomImage
            group={group}
            index={index}
            sizes={shape.sizes}
            label="screen"
            plain
            className={cn("max-w-full", shape.img)}
            imgClassName={
              shape.cutout
                ? "drop-shadow-[0_10px_24px_rgba(0,0,0,0.12)]"
                : "rounded-[12px] shadow-[0_10px_28px_rgba(0,0,0,0.12)]"
            }
          >
            {screen.marks && <Pins marks={screen.marks} />}
          </ZoomImage>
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

/**
 * Numbered pins over a screen. Each is a circle with one sharp corner, turned so the corner
 * points at its spot; the overlay scales with the image when the tile is hovered. Pins grow and
 * shrink with the screen, within limits. Screen readers get the list instead.
 */
function Pins({ marks }: { marks: Mark[] }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 @container transition-transform duration-1000 ease-[var(--ease-out)] group-hover:scale-[1.015]"
    >
      {/* The numbers are drawn by CSS, so they don't count as part of the button's name. */}
      {marks.map((mark, i) => (
        <span
          key={i}
          className={cn(
            "absolute grid size-[clamp(14px,3.6cqw,22px)] -translate-y-1/2 rotate-45 place-items-center bg-[#1d1d1f] text-white shadow-[0_0_0_2px_#fff,0_0_8px_rgba(0,0,0,0.28)]",
            // The tip lands on (x, y): it sits 0.71 of the pin's width from its center.
            mark.point === "right" ? "-translate-x-[120.71%] rounded-[50%_0_50%_50%]" : "translate-x-[20.71%] rounded-[50%_50%_50%_0]",
          )}
          style={{ left: `${mark.x}%`, top: `${mark.y}%` }}
        >
          <span
            data-n={i + 1}
            className="-rotate-45 text-[length:clamp(8px,2.1cqw,12px)] font-semibold leading-none tabular-nums before:content-[attr(data-n)]"
          />
        </span>
      ))}
    </span>
  );
}
