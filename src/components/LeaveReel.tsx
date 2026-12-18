/**
 * A short reel of the leave case study (/projects/8): about 90 seconds that go from the problem to
 * John's request, his updates, Maria's review and the results, using the page's own screens and
 * prototype videos. It plays on its own while it's on screen (unless reduced motion is requested),
 * and it can be paused, stepped through or jumped by chapter. The captions follow the videos.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { Img } from "@/components/Img";
import { Heading } from "@/components/StoryParts";
import { cn } from "@/lib/cn";
import type { ImageSource } from "@/lib/image";
import { ease } from "@/lib/motion";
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

/* ───────────────────────── scenes ───────────────────────── */

/** A caption line that takes over at `at` seconds, in the scene's own time (video time for videos). */
interface Beat {
  at: number;
  text: string;
  /** Zoom on the video from this beat on: scale, around a point given in percent. */
  zoom?: { scale: number; x: number; y: number };
}

interface ReelVideo {
  src: string;
  poster: string;
  width: number;
  height: number;
  /** How it's framed: John's phone, the My HR panel, or USC on a desktop. */
  frame: "phone" | "panel" | "desk";
  label: string;
}

interface Scene {
  id: "intro" | "problem" | "request" | "updates" | "ask" | "review" | "resolved" | "results";
  chapter: string;
  face?: ImageSource;
  kicker: string;
  title: string;
  text?: string;
  beats?: Beat[];
  /** Seconds in the scene's own time: the video's length, or how long a still scene stays. */
  length: number;
  /** Playback speed. Still scenes run at 1. */
  rate: number;
  video?: ReelVideo;
}

const REVIEW_ZOOM = { scale: 1.7, x: 0, y: 58 };

const SCENES: Scene[] = [
  {
    id: "intro",
    chapter: "Intro",
    kicker: "Amazon · Disability and Leave Services",
    title: "AI-assisted leave, from request to resolution",
    // A word joiner keeps the years on one line.
    text: "Lead Product Designer · 6 months · 2024–\u20602025",
    length: 4.5,
    rate: 1,
  },
  {
    id: "problem",
    chapter: "Problem",
    kicker: "The problem",
    title: "Asking for leave was confusing",
    text: "Employees heard nothing after they submitted, and case managers checked every document by hand.",
    length: 7,
    rate: 1,
  },
  {
    id: "request",
    chapter: "John",
    face: johnFace,
    kicker: "John · Employee",
    title: "John asks for leave in his own words",
    beats: [
      { at: 0, text: "He opens the A to Z Assistant on his phone." },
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
    rate: 1,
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
    rate: 1,
  },
  {
    id: "results",
    chapter: "Results",
    kicker: "Results",
    title: "What changed after launch",
    length: 7,
    rate: 1,
  },
];

/** Seconds a scene takes to watch. */
const realLength = (s: Scene) => s.length / s.rate;

/** When each scene starts, in seconds from the start of the reel. */
const STARTS = SCENES.map((_, i) => SCENES.slice(0, i).reduce((sum, s) => sum + realLength(s), 0));
const TOTAL = STARTS[STARTS.length - 1] + realLength(SCENES[SCENES.length - 1]);
const END = SCENES.length;

const CHAPTERS = SCENES.reduce<Array<{ name: string; scenes: number[] }>>((acc, s, i) => {
  const last = acc[acc.length - 1];
  if (last?.name === s.chapter) last.scenes.push(i);
  else acc.push({ name: s.chapter, scenes: [i] });
  return acc;
}, []);

interface Figure {
  value?: number;
  prefix?: string;
  suffix?: string;
  /** Shown as written, for ranges. */
  text?: string;
  unit?: string;
  label: string;
}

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
const UPDATES: Array<{ src: ImageSource; alt: string; wide?: boolean }> = [
  {
    src: detailsProgress,
    alt: "AtoZ request details: intermittent leave request assigned to an advisor, with case progress Submitted, Assigned, In progress, Pending response and Resolved",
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
  { src: homeTile, alt: "AtoZ home screen with a pending review tile for the intermittent leave request" },
];

const HERO_ALT =
  "USC document review with Aza beside a doctor’s letter, and in front, AZA summarizing John’s doctor’s note as an intermittent leave";

/* ───────────────────────── helpers ───────────────────────── */

const clock = (seconds: number) => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** The last beat that has started by `t`. */
const beatAt = (beats: Beat[] | undefined, t: number) => {
  if (!beats) return 0;
  let i = 0;
  beats.forEach((b, j) => {
    if (b.at <= t) i = j;
  });
  return i;
};

/** The content size of an element, kept up to date. */
function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, box] as const;
}

/** The largest w×h with this aspect ratio that fits in the box. */
function fit(box: { w: number; h: number }, ratio: number, maxH = Infinity) {
  let h = Math.min(box.h, maxH);
  let w = h * ratio;
  if (w > box.w) {
    w = box.w;
    h = w / ratio;
  }
  return { w: Math.floor(w), h: Math.floor(h) };
}

const STAGE_BG =
  "radial-gradient(60% 55% at 88% 8%, rgb(91 129 193 / 0.3), transparent 70%), radial-gradient(55% 50% at 6% 100%, rgb(110 72 230 / 0.2), transparent 70%), #0b0b0d";

const control =
  "grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-[background-color,transform] duration-200 hover:bg-white/20 active:scale-95";

/* ───────────────────────── reel ───────────────────────── */

export function LeaveReel() {
  const reduced = useReducedMotion() ?? false;
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fillRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const timeRef = useRef<HTMLSpanElement>(null);

  const [index, setIndex] = useState(0);
  /** Goes up each time a scene starts, so starting the same scene again replays it. */
  const [take, setTake] = useState(0);
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(
    () => typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  /** Seconds into the current scene, in its own time. */
  const elapsed = useRef(0);
  const indexRef = useRef(index);
  const beatRef = useRef(beat);
  indexRef.current = index;
  beatRef.current = beat;

  const ended = index === END;
  const scene = ended ? undefined : SCENES[index];
  const running = playing && inView && pageVisible && !ended;
  const runningRef = useRef(running);
  runningRef.current = running;

  /** Moves the progress bars, the clock and the current beat to the current time. Reads refs only. */
  const paint = useCallback(() => {
    const i = indexRef.current;
    const s = SCENES[i];
    const t = s ? Math.min(elapsed.current, s.length) : 0;
    fillRefs.current.forEach((el, j) => {
      if (!el) return;
      const p = j < i ? 1 : j > i ? 0 : s ? t / s.length : 1;
      el.style.transform = `scaleX(${p})`;
    });
    if (timeRef.current) {
      const now = s ? STARTS[i] + t / s.rate : TOTAL;
      timeRef.current.textContent = `${clock(now)} / ${clock(TOTAL)}`;
    }
    const b = beatAt(s?.beats, t);
    if (b !== beatRef.current) {
      beatRef.current = b;
      setBeat(b);
    }
  }, []);

  const goTo = useCallback((i: number) => {
    elapsed.current = 0;
    beatRef.current = 0;
    setBeat(0);
    setTake((n) => n + 1);
    setIndex(Math.max(0, Math.min(END, i)));
  }, []);

  const next = useCallback(() => goTo(indexRef.current + 1), [goTo]);

  /** Early in a scene, go back one; later, start the scene again. */
  const prev = useCallback(() => {
    const i = indexRef.current;
    if (i === END) goTo(END - 1);
    else goTo(elapsed.current / SCENES[i].rate > 2.5 ? i : i - 1);
  }, [goTo]);

  const restart = useCallback(() => {
    goTo(0);
    setPlaying(true);
  }, [goTo]);

  /** If the browser won't start a video without a tap, wait for the viewer. */
  const onPlayError = useCallback((err: unknown) => {
    if (err instanceof DOMException && err.name === "NotAllowedError") setPlaying(false);
  }, []);

  useLayoutEffect(paint, [index, take, paint]);

  // Play only while at least half of the stage is on screen and the tab is showing.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(el);
    const onVisibility = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // The clock: still scenes count frames, video scenes follow the video.
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const s = SCENES[indexRef.current];
      if (s.video) {
        const v = videoRef.current;
        if (v) elapsed.current = v.currentTime;
      } else {
        elapsed.current += dt * s.rate;
        if (elapsed.current >= s.length) {
          paint();
          next();
          return;
        }
      }
      paint();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, index, take, next, paint]);

  // Play or pause the current video, and stop any video that is fading out.
  useEffect(() => {
    const current = videoRef.current;
    stageRef.current?.querySelectorAll("video[data-reel]").forEach((v) => {
      if (v !== current) (v as HTMLVideoElement).pause();
    });
    if (!current) return;
    if (running) current.play().catch(onPlayError);
    else current.pause();
  }, [running, index, take, onPlayError]);


  /** Attaches the current scene's video. A ref cleanup keeps a video that is fading out from clearing it. */
  const attachVideo = useCallback((el: HTMLVideoElement | null) => {
    if (!el) return;
    const s = SCENES[indexRef.current];
    if (s?.video && el.dataset.scene === s.id) {
      videoRef.current = el;
      el.playbackRate = s.rate;
      if (runningRef.current) el.play().catch(onPlayError);
    }
    return () => {
      if (videoRef.current === el) videoRef.current = null;
    };
  }, [onPlayError]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if ((e.key === " " || e.key === "k") && e.target === e.currentTarget) {
      e.preventDefault();
      if (ended) restart();
      else setPlaying((p) => !p);
    }
  };

  const nextVideo = SCENES[index + 1]?.video;
  const fade = reduced ? { duration: 0.2 } : { duration: 0.55, ease: ease.out };

  return (
    <div>
      <Heading eyebrow="Reel" title={`The project in ${Math.round(TOTAL / 10) * 10} seconds`} />

      <div
        ref={stageRef}
        role="region"
        aria-roledescription="reel"
        aria-label="Project reel. Use the left and right arrow keys to move between parts."
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="relative mt-10 h-[clamp(600px,calc(100svh_-_72px),780px)] overflow-hidden rounded-[28px] text-white shadow-[0_30px_80px_-40px_rgb(0_0_0/0.55)] ring-1 ring-black/5 md:mt-14 md:h-[clamp(620px,calc(100svh_-_96px),820px)] lg:h-[clamp(560px,calc(100svh_-_120px),680px)] lg:rounded-[36px] dark:ring-white/12"
        style={{ background: STAGE_BG }}
      >
        <div className="absolute inset-0 flex flex-col p-4 sm:p-6 lg:p-8">
          {/* Progress: one bar per scene, grouped and named by chapter. */}
          <div className="flex gap-2 lg:gap-3">
            {CHAPTERS.map((ch) => {
              const current = !ended && ch.scenes.includes(index);
              return (
                <div
                  key={ch.name}
                  className="min-w-0"
                  style={{ flexGrow: ch.scenes.reduce((sum, i) => sum + realLength(SCENES[i]), 0), flexBasis: 0 }}
                >
                  <button
                    type="button"
                    onClick={() => goTo(ch.scenes[0])}
                    className={cn(
                      "hidden w-full truncate text-left text-[0.8rem] font-medium tracking-[-0.01em] transition-colors duration-300 lg:block",
                      current ? "text-white" : "text-white/50 hover:text-white/80",
                    )}
                  >
                    {ch.name}
                  </button>
                  <div className="flex gap-1 lg:mt-2.5">
                    {ch.scenes.map((i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => goTo(i)}
                        aria-label={`Go to part ${i + 1}: ${SCENES[i].title}`}
                        aria-current={i === index ? "step" : undefined}
                        className="group flex h-4 min-w-0 items-center"
                        style={{ flexGrow: realLength(SCENES[i]), flexBasis: 0 }}
                      >
                        <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/20 transition-colors group-hover:bg-white/30">
                          <span
                            ref={(el) => {
                              fillRefs.current[i] = el;
                            }}
                            className="block h-full w-full origin-left rounded-full bg-white"
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-4 sm:mt-6 lg:mt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-x-12 lg:gap-y-6">
            {/* Caption */}
            <div className="grid lg:col-start-1 lg:row-start-1 lg:items-center" aria-live={running ? "off" : "polite"}>
              <AnimatePresence initial={false}>
                <motion.div
                  key={`${scene?.id ?? "end"}-${take}`}
                  className="[grid-area:1/1]"
                  initial={{ opacity: 0, y: reduced ? 0 : 14 }}
                  animate={{ opacity: 1, y: 0, transition: { ...fade, delay: 0.12 } }}
                  exit={{ opacity: 0, y: reduced ? 0 : -8, transition: { duration: 0.25 } }}
                >
                  {scene ? (
                    <Caption scene={scene} beat={beat} />
                  ) : (
                    <EndCaption onRestart={restart} reduced={reduced} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Media */}
            <Media className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              {(box) => (
                <AnimatePresence initial={false}>
                  <motion.div
                    key={`${scene?.id ?? "end"}-${take}`}
                    className="absolute inset-0 grid place-items-center"
                    initial={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
                    animate={{ opacity: 1, scale: 1, transition: fade }}
                    exit={{ opacity: 0, transition: { duration: 0.3 } }}
                  >
                    <SceneMedia
                      scene={scene}
                      beat={beat}
                      box={box}
                      reduced={reduced}
                      attachVideo={attachVideo}
                      onEnded={(id) => {
                        if (SCENES[indexRef.current]?.id === id) next();
                      }}
                    />
                  </motion.div>
                </AnimatePresence>
              )}
            </Media>

            {/* Controls */}
            <div className="flex items-center gap-2 lg:col-start-1 lg:row-start-2">
              <button
                type="button"
                onClick={() => (ended ? restart() : setPlaying((p) => !p))}
                className={cn(control, "bg-white text-black hover:bg-white/85")}
                aria-label={ended ? "Watch the reel again" : playing ? "Pause the reel" : "Play the reel"}
              >
                {ended ? (
                  <RotateCcw size={17} strokeWidth={2.3} />
                ) : playing ? (
                  <Pause size={17} strokeWidth={2.3} fill="currentColor" />
                ) : (
                  <Play size={17} strokeWidth={2.3} fill="currentColor" className="translate-x-px" />
                )}
              </button>
              <button type="button" onClick={prev} className={control} aria-label="Previous part" disabled={index === 0}>
                <ChevronLeft size={19} strokeWidth={2.2} />
              </button>
              <button type="button" onClick={next} className={control} aria-label="Next part" disabled={ended}>
                <ChevronRight size={19} strokeWidth={2.2} />
              </button>
              <span ref={timeRef} aria-hidden="true" className="ml-2 text-[0.85rem] tabular-nums text-white/60" />
            </div>
          </div>
        </div>

        {/* Start loading the next video while this scene plays. */}
        {running && nextVideo && (
          <video
            src={nextVideo.src}
            preload="auto"
            muted
            playsInline
            aria-hidden="true"
            tabIndex={-1}
            className="pointer-events-none absolute h-px w-px opacity-0"
          />
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── caption ───────────────────────── */

function Kicker({ scene }: { scene: Pick<Scene, "face" | "kicker"> }) {
  return (
    <p className="flex items-center gap-2.5 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-white/60">
      {scene.face && (
        <span className="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-white">
          <Img src={scene.face} alt="" sizes="28px" className="h-full w-full object-cover" />
        </span>
      )}
      {scene.kicker}
    </p>
  );
}

const titleClass =
  "mt-3 font-[family-name:var(--font-display)] text-[1.45rem] font-semibold leading-[1.12] tracking-[-0.03em] text-balance sm:text-[1.8rem] lg:mt-4 lg:text-[2.35rem] lg:leading-[1.08]";

function Caption({ scene, beat }: { scene: Scene; beat: number }) {
  const beats = scene.beats;
  return (
    <div>
      <Kicker scene={scene} />
      <h3 className={titleClass}>{scene.title}</h3>
      {scene.text && (
        <p className="mt-2 text-[0.98rem] leading-snug text-white/70 sm:text-[1.05rem] lg:mt-4 lg:text-[1.1rem] lg:leading-relaxed">
          {scene.text}
        </p>
      )}
      {beats && (
        <>
          {/* Small screens: the current line only. */}
          <div className="mt-2 grid lg:hidden">
            <AnimatePresence initial={false}>
              <motion.p
                key={beat}
                className="text-[0.98rem] leading-snug text-white/80 [grid-area:1/1] sm:text-[1.05rem]"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.35, delay: 0.1 } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                {beats[beat]?.text}
              </motion.p>
            </AnimatePresence>
          </div>
          {/* Large screens: every line, with the current one lit. */}
          <ol className="mt-6 hidden space-y-1 lg:block">
            {beats.map((b, i) => (
              <li
                key={b.text}
                className={cn(
                  "flex gap-3 rounded-xl py-1.5 text-[1.02rem] leading-snug transition-colors duration-500",
                  i === beat ? "text-white" : i < beat ? "text-white/45" : "text-white/30",
                )}
              >
                <span
                  className={cn(
                    "mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-500",
                    i === beat ? "bg-[var(--brand-blue)]" : "bg-white/25",
                  )}
                />
                {b.text}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

function EndCaption({ onRestart, reduced }: { onRestart: () => void; reduced: boolean }) {
  return (
    <div>
      <Kicker scene={{ kicker: "End of the reel" }} />
      <h3 className={titleClass}>The full case study is below</h3>
      <p className="mt-2 text-[0.98rem] leading-snug text-white/70 sm:text-[1.05rem] lg:mt-4 lg:text-[1.1rem] lg:leading-relaxed">
        It covers the research and the design decisions in more detail.
      </p>
      <div className="mt-5 flex flex-wrap gap-3 lg:mt-8">
        <button
          type="button"
          className="btn btn-sm bg-white text-black hover:bg-white/85"
          onClick={() =>
            document.getElementById("overview")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
          }
        >
          Read the case study
          <ArrowDown size={16} strokeWidth={2.2} className="nudge-down" />
        </button>
        <button type="button" className="btn btn-sm bg-white/10 text-white hover:bg-white/20" onClick={onRestart}>
          <RotateCcw size={15} strokeWidth={2.2} />
          Watch again
        </button>
      </div>
    </div>
  );
}

/* ───────────────────────── media ───────────────────────── */

type Box = { w: number; h: number };

function Media({ className, children }: { className?: string; children: (box: Box) => ReactNode }) {
  const [ref, box] = useBox<HTMLDivElement>();
  return (
    <div ref={ref} className={cn("relative min-h-0", className)}>
      {box.w > 0 && box.h > 0 && children(box)}
    </div>
  );
}

function SceneMedia({
  scene,
  beat,
  box,
  reduced,
  attachVideo,
  onEnded,
}: {
  scene: Scene | undefined;
  beat: number;
  box: Box;
  reduced: boolean;
  attachVideo: (el: HTMLVideoElement | null) => (() => void) | undefined;
  onEnded: (id: Scene["id"]) => void;
}) {
  if (!scene) return <HeroShot box={box} reduced />;
  if (scene.video) {
    return (
      <VideoShot
        scene={scene}
        video={scene.video}
        zoom={reduced ? undefined : scene.beats?.[beat]?.zoom}
        box={box}
        attachVideo={attachVideo}
        onEnded={onEnded}
      />
    );
  }
  switch (scene.id) {
    case "intro":
      return <HeroShot box={box} reduced={reduced} />;
    case "problem":
      return <Figures items={PROBLEM} reduced={reduced} />;
    case "updates":
      return <UpdatesShot box={box} active={beat} reduced={reduced} />;
    case "resolved":
      return <ResolvedShot box={box} reduced={reduced} />;
    case "results":
      return <Figures items={RESULTS} reduced={reduced} />;
    default:
      return null;
  }
}

function HeroShot({ box, reduced }: { box: Box; reduced: boolean }) {
  // In a tall space, a square crop keeps both screens large.
  const portrait = box.h > box.w * 1.2;
  const size = fit(box, portrait ? 1 : 1.6);
  return (
    <div className="overflow-hidden rounded-[18px] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-white/10" style={{ width: size.w, height: size.h }}>
      <motion.div
        className="h-full w-full"
        initial={{ scale: reduced ? 1 : 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 6, ease: ease.out }}
      >
        <Img
          src={hero}
          alt={HERO_ALT}
          sizes={`${Math.ceil(size.h * 1.6)}px`}
          className={cn("h-full w-full object-cover", portrait && "object-[64%_50%]")}
        />
      </motion.div>
    </div>
  );
}

function VideoShot({
  scene,
  video,
  zoom,
  box,
  attachVideo,
  onEnded,
}: {
  scene: Scene;
  video: ReelVideo;
  zoom?: Beat["zoom"];
  box: Box;
  attachVideo: (el: HTMLVideoElement | null) => (() => void) | undefined;
  onEnded: (id: Scene["id"]) => void;
}) {
  const ratio = video.width / video.height;
  const origin = scene.beats?.find((b) => b.zoom)?.zoom;
  const element = (
    <video
      ref={attachVideo}
      data-reel=""
      data-scene={scene.id}
      src={video.src}
      poster={video.poster}
      width={video.width}
      height={video.height}
      muted
      playsInline
      preload="auto"
      aria-label={video.label}
      onLoadedMetadata={(e) => {
        e.currentTarget.playbackRate = scene.rate;
      }}
      onEnded={() => onEnded(scene.id)}
      className="block h-full w-full object-cover"
    />
  );

  if (video.frame === "phone") {
    // A phone: the screen keeps the video's shape inside a thin bezel.
    const bezel = 7;
    const screenH = Math.min(box.h, 620) - bezel * 2;
    let screenW = screenH * ratio;
    let h = screenH;
    if (screenW + bezel * 2 > box.w) {
      screenW = box.w - bezel * 2;
      h = screenW / ratio;
    }
    const radius = Math.round((screenW + bezel * 2) * 0.13);
    return (
      <div
        className="bg-[#1c1c1e] shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/15"
        style={{ width: screenW + bezel * 2, height: h + bezel * 2, padding: bezel, borderRadius: radius }}
      >
        <div className="h-full w-full overflow-hidden bg-white" style={{ borderRadius: radius - bezel }}>
          {element}
        </div>
      </div>
    );
  }

  if (video.frame === "panel") {
    const size = fit(box, ratio, 600);
    return (
      <div className="overflow-hidden rounded-[14px] bg-white shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/15" style={{ width: size.w, height: size.h }}>
        {element}
      </div>
    );
  }

  // USC on a desktop: a window with a slim title bar, and the camera can move in.
  const bar = 22;
  const w = Math.floor(Math.min(box.w, (box.h - bar) * ratio));
  const h = Math.floor(w / ratio);
  return (
    <div
      className="overflow-hidden rounded-[12px] bg-[#232d37] shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/15"
      style={{ width: w, height: h + bar }}
    >
      <div className="flex items-center gap-1.5 bg-[#2b2b2e] px-3" style={{ height: bar }} aria-hidden="true">
        <span className="h-2 w-2 rounded-full bg-white/25" />
        <span className="h-2 w-2 rounded-full bg-white/25" />
        <span className="h-2 w-2 rounded-full bg-white/25" />
      </div>
      <div className="overflow-hidden" style={{ height: h }}>
        <motion.div
          className="h-full w-full"
          style={{ transformOrigin: origin ? `${origin.x}% ${origin.y}%` : "50% 50%" }}
          initial={false}
          animate={{ scale: zoom?.scale ?? 1 }}
          transition={{ duration: 1.4, ease: ease.inOut }}
        >
          {element}
        </motion.div>
      </div>
    </div>
  );
}

/** Big numbers that rise in one after another. */
function Figures({ items, reduced }: { items: Figure[]; reduced: boolean }) {
  return (
    <div className="grid w-full max-w-[600px] grid-cols-2 gap-x-5 gap-y-6 sm:gap-x-10 sm:gap-y-10">
      {items.map((f, i) => (
        <motion.div
          key={f.label}
          className="border-t border-white/15 pt-3 sm:pt-4"
          initial={{ opacity: 0, y: reduced ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: ease.out, delay: 0.25 + i * 0.5 }}
        >
          <p className="font-[family-name:var(--font-display)] text-[2.1rem] font-semibold leading-none tracking-[-0.045em] tabular-nums sm:text-[3rem] lg:text-[3.4rem]">
            {f.text ?? <Tally figure={f} delay={0.25 + i * 0.5} reduced={reduced} />}
            {f.unit && <span className="ml-1 text-[0.45em] tracking-[-0.02em]">{f.unit}</span>}
          </p>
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
    <span ref={ref} aria-label={`${prefix}${value}${suffix}`}>
      {prefix}0{suffix}
    </span>
  );
}

/** The five updates in a row; the one the caption names slides to the middle. */
function UpdatesShot({ box, active, reduced }: { box: Box; active: number; reduced: boolean }) {
  const phoneH = Math.min(box.h * 0.94, 560);
  const phoneW = (phoneH * 375) / 812;
  const wideW = Math.min(phoneW * 2.1, box.w * 0.86);
  const wideH = (wideW * 593) / 921;
  const gap = Math.max(14, phoneW * 0.12);
  const sizes = UPDATES.map((u) => (u.wide ? { w: wideW, h: wideH } : { w: phoneW, h: phoneH }));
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
        {UPDATES.map((u, i) => {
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
                className={cn(
                  "h-full w-full object-contain",
                  u.wide
                    ? "rounded-[10px] shadow-[0_24px_50px_-20px_rgb(0_0_0/0.8)]"
                    : "[filter:drop-shadow(0_0_1px_rgb(255_255_255/0.45))_drop-shadow(0_24px_30px_rgb(0_0_0/0.55))]",
                )}
              />
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

function ResolvedShot({ box, reduced }: { box: Box; reduced: boolean }) {
  const h = Math.min(box.h * 0.96, 600);
  const w = (h * 375) / 812;
  return (
    <div className="relative grid place-items-center" style={{ width: w, height: h }}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-25%] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(closest-side, rgb(76 217 100 / 0.35), transparent)" }}
      />
      <motion.div
        className="relative h-full w-full"
        initial={{ y: reduced ? 0 : 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: ease.out, delay: 0.1 }}
      >
        <Img
          src={resolved}
          alt="AtoZ request details for John’s intermittent leave request, closed, with all five stages complete"
          sizes={`${Math.ceil(w)}px`}
          className="h-full w-full object-contain [filter:drop-shadow(0_0_1px_rgb(255_255_255/0.45))_drop-shadow(0_24px_30px_rgb(0_0_0/0.55))]"
        />
      </motion.div>
    </div>
  );
}
