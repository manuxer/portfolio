/**
 * A short reel of the leave case study (/projects/8): about 90 seconds that go from the problem to
 * John's request, his updates, Maria's review and the results, using the page's own screens and
 * prototype videos. The captions follow the videos.
 */
import detailsProgress from "@/assets/leave/details-progress.webp?responsive";
import email from "@/assets/leave/email.webp?responsive";
import hero from "@/assets/leave/hero.webp?responsive";
import homeTile from "@/assets/leave/home-tile.webp?responsive";
import johnFace from "@/assets/leave/john-face.webp?responsive";
import lockPending from "@/assets/leave/lock-pending.webp?responsive";
import mariaFace from "@/assets/leave/maria-face.webp?responsive";
import resolved from "@/assets/leave/resolved.webp?responsive";
import sms from "@/assets/leave/sms.webp?responsive";
import askPoster from "@/assets/leave/play-ask-poster.webp";
import askVideo from "@/assets/leave/play-ask.mp4";
import johnPoster from "@/assets/leave/play-john-poster.webp";
import johnVideo from "@/assets/leave/play-john.mp4";
import reviewPoster from "@/assets/leave/play-review-poster.webp";
import reviewVideo from "@/assets/leave/play-review.mp4";
import { Reel } from "./Reel";
import type { Figure, Scene } from "./reel";
import { Figures, HeroShot, Rise, Strip, type StripItem } from "./shots";

const HERO_ALT =
  "USC document review with Aza beside a doctor’s letter, and in front, AZA summarizing John’s doctor’s note as an intermittent leave";

const PROBLEM: Figure[] = [
  { value: 73, suffix: "%", label: "of employees found the intake confusing" },
  { value: 65, suffix: "%", label: "of first requests were missing supporting documents" },
  { value: 78, suffix: "%", label: "felt anxious because they couldn’t see their case status" },
  { value: 12, prefix: "~", unit: "min", label: "for a case manager to review one document by hand" },
];

const RESULTS: Figure[] = [
  { value: 75, suffix: "%", label: "fewer incomplete submissions" },
  { text: "35–45%", label: "less document review time" },
  { text: "25–30%", label: "shorter handling time for medical leave cases" },
  { value: 40, prefix: "~", suffix: "%", label: "less switching between tools" },
];

/** The updates John gets, in the order the captions name them. */
const UPDATES: StripItem[] = [
  {
    src: detailsProgress,
    alt: "A to Z request details: intermittent leave request assigned to an advisor, with case progress Submitted, Assigned, In progress, Pending response and Resolved",
  },
  {
    src: email,
    wide: true,
    alt: "Email from Amazon My HR: your request is being reviewed and you will hear back in 2–3 business days, no action is required",
  },
  {
    src: sms,
    alt: "Text message from A to Z: pending review, intermittent leave, no action required, with a link to case details",
  },
  {
    src: lockPending,
    alt: "Lock screen with an A to Z push notification, pending review: intermittent leave, and a matching text message",
  },
  { src: homeTile, alt: "A to Z home screen with a pending review tile for the intermittent leave request" },
];

const REVIEW_ZOOM = { scale: 1.7, x: 0, y: 58 };

const SCENES: Scene[] = [
  {
    id: "intro",
    chapter: "Intro",
    kicker: "Amazon · Disability and Leave Services",
    title: "AI-assisted leave, from request to resolution",
    // A word joiner keeps the years on one line.
    facts: ["Lead Product Designer", "6 months", "2024–2025"],
    length: 4.5,
    // In a tall space, the square crop keeps both screens large.
    media: ({ box, reduced }) => <HeroShot src={hero} alt={HERO_ALT} focus="64% 50%" box={box} reduced={reduced} />,
  },
  {
    id: "problem",
    chapter: "Problem",
    kicker: "The problem",
    title: "Asking for leave was confusing",
    text: "Employees heard nothing after they submitted, and case managers checked every document by hand.",
    length: 7,
    media: ({ reduced }) => <Figures items={PROBLEM} reduced={reduced} />,
  },
  {
    id: "request",
    chapter: "John",
    face: johnFace,
    kicker: "John · Employee",
    title: "John asks for leave in his own words",
    beats: [
      { at: 0, text: "He opens the A\u00a0to\u00a0Z Assistant on his phone." },
      { at: 4, text: "He says what he needs. There are no leave types to pick from." },
      { at: 13, text: "AZA asks for his doctor’s note and reads it." },
      { at: 20, text: "It shows what it understood, and John confirms." },
      { at: 28, text: "Nothing is sent until he taps Submit request." },
      { at: 34, text: "He gets a case number and a link to My HR." },
    ],
    length: 38,
    rate: 1.5,
    video: {
      src: johnVideo,
      poster: johnPoster,
      width: 376,
      height: 812,
      frame: "phone",
      label:
        "Prototype video: John opens Ask A to Z and asks for time off. AZA asks him to describe his situation, then for a supporting document. He uploads his doctor’s letter, AZA identifies an intermittent leave and shows a summary, John confirms it and taps Submit request, and AZA shows the submitted request with a link to My HR",
    },
  },
  {
    id: "updates",
    chapter: "Updates",
    face: johnFace,
    kicker: "John · Staying informed",
    title: "Updates reach John without him asking",
    text: "Notifications name the request type and leave out medical details.",
    beats: [
      { at: 0, text: "Status page" },
      { at: 1.8, text: "Email" },
      { at: 3.6, text: "Text message" },
      { at: 5.4, text: "Push notification" },
      { at: 7.2, text: "Home screen tile" },
    ],
    length: 9,
    media: ({ box, beat, reduced }) => <Strip items={UPDATES} active={beat} box={box} reduced={reduced} />,
  },
  {
    id: "ask",
    chapter: "Updates",
    face: johnFace,
    kicker: "John · Asking AZA",
    title: "John can ask AZA where his request stands",
    beats: [
      { at: 0, text: "AZA answers from the case record in My HR." },
      { at: 4, text: "Progress shows in the chat, with an estimated date." },
    ],
    length: 10,
    rate: 1.25,
    video: {
      src: askVideo,
      poster: askPoster,
      width: 434,
      height: 856,
      frame: "panel",
      label:
        "Prototype video: John asks AZA for the status of his intermittent leave request, and AZA answers with the case number, its progress and a link to view the request in My HR",
    },
  },
  {
    id: "review",
    chapter: "Maria",
    face: mariaFace,
    kicker: "Maria · Case manager",
    title: "Aza reviews the documents, Maria decides",
    beats: [
      { at: 0, text: "One click on Review starts Aza with John’s case and documents loaded." },
      { at: 4.5, text: "The dates on his letter don’t match his case, so Aza recommends a next step.", zoom: REVIEW_ZOOM },
      { at: 12, text: "Maria picks the next step, and the leave is set to pending approval.", zoom: REVIEW_ZOOM },
      { at: 23, text: "Aza drafts a follow-up email in her name, with both date ranges.", zoom: REVIEW_ZOOM },
      { at: 34, text: "Nothing is sent until she says yes.", zoom: REVIEW_ZOOM },
    ],
    length: 40.7,
    rate: 1.65,
    video: {
      src: reviewVideo,
      poster: reviewPoster,
      width: 1600,
      height: 1160,
      frame: "desk",
      label:
        "Prototype video: Maria clicks Review documents and Aza verifies John’s letter. It finds that the dates don’t match the case and recommends pending approval and a follow-up email. Maria chooses Adjudicate leave, Aza drafts the email to John, and Maria sends it",
    },
  },
  {
    id: "resolved",
    chapter: "Results",
    kicker: "Later",
    title: "John’s case is resolved",
    text: "John uploads a corrected letter, Maria approves his leave, and every update shows Resolved.",
    length: 4.5,
    media: ({ box, reduced }) => (
      <Rise
        src={resolved}
        alt="A to Z request details for John’s intermittent leave request, closed, with all five stages complete"
        glow="rgb(76 217 100 / 0.35)"
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "results",
    chapter: "Results",
    kicker: "Results",
    title: "What changed after launch",
    length: 7,
    media: ({ reduced }) => <Figures items={RESULTS} reduced={reduced} />,
  },
];

export function LeaveReel() {
  return <Reel scenes={SCENES} />;
}
