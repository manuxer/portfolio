import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

/**
 * A muted, looping video that plays only while it's on screen. With reduced motion it waits for
 * the viewer; the button under it pauses or plays it.
 */
export function LoopVideo({
  src,
  poster,
  width,
  height,
  label,
  name = "the prototype video",
  className,
  frameClassName,
  videoClassName,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  /** What the video shows, for screen readers. */
  label: string;
  /** Names the video in the button's label, as in "Pause the prototype video". */
  name?: string;
  className?: string;
  /** Wraps the video in a panel with these classes. */
  frameClassName?: string;
  videoClassName?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<"auto" | "play" | "pause">("auto");
  const [visible, setVisible] = useState(false);
  const wantsPlay = choice === "play" || (choice === "auto" && !reduced);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (wantsPlay && visible) el.play().catch(() => {});
    else el.pause();
  }, [wantsPlay, visible]);

  const video = (
    <video
      ref={ref}
      src={src}
      poster={poster}
      width={width}
      height={height}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
      className={cn("block h-auto w-full", videoClassName)}
    />
  );

  return (
    <figure className={className}>
      {frameClassName ? <div className={frameClassName}>{video}</div> : video}
      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={() => setChoice(wantsPlay ? "pause" : "play")}
          className="btn btn-sm btn-glass glass glass-soft"
          aria-label={wantsPlay ? `Pause ${name}` : `Play ${name}`}
        >
          {wantsPlay ? "Pause" : "Play"}
        </button>
      </div>
    </figure>
  );
}
