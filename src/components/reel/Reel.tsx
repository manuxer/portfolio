/**
 * The player behind each project reel: a short walk through a case study, scene by scene, with
 * captions that can follow a video. It plays on its own while it's on screen (unless reduced motion
 * is requested), and it can be paused, stepped through or jumped by chapter.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { Img } from "@/components/Img";
import { Heading } from "@/components/StoryParts";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";
import { beatAt, clock, fit, plan, rateOf, realLength, useBox, type Beat, type Box, type ReelVideo, type Scene } from "./reel";
import { TitleBar } from "./shots";

const STAGE_BG =
  "radial-gradient(60% 55% at 88% 8%, rgb(91 129 193 / 0.3), transparent 70%), radial-gradient(55% 50% at 6% 100%, rgb(110 72 230 / 0.2), transparent 70%), #0b0b0d";

const control =
  "grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-[background-color,opacity,transform] duration-200 hover:bg-white/20 active:scale-95 aria-disabled:pointer-events-none aria-disabled:opacity-40";

export function Reel({ scenes }: { scenes: Scene[] }) {
  const { starts, total, chapters } = useMemo(() => plan(scenes), [scenes]);
  const END = scenes.length;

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
  const scene = ended ? undefined : scenes[index];
  const running = playing && inView && pageVisible && !ended;
  const runningRef = useRef(running);
  runningRef.current = running;

  /** Moves the progress bars, the clock and the current beat to the current time. Reads refs only. */
  const paint = useCallback(() => {
    const i = indexRef.current;
    const s = scenes[i];
    const t = s ? Math.min(elapsed.current, s.length) : 0;
    fillRefs.current.forEach((el, j) => {
      if (!el) return;
      const p = j < i ? 1 : j > i ? 0 : s ? t / s.length : 1;
      el.style.transform = `scaleX(${p})`;
    });
    if (timeRef.current) {
      const now = s ? starts[i] + t / rateOf(s) : total;
      timeRef.current.textContent = `${clock(now)} / ${clock(total)}`;
    }
    const b = beatAt(s?.beats, t);
    if (b !== beatRef.current) {
      beatRef.current = b;
      setBeat(b);
    }
  }, [scenes, starts, total]);

  const goTo = useCallback(
    (i: number) => {
      elapsed.current = 0;
      beatRef.current = 0;
      setBeat(0);
      setTake((n) => n + 1);
      setIndex(Math.max(0, Math.min(END, i)));
    },
    [END],
  );

  const next = useCallback(() => {
    if (indexRef.current < END) goTo(indexRef.current + 1);
  }, [goTo, END]);

  /** Early in a scene, go back one; later, start the scene again. */
  const prev = useCallback(() => {
    const i = indexRef.current;
    if (i === END) goTo(END - 1);
    else goTo(elapsed.current / rateOf(scenes[i]) > 2.5 ? i : i - 1);
  }, [goTo, END, scenes]);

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
      const s = scenes[indexRef.current];
      if (s.video) {
        const v = videoRef.current;
        if (v) elapsed.current = v.currentTime;
      } else {
        elapsed.current += dt * rateOf(s);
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
  }, [running, index, take, next, paint, scenes]);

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
  const attachVideo = useCallback(
    (el: HTMLVideoElement | null) => {
      if (!el) return;
      const s = scenes[indexRef.current];
      if (s?.video && el.dataset.scene === s.id) {
        videoRef.current = el;
        el.playbackRate = rateOf(s);
        if (runningRef.current) el.play().catch(onPlayError);
      }
      return () => {
        if (videoRef.current === el) videoRef.current = null;
      };
    },
    [onPlayError, scenes],
  );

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

  const nextVideo = scenes[index + 1]?.video;
  const fade = reduced ? { duration: 0.2 } : { duration: 0.55, ease: ease.out };

  return (
    <div>
      <Heading eyebrow="Reel" title={`The project in ${Math.round(total / 10) * 10} seconds`} />

      <div
        ref={stageRef}
        role="region"
        aria-roledescription="reel"
        aria-label="Project reel. Use the left and right arrow keys to move between parts."
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="relative mt-10 h-[clamp(600px,calc(100svh_-_72px),780px)] overflow-hidden rounded-[28px] text-white [--focus:#2997ff] shadow-[0_30px_80px_-40px_rgb(0_0_0/0.55)] ring-1 ring-black/5 md:mt-14 md:h-[clamp(620px,calc(100svh_-_96px),820px)] lg:h-[clamp(560px,calc(100svh_-_120px),680px)] lg:rounded-[36px] dark:ring-white/12"
        style={{ background: STAGE_BG }}
      >
        <div className="absolute inset-0 flex flex-col p-4 sm:p-6 lg:p-8">
          {/* Progress: one bar per scene, grouped and named by chapter. */}
          <div className="flex gap-1.5 sm:gap-2 lg:gap-3">
            {chapters.map((ch) => {
              const current = !ended && ch.scenes.includes(index);
              return (
                <div
                  key={`${ch.name}-${ch.scenes[0]}`}
                  className="lg:min-w-0"
                  style={{ flexGrow: ch.scenes.reduce((sum, i) => sum + realLength(scenes[i]), 0), flexBasis: 0 }}
                >
                  <button
                    type="button"
                    onClick={() => goTo(ch.scenes[0])}
                    className={cn(
                      "hidden w-full truncate text-left text-[0.8rem] font-medium tracking-[-0.01em] transition-colors duration-300 lg:-my-1 lg:block lg:py-1",
                      current ? "text-white" : "text-white/60 hover:text-white/80",
                    )}
                  >
                    {ch.name}
                  </button>
                  <div className="flex gap-0.5 sm:gap-1 lg:mt-2.5">
                    {ch.scenes.map((i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => goTo(i)}
                        aria-label={`Go to part ${i + 1}: ${scenes[i].title}`}
                        aria-current={i === index ? "step" : undefined}
                        className="group -my-1 flex h-6 min-w-0 items-center min-[390px]:min-w-6"
                        style={{ flexGrow: realLength(scenes[i]), flexBasis: 0 }}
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
                  {scene ? <Caption scene={scene} beat={beat} /> : <EndCaption onRestart={restart} reduced={reduced} />}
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
                    {scene?.video ? (
                      <VideoShot
                        scene={scene}
                        video={scene.video}
                        zoom={reduced ? undefined : scene.beats?.[beat]?.zoom}
                        box={box}
                        attachVideo={attachVideo}
                        onEnded={(id) => {
                          if (scenes[indexRef.current]?.id === id) next();
                        }}
                      />
                    ) : scene ? (
                      scene.media?.({ box, beat, reduced })
                    ) : (
                      // The end card shows the opening picture again, still.
                      scenes[0].media?.({ box, beat: 0, reduced: true })
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </Media>

            {/* Controls */}
            <div className="flex items-center gap-2 lg:col-start-1 lg:row-start-2">
              <button
                type="button"
                onClick={() => (ended ? restart() : setPlaying((p) => !p))}
                className={control}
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
              {/* aria-disabled, so a keyboard user keeps their place when a button reaches its end. */}
              <button
                type="button"
                onClick={index === 0 ? undefined : prev}
                className={control}
                aria-label="Previous part"
                aria-disabled={index === 0}
              >
                <ChevronLeft size={19} strokeWidth={2.2} />
              </button>
              <button type="button" onClick={next} className={control} aria-label="Next part" aria-disabled={ended}>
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
          <Img src={scene.face} alt="" sizes="28px" className="h-full w-full object-cover object-[50%_30%]" />
        </span>
      )}
      {scene.kicker}
    </p>
  );
}

const titleClass =
  "mt-3 font-[family-name:var(--font-display)] text-[1.45rem] font-semibold leading-[1.12] tracking-[-0.03em] text-balance sm:text-[1.8rem] lg:mt-4 lg:text-[2.35rem] lg:leading-[1.08]";

const textClass =
  "mt-2 text-[0.98rem] leading-snug text-white/70 sm:text-[1.05rem] lg:mt-4 lg:text-[1.1rem] lg:leading-relaxed";

function Caption({ scene, beat }: { scene: Scene; beat: number }) {
  const beats = scene.beats;
  return (
    <div>
      <Kicker scene={scene} />
      <h3 className={titleClass}>{scene.title}</h3>
      {scene.text && <p className={textClass}>{scene.text}</p>}
      {/* The dots sit between facts. Where the line wraps, the one that would start it is clipped. */}
      {scene.facts && (
        <div className={cn(textClass, "overflow-hidden")}>
          <ul className="-ml-[1.1em] flex flex-wrap">
            {scene.facts.map((fact) => (
              <li key={fact} className="relative pl-[1.1em] before:absolute before:left-[0.42em] before:content-['·']">
                {fact}
              </li>
            ))}
          </ul>
        </div>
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
                  i === beat ? "text-white" : "text-white/55",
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
      <p className={textClass}>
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

function Media({ className, children }: { className?: string; children: (box: Box) => ReactNode }) {
  const [ref, box] = useBox<HTMLDivElement>();
  return (
    <div ref={ref} className={cn("relative min-h-0", className)}>
      {box.w > 0 && box.h > 0 && children(box)}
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
  onEnded: (id: string) => void;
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
        e.currentTarget.playbackRate = rateOf(scene);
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
      <div
        className="overflow-hidden rounded-[14px] bg-white shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/15"
        style={{ width: size.w, height: size.h }}
      >
        {element}
      </div>
    );
  }

  // A desktop window with a slim title bar, where the camera can move in.
  const bar = 22;
  const w = Math.floor(Math.min(box.w, (box.h - bar) * ratio));
  const h = Math.floor(w / ratio);
  return (
    <div
      className="overflow-hidden rounded-[12px] bg-[#232d37] shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/15"
      style={{ width: w, height: h + bar }}
    >
      <TitleBar height={bar} />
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
