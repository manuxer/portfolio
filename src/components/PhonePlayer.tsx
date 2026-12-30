import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { Pause, Play, RotateCcw } from "lucide-react";
import { buildPrototype, createControl, parsePrototype, setPaused, type ParsedPrototype } from "@/sandbox/runtime";
import "@/sandbox/fonts.css";

const SCREEN_W = 390;
const SCREEN_H = 844;

const loaders = import.meta.glob<string>("../sandbox/prototypes/*.dc.html", { query: "?raw", import: "default" });

const cache = new Map<string, Promise<ParsedPrototype>>();
function loadPrototype(file: string) {
  let pending = cache.get(file);
  if (!pending) {
    const load = loaders[`../sandbox/prototypes/${file}`];
    if (!load) throw new Error(`Unknown prototype: ${file}`);
    pending = load().then(parsePrototype);
    cache.set(file, pending);
  }
  return pending;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
 * The prototype renders in its own shadow root, so the site's styles can't reach in and its styles can't leak out.
 * With reduced motion every screen shows finished: entrances and moves jump to their end.
 */
const BASE_CSS = `
.dc-root{all:initial;display:block;position:relative;width:${SCREEN_W}px;height:${SCREEN_H}px;overflow:hidden}
.dc-root.is-paused *{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){
.dc-root *,.dc-root.is-paused *{animation-play-state:running!important;animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:1ms!important;transition-delay:0s!important}
}
`;

interface PhonePlayerProps {
  file: string;
  label: string;
  /** The prototype's own ground, shown until it has loaded. */
  screen: string;
  /** The flow it plays, in order. The step on screen is marked, and choosing one jumps to it. */
  steps: string[];
}

/**
 * A phone that plays one Sandbox prototype on a loop, and the controls for it.
 * It only runs while on screen (and starts from the beginning each time it comes
 * into view). With reduced motion requested it starts paused. The two parts are
 * laid out by the poster they sit in (see sandbox/posters.css).
 */
export function PhonePlayer({ file, label, screen, steps }: PhonePlayerProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [shadow, setShadow] = useState<ShadowRoot | null>(null);
  const [proto, setProto] = useState<ParsedPrototype | null>(null);
  const [scale, setScale] = useState(0.82);
  const [inView, setInView] = useState(false);
  const [paused, setPausedState] = useState(prefersReducedMotion);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let alive = true;
    loadPrototype(file).then((p) => alive && setProto(p));
    return () => {
      alive = false;
    };
  }, [file]);

  useEffect(() => {
    const host = hostRef.current;
    if (host) setShadow(host.shadowRoot ?? host.attachShadow({ mode: "open" }));
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / SCREEN_W));
    resize.observe(frame);
    const visible = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    visible.observe(frame);
    return () => {
      resize.disconnect();
      visible.disconnect();
    };
  }, []);

  // Fetch the prototype's typefaces ahead, so its first frame is already set in them.
  useEffect(() => {
    proto?.fonts.forEach(({ face, text }) => void document.fonts.load(face, text));
  }, [proto]);

  // A fresh control and component per run, so Replay (and scrolling back into view) starts over.
  const { control, Prototype } = useMemo(() => {
    if (!proto) return { control: null, Prototype: null as ComponentType | null };
    const ctl = createControl(paused, setStep);
    return { control: ctl, Prototype: buildPrototype(proto, ctl) };
    // `paused` only seeds a new run; toggling it is handled below without rebuilding.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proto, run, inView]);

  useEffect(() => {
    if (control) setPaused(control, paused);
  }, [control, paused]);

  function playFrom(i: number) {
    control?.goTo?.(i);
    // A paused screen would stop at the start of its entrance. With reduced motion there is none to wait for, so it can stay still.
    if (!prefersReducedMotion()) setPausedState(false);
  }

  return (
    <figure className="contents">
      <div className="phone rounded-[52px] bg-[#0c0c0d] p-2">
        <div
          ref={frameRef}
          className="relative overflow-hidden rounded-[44px]"
          style={{ aspectRatio: `${SCREEN_W} / ${SCREEN_H}`, background: screen }}
          role="img"
          aria-label={`Animated prototype: ${label}`}
        >
          {/* A recording, in effect: its drawn buttons take no clicks or focus. */}
          <div
            ref={hostRef}
            aria-hidden="true"
            inert
            className="absolute left-0 top-0 origin-top-left"
            style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})` }}
          />
          {shadow &&
            createPortal(
              <div className={paused ? "dc-root is-paused" : "dc-root"}>
                <style>{BASE_CSS + (proto?.css ?? "")}</style>
                {inView && Prototype && <Prototype key={run} />}
              </div>,
              shadow,
            )}
        </div>
      </div>
      <figcaption className="player">
        <ol className="steps" aria-label={`Steps of the ${label} prototype`}>
          {steps.map((name, i) => (
            <li key={name}>
              <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => playFrom(i)}>
                {name}
              </button>
            </li>
          ))}
        </ol>
        <div className="player-buttons">
          <button
            type="button"
            onClick={() => setPausedState((p) => !p)}
            aria-label={paused ? `Play the ${label} prototype` : `Pause the ${label} prototype`}
            title={paused ? "Play" : "Pause"}
          >
            {paused ? <Play size={20} strokeWidth={2.2} /> : <Pause size={20} strokeWidth={2.2} />}
          </button>
          <button
            type="button"
            onClick={() => {
              setRun((r) => r + 1);
              setPausedState(false);
            }}
            aria-label={`Replay the ${label} prototype from the start`}
            title="Replay"
          >
            <RotateCcw size={20} strokeWidth={2.2} />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
