import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring, type MotionValue } from "motion/react";
import rest from "@/assets/hero/avatar-rest.webp?w=1225&format=webp&quality=86&imagetools";
import shadow from "@/assets/hero/avatar-shadow.webp";
import { setAvatar } from "@/components/avatar/stage";
import { cn } from "@/lib/cn";
import { introIsOn } from "@/lib/intro";

const drift = { stiffness: 60, damping: 20 };

/**
 * The avatar beside the hero text, in front of a frosted-glass slab. He looks at the pointer
 * wherever it goes, waves when the page loads, then rests with his hands down (see
 * components/avatar). A still of the resting pose shows until he is ready, and stays for
 * visitors who prefer reduced motion or have no WebGL.
 */
export function HeroCharacter({ opacity, staged }: { opacity: MotionValue<number>; staged: boolean }) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const x = useSpring(0, drift);
  const y = useSpring(0, drift);

  useEffect(() => {
    if (reduced) return;
    // Only drawn beside the text on wide screens, so only loaded there.
    const wide = matchMedia("(min-width: 1024px)");
    const stop = new AbortController();
    let dispose = () => {};
    let started = false;
    const begin = async () => {
      if (started || !wide.matches || !canvas.current) return;
      started = true;
      try {
        const { startAvatar } = await import("@/components/avatar/start");
        const avatar = await startAvatar(canvas.current, stop.signal, () => {
          setAvatar(null);
          setLive(false);
        });
        if (!avatar) return;
        dispose = avatar.dispose;
        if (stop.signal.aborted) return dispose();
        setAvatar(avatar);
        setLive(true);
        // The first-load intro decides when he waves; without it, he does once he has risen into place.
        if (!introIsOn()) avatar.behaviour.hello(performance.now() + 500);
      } catch {
        // The still image stays.
      }
    };
    void begin();
    wide.addEventListener("change", begin, { signal: stop.signal });
    return () => {
      stop.abort();
      dispose();
      setAvatar(null);
      setLive(false);
    };
  }, [reduced]);

  // The glass behind him leans away from the pointer a little, for depth.
  useEffect(() => {
    if (reduced) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set((event.clientX / innerWidth - 0.5) * -18);
      y.set((event.clientY / innerHeight - 0.5) * -10);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, x, y]);

  return (
    // Fills the hero from below the nav down to the fold, on the right of the text.
    <motion.div aria-hidden="true" style={{ opacity }} className="pointer-events-none absolute inset-0 hidden lg:block">
      <div className="container-x relative h-full">
        <motion.div
          className="absolute bottom-0 right-0 top-[88px] w-[50%]"
          data-intro="avatar"
          initial={staged ? false : { opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 90, damping: 20, delay: 0.35 }}
        >
          {/* Frosted-glass slab behind him; its base runs past the fold. */}
          <motion.div
            className="glass glass-rim absolute -bottom-12 left-[10%] right-0 top-[30%] rounded-[44px]"
            data-intro="glass"
            style={{ x, y, ["--glass-blur" as string]: "28px" }}
          />
          <div className="hero-avatar">
            <div className="hero-avatar-frame">
              <img src={shadow} alt="" data-intro="shadow" className="hero-avatar-shadow" draggable={false} />
              <img
                src={rest}
                alt=""
                draggable={false}
                decoding="async"
                fetchPriority="high"
                data-intro="still"
                className={cn("hero-avatar-still", live && "invisible")}
              />
              <canvas ref={canvas} className={cn("hero-avatar-live", !live && "invisible")} />
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
