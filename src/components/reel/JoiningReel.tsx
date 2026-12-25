/**
 * A short reel of the Joining Amazon case study (/projects/14): the problem from both sides, what
 * research found, where the experience lives, Damien's weeks before Day 1, Emma's view in Manager
 * Hub and the results. Its words, numbers and screens are the case study's own.
 */
import bgcProgress from "@/assets/joining/bgc-progress.webp?responsive";
import damien from "@/assets/joining/damien.webp?responsive";
import dayOneHome from "@/assets/joining/day1-home.webp?responsive";
import dayOneSignIn from "@/assets/joining/day1-sign-in.webp?responsive";
import emma from "@/assets/joining/emma.webp?responsive";
import hero from "@/assets/joining/hero.webp?responsive";
import homeReady from "@/assets/joining/home-ready.webp?responsive";
import homeStart from "@/assets/joining/home-start.webp?responsive";
import hubDamien from "@/assets/joining/hub-damien.webp?responsive";
import hubTeam from "@/assets/joining/hub-team.webp?responsive";
import laptopPick from "@/assets/joining/laptop-pick.webp?responsive";
import loginPick from "@/assets/joining/login-pick.webp?responsive";
import loginSaved from "@/assets/joining/login-saved.webp?responsive";
import myhrAsk from "@/assets/joining/myhr-ask.webp?responsive";
import myhrReply from "@/assets/joining/myhr-reply.webp?responsive";
import stepMenu from "@/assets/joining/step-menu.webp?responsive";
import steps from "@/assets/joining/steps.webp?responsive";
import { Reel } from "./Reel";
import type { Beat, Figure, Scene } from "./reel";
import { Cards, Figures, HeroShot, People, Screens, Window, type ScreenItem } from "./shots";

const RESULTS: Figure[] = [
  { value: 0, label: "missed start dates from unfinished steps, in the pilot across 12 hires" },
  { value: 45, suffix: "%", label: "fewer status questions to HR per new hire" },
  { value: 65, suffix: "%", label: "fewer emails from managers chasing progress" },
  { value: 95, suffix: "%", label: "of new hires felt ready for Day\u00a01 in the pre-start survey" },
];

/** Three of Damien's screens, one for each caption line, three seconds apart. */
const damienScene = (
  id: string,
  kicker: string,
  title: string,
  lines: Array<[string, ScreenItem]>,
): Scene => ({
  id,
  chapter: "Damien",
  face: damien,
  kicker,
  title,
  beats: lines.map(([text], i): Beat => ({ at: i * 3, text })),
  length: 9,
  media: ({ box, beat, reduced }) => (
    <Screens screens={lines.map(([, screen]) => screen)} active={beat} box={box} reduced={reduced} />
  ),
});

const SCENES: Scene[] = [
  {
    id: "intro",
    chapter: "Intro",
    kicker: "Amazon · A\u00a0to\u00a0Z, MyHR and Manager Hub",
    title: "Joining Amazon, from offer to Day\u00a01",
    facts: ["Lead Product Designer", "6 months", "2023"],
    length: 4.5,
    media: ({ box, reduced }) => (
      <HeroShot
        src={hero}
        alt="Three A to Z phone screens: Damien’s pre-boarding home 28 days before his first day, the same home five days out with all 11 steps complete, and A to Z on Day 1 with a welcome banner"
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "problem",
    chapter: "Problem",
    kicker: "The problem",
    title: "Between “yes” and Day\u00a01, new hires were on their own",
    text: "Their managers couldn’t see how they were doing.",
    length: 7.5,
    media: ({ box, reduced }) => (
      <People
        people={[
          {
            name: "Damien",
            role: "New hire · SDE II",
            src: damien,
            alt: "Illustration of Damien",
            items: [
              "Information was spread across many tools and emails.",
              "It was hard to tell if a step was really done.",
              "A missed step could delay the start date.",
            ],
          },
          {
            name: "Emma",
            role: "Hiring manager",
            src: emma,
            alt: "Illustration of Emma",
            items: [
              "No way to see how a new hire was doing.",
              "Problems meant chasing several teams by email.",
              "No way to be sure the new hire would be ready.",
            ],
          },
        ]}
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "research",
    chapter: "Research",
    kicker: "Research",
    title: "What I found",
    beats: [
      { at: 0, text: "People felt unsure for weeks. The steps only took a few hours, but people didn’t know where things stood." },
      { at: 2.8, text: "Most questions were about waiting, on steps like the background check." },
      { at: 5.6, text: "Every team had its own tool, and the new hire had to track them all." },
    ],
    length: 8.5,
    media: ({ reduced }) => (
      <Figures
        items={[
          { value: 12, label: "new-hire interviews" },
          { value: 7, label: "manager interviews" },
        ]}
        reduced={reduced}
      />
    ),
  },
  {
    id: "decision",
    chapter: "Decision",
    kicker: "The big decision",
    title: "Where should this live?",
    beats: [
      { at: 0, text: "A separate website, an email checklist, or inside the A\u00a0to\u00a0Z app." },
      { at: 3.5, text: "I recommended the hardest option because people keep using it after Day\u00a01." },
    ],
    length: 7.5,
    media: ({ box, beat, reduced }) => (
      <Cards
        items={[
          { label: "Option A", title: "A separate website", text: "Another login, and people stop using it on Day\u00a01." },
          { label: "Option B", title: "An email checklist", text: "Email can’t show progress." },
          {
            label: "Option C",
            title: "Inside the A\u00a0to\u00a0Z app",
            text: "Sign-in and alerts already exist, and new hires keep using it once they start.",
          },
        ]}
        picked={beat >= 1 ? 2 : undefined}
        box={box}
        reduced={reduced}
      />
    ),
  },
  damienScene("home", "Damien · Home", "Always know where you stand", [
    [
      "His countdown and a progress bar, with 0 of 11 steps done.",
      {
        src: homeStart,
        alt: "A to Z pre-boarding home: Welcome to Amazon Damien, 28 days until your first day, with the date, office address and 0 of 11 steps complete",
      },
    ],
    [
      "Due-soon warnings, and a locked step that says what it’s waiting on.",
      {
        src: steps,
        alt: "Steps to complete: relocation is locked until the background check is complete, and the next steps are due in 7 days",
      },
    ],
    [
      "He can jump between steps from a menu at the top of every page.",
      {
        src: stepMenu,
        alt: "The pre-boarding steps menu open, listing all 11 steps with due-in-9-days warnings and completed steps",
      },
    ],
  ]),
  damienScene("wait", "Damien · Background check", "Making the wait easier", [
    [
      "A simple tracker shows each stage of the check, with the time and due date up front.",
      {
        src: bgcProgress,
        alt: "Complete Background check step: a 45 minute activity, due in 7 days and in progress, with a tracker for submitting information, processing and information shared",
      },
    ],
    [
      "Every step has a “Contact MyHR” link, where he can send a request.",
      {
        src: myhrAsk,
        alt: "Create a request form titled Request update on BGC, with a message asking for an update on the background check",
      },
    ],
    [
      "Requests go to the right team, and he can track the reply.",
      {
        src: myhrReply,
        alt: "Request details: Damien’s message asking for an update, and a reply from MyHR live support saying the check should be done by tomorrow",
      },
    ],
  ]),
  damienScene("defaults", "Damien · Small choices", "Every choice has a safe default", [
    [
      "Suggested logins come first, and he can still make his own.",
      {
        src: loginPick,
        alt: "Choose your login: suggested logins such as dfritz and damienfritz, an option to create your own, and a Save button",
      },
    ],
    [
      "Each confirmation says what happens next.",
      {
        src: loginSaved,
        alt: "Choose your Login marked Complete, with a note that his manager will share his login and a temporary password on his first day",
      },
    ],
    [
      "People moving from an intern or contractor role can keep the laptop they already have.",
      {
        src: laptopPick,
        alt: "Choose your IT equipment: keep the existing Amazon-issued system, or pick a Mac or Windows laptop, with a keyboard layout choice",
      },
    ],
  ]),
  damienScene("day1", "Damien · Day\u00a01", "Day\u00a01 in the same app", [
    [
      "Five days out, all 11 steps are done.",
      { src: homeReady, alt: "Pre-boarding home five days before his first day, with 11 of 11 steps complete" },
    ],
    [
      "On Day\u00a01, he signs in with his new work login.",
      {
        src: dayOneSignIn,
        alt: "A to Z log-in on Day 1 with a Welcome to day 1 banner asking him to log in as a corporate Amazonian",
      },
    ],
    [
      "A welcome banner starts onboarding, and pay, time off and benefits show up in the menu.",
      {
        src: dayOneHome,
        alt: "A to Z home with an It’s official, you’re an Amazonian now banner, a Begin Onboarding button and the employee menu",
      },
    ],
  ]),
  {
    id: "emma",
    chapter: "Emma",
    face: emma,
    kicker: "Emma · Manager Hub",
    title: "Emma’s view",
    text: "For managers, I used a tool they already know.",
    beats: [
      { at: 0, text: "Damien appears in her team list, tagged ‘Pending start’." },
      { at: 3.5, text: "She can see what she needs to do, like reviewing his bio and planning his onboarding." },
      { at: 7, text: "She never sees private details, like screening, immigration or health information." },
    ],
    length: 9.5,
    media: ({ box, beat, reduced }) => (
      <Window
        screens={[
          {
            src: hubTeam,
            alt: "Manager Hub home: Emma’s team members table, with Damien Fritz tagged Pending start and two actions, review submitted bio and create an onboarding plan",
            focus: "50% 92%",
            zoom: { scale: 2, x: 6, y: 50 },
          },
          {
            src: hubDamien,
            alt: "Damien’s page in Manager Hub: your actions for Damien, review his submitted bio and create an onboarding plan, and his start date with a link to adjust it",
          },
        ]}
        active={Math.min(beat, 1)}
        ratio={1.3}
        box={box}
        reduced={reduced}
      />
    ),
  },
  {
    id: "results",
    chapter: "Results",
    kicker: "Results",
    title: "The Day-1 ready rate went from 40% to 85%",
    length: 8,
    media: ({ reduced }) => <Figures items={RESULTS} reduced={reduced} />,
  },
];

export function JoiningReel() {
  return <Reel scenes={SCENES} />;
}
