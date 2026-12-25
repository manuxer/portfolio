/**
 * A short reel of the Hermes case study (/projects/11): the interpreter shortage, what research
 * changed, why Start Up Meetings came first, the screens Anna and John use, how Hermes shipped and
 * the pilot results. Its words, numbers and screens are the case study's own.
 */
import anna from "@/assets/hermes/case/anna.webp?responsive";
import fullscreen from "@/assets/hermes/case/fullscreen.webp?responsive";
import interpreter from "@/assets/hermes/case/interpreter.webp?responsive";
import john from "@/assets/hermes/case/john.webp?responsive";
import landing from "@/assets/hermes/case/landing.webp?responsive";
import mavisCart from "@/assets/hermes/case/mavis-cart.webp?responsive";
import releaseMlp from "@/assets/hermes/case/release-mlp.webp?responsive";
import releasePreMlp from "@/assets/hermes/case/release-pre-mlp.webp?responsive";
import session from "@/assets/hermes/case/session.webp?responsive";
import setup from "@/assets/hermes/case/setup.webp?responsive";
import siteVisits from "@/assets/hermes/case/site-visits.webp?responsive";
import transcript from "@/assets/hermes/case/transcript.webp?responsive";
import hero from "@/assets/hermes/h26.png?responsive";
import { Reel } from "./Reel";
import type { Figure, Scene } from "./reel";
import { Figures, HeroShot, Pairs, People, Rise, Screens, Spotlight, Window } from "./shots";

const PROBLEM: Figure[] = [
  { text: "20–40%", label: "of interpreter requests went unfilled" },
  { value: 0, suffix: "%", label: "fill rate at the Reno, Nevada site" },
  { text: "3,500+", label: "DHH associates in the US" },
  { text: "~$100M", label: "spent on sign language services in 2025" },
];

const RESULTS: Figure[] = [
  { value: 90, suffix: "%+", label: "coverage for daily meetings in pilot sites, up from about 60%" },
  { text: "30–40%", label: "more real-time participation in meetings" },
  { text: "< 1 min", label: "to set up a session, with 50–60% less effort" },
  { value: 80, suffix: "%+", label: "confidence and repeat usage" },
];

const CHANGED: Array<[string, string]> = [
  ["An AI innovation project", "A need for reliable, everyday access"],
  ["Improving signing quality", "Many associates had no interpretation at all"],
  ["Training modules first", "The most urgent need was in short safety briefings"],
  ["Two-way AI conversation", "One-way communication felt safer and more credible"],
];

/** The session screen's four principles, where the case study marks them (percent of the screen). */
const SESSION_POINTS = [
  { title: "Visibility", x: 63.46, y: 28.65, zoom: 1.15 },
  { title: "Legibility", x: 30.19, y: 77.36, zoom: 1.3 },
  { title: "Trust", x: 30.19, y: 93.11, zoom: 1.6 },
  { title: "User control", x: 73.08, y: 86.53, zoom: 1.45 },
];

const SCENES: Scene[] = [
  {
    id: "intro",
    chapter: "Intro",
    kicker: "Amazon · Disability and Leave Services",
    title: "Hermes, an AI sign language interpreter",
    facts: ["Lead Product Designer", "10 months", "2025"],
    length: 4.5,
    media: ({ box, reduced }) => (
      <HeroShot
        src={hero}
        alt="Amazon’s logo with the name fingerspelled in American Sign Language: six hands over the orange smile arrow, on navy"
        crop={false}
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "problem",
    chapter: "Problem",
    kicker: "The problem",
    title: "Not enough interpreters",
    text: "At Amazon, associates missed safety updates, waited for trainings, and took less part in daily meetings.",
    length: 7,
    media: ({ reduced }) => <Figures items={PROBLEM} reduced={reduced} />,
  },
  {
    id: "visits",
    chapter: "Research",
    kicker: "Research",
    title: "Site visits, day and night shifts",
    beats: [
      { at: 0, text: "I ran research on both shifts and brought the core team with me, so nobody had to imagine the problem." },
      { at: 4, text: "The biggest unknown was whether DHH associates would trust AI-generated signing at all." },
    ],
    length: 8,
    media: ({ box, reduced }) => (
      <Rise
        src={siteVisits}
        alt="Ten photos from site visits: a fulfillment center entrance at night, the GEG2 site sign, a break room with associates, warehouse aisles, a MAVIS cart with a large display, and associates at workstations"
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "changed",
    chapter: "Research",
    kicker: "What research changed",
    title: "Success meant associates could count on Hermes every day",
    text: "A perfect avatar mattered less.",
    length: 8,
    media: ({ box, reduced }) => <Pairs head={["I started with", "Research showed"]} rows={CHANGED} box={box} reduced={reduced} />,
  },
  {
    id: "scope",
    chapter: "Scope",
    kicker: "Scope",
    title: "Start Up Meetings first",
    text: "Short briefings before each shift, where managers share safety updates, daily goals and priorities.",
    beats: [
      { at: 0, text: "They happen every day, so Hermes gets used and tested often." },
      { at: 2.5, text: "They’re time-sensitive. Safety updates can’t wait for an interpreter to be booked." },
      { at: 5, text: "They’re mostly one-way. The manager speaks and associates follow along." },
      { at: 7.5, text: "An AI mistake does the least harm. Messages are short, and captions are there as a backup." },
    ],
    length: 10,
    media: ({ box, reduced }) => (
      <Rise
        src={mavisCart}
        alt="A MAVIS cart on the warehouse floor: a large display on a rolling stand, with standing desks beside it"
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "people",
    chapter: "Scope",
    kicker: "Anna and John",
    title: "Hermes works when neither of them has to think about accessibility",
    length: 6,
    media: ({ box, reduced }) => (
      <People
        people={[
          {
            name: "Anna",
            role: "Deaf associate",
            src: anna,
            alt: "Line drawing of Anna, a woman with short hair tied up, in a soft blue and peach circle",
            items: [
              "Wants the same information as her coworkers, at the same time",
              "Doesn’t want to rely on favors or summaries",
              "Struggles to keep up at Start Up Meetings when no interpreter is there",
            ],
          },
          {
            name: "John",
            role: "Manager who runs Start Up Meetings",
            src: john,
            alt: "Line drawing of John, a man with combed-back hair and stubble, in a soft blue and peach circle",
            items: ["Responsible for keeping everyone informed", "Needs tools that don’t slow him down", "Needs something that just works"],
          },
        ]}
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "setup",
    chapter: "Design",
    face: john,
    kicker: "John · Before the meeting",
    title: "Quick setup",
    beats: [
      { at: 0, text: "Two clear choices: start a new session, or join one that’s already running." },
      { at: 4, text: "Defaults are preselected. Most of the time, John just presses Start session." },
    ],
    length: 8,
    media: ({ box, beat, reduced }) => (
      <Screens
        screens={[
          {
            src: landing,
            alt: "Hermes landing page on a laptop: “Welcome to Hermes!” with two options, Start a new session and Join a session",
          },
          {
            src: setup,
            alt: "The Start a session window on a laptop: session type set to Start Up Meeting, captions in English, the built-in mic selected with a live input level meter, a consent checkbox, and a Start session button",
          },
        ]}
        active={beat}
        enter="fade"
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "session",
    chapter: "Design",
    face: anna,
    kicker: "Anna · In the meeting",
    title: "The session screen",
    beats: [
      { at: 0, text: "Visibility. The signing avatar comes first, sized for a large shared screen." },
      { at: 3.25, text: "Legibility. Large, high-contrast captions, on by default." },
      { at: 6.5, text: "Trust. A clear note that the interpretation is AI-generated and may not always be accurate." },
      { at: 9.75, text: "User control. Transcript, captions and interpreter in one bar." },
    ],
    length: 13,
    media: ({ box, beat, reduced }) => (
      <Spotlight
        src={session}
        alt="The Hermes session screen: a signing avatar in the center, the caption “How are you all doing today?”, a control bar at the bottom right, and the note “Hermes may not always be accurate” below"
        points={SESSION_POINTS}
        active={beat}
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "controls",
    chapter: "Design",
    face: anna,
    kicker: "Anna · Catching up",
    title: "The key controls sit together in one bar",
    beats: [
      { at: 0, text: "The transcript opens next to the avatar, so Anna can catch up on her own." },
      { at: 3, text: "Associates can pick the interpreter they prefer." },
      { at: 6, text: "In full screen, the avatar, captions and transcript take up the whole display." },
    ],
    length: 9,
    media: ({ box, beat, reduced }) => (
      <Screens
        screens={[
          {
            src: transcript,
            alt: "The session screen with the transcript panel open beside the avatar, each line with a timestamp",
          },
          {
            src: interpreter,
            alt: "The Choose your interpreter window, showing five avatars of different backgrounds to pick from",
          },
          { src: fullscreen, alt: "Full screen mode: the avatar and transcript fill the whole display, with no app header" },
        ]}
        active={beat}
        enter="fade"
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "launch",
    chapter: "Launch",
    kicker: "Launch",
    title: "Captions first, then the avatar",
    text: "Engineering hit technical limits with the avatar, so captions and the transcript shipped first.",
    beats: [
      { at: 0, text: "Pre-MLP: captions and live transcript" },
      { at: 4, text: "MLP: signing avatar added" },
    ],
    length: 8,
    media: ({ box, beat, reduced }) => (
      <Window
        screens={[
          {
            src: releasePreMlp,
            alt: "The pre-MLP session screen: large captions fill the main area, with no avatar, and a transcript panel with timestamps sits on the right",
          },
          {
            src: releaseMlp,
            alt: "The MLP session screen: the signing avatar fills the main area with a caption under it, and the same transcript panel sits on the right",
          },
        ]}
        active={beat}
        ratio={1560 / 1052}
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "results",
    chapter: "Results",
    kicker: "Results",
    title: "What changed in the pilot sites",
    length: 8.5,
    media: ({ reduced }) => <Figures items={RESULTS} reduced={reduced} />,
  },
];

export function HermesReel() {
  return <Reel scenes={SCENES} />;
}
