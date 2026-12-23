import parts from "@/assets/hero/avatar-parts.webp";
import { AvatarBehaviour } from "./behaviour";
import { createAvatarRenderer, VIEW } from "./renderer";

export interface AvatarHandle {
  behaviour: AvatarBehaviour;
  /** Draw now instead of with the next frame. */
  draw(): void;
  dispose(): void;
}

/** Never draw more pixels than the render has to give. */
const MAX_WIDTH = 1600;
/** A frame that takes longer than this, in milliseconds, counts as slow. */
const SLOW_FRAME = 42;
/** Slow frames in a row before something has to change; very slow ones count for more. */
const SLOW_RUN = 12;
/** Pixels drawn per CSS pixel, at most and at least. */
const SHARPEST = 2;
const SOFTEST = 0.6;

/**
 * Brings the avatar to life on `canvas`, which the page lays out to show VIEW. Resolves with null when
 * WebGL isn't available, so the still image stays; `onLost` says to go back to it later on.
 */
export async function startAvatar(canvas: HTMLCanvasElement, signal: AbortSignal, onLost: () => void): Promise<AvatarHandle | null> {
  const picture = new Image();
  picture.decoding = "async";
  picture.src = parts;
  await picture.decode();
  if (signal.aborted) return null;
  const renderer = await createAvatarRenderer(canvas, picture, signal);
  if (!renderer) return null;

  const behaviour = new AvatarBehaviour();
  let frame = 0;
  let visible = false;
  let drawn = 0;
  let sharpness = SHARPEST;
  let slow = 0;

  const place = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width) behaviour.placement = { left: rect.left, top: rect.top, scale: rect.width / VIEW.width };
  };
  const draw = () => {
    place();
    renderer.draw(behaviour.update(performance.now()));
  };
  const fit = () => {
    const width = canvas.clientWidth;
    if (!width) return;
    const density = Math.min(devicePixelRatio || 1, sharpness, MAX_WIDTH / width);
    renderer.resize(Math.round(width * density), Math.round(canvas.clientHeight * density));
    draw();
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    // Breathing and blinking don't need every frame of a fast display.
    if (behaviour.calm && now - drawn < 30) return;
    // On slow graphics, draw fewer pixels. If he still can't move smoothly, leave it to the still image.
    const gap = now - drawn;
    slow = gap > SLOW_FRAME && gap < 2000 ? slow + (gap > SLOW_FRAME * 3 ? 4 : 1) : 0;
    drawn = now;
    if (slow < SLOW_RUN) return draw();
    slow = 0;
    if (sharpness <= SOFTEST) return giveUp();
    sharpness = Math.max(Math.min(sharpness, devicePixelRatio || 1) * 0.7, SOFTEST);
    fit();
  };
  const giveUp = () => {
    dispose();
    onLost();
  };
  const run = () => {
    const should = visible && !document.hidden;
    if (should && !frame) frame = requestAnimationFrame(tick);
    if (!should && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const onPointer = (event: PointerEvent) => {
    if (behaviour.led) return;
    const now = performance.now();
    behaviour.look(event.clientX, event.clientY, now);
    // Click him and he waves again.
    const onControl = (event.target as Element).closest?.("a, button");
    if (event.type === "pointerdown" && !onControl && behaviour.touches(event.clientX, event.clientY)) behaviour.hello(now);
  };
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  const sized = new ResizeObserver(fit);
  fit();
  seen.observe(canvas);
  sized.observe(canvas);
  const listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  window.addEventListener("pointermove", onPointer, options);
  window.addEventListener("pointerdown", onPointer, options);
  document.addEventListener("visibilitychange", run, options);
  canvas.addEventListener("webglcontextlost", giveUp, { signal: listeners.signal });

  function dispose() {
    cancelAnimationFrame(frame);
    seen.disconnect();
    sized.disconnect();
    listeners.abort();
    renderer?.dispose();
  }
  return { behaviour, draw, dispose };
}
