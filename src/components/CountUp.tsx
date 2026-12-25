import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { ease } from "@/lib/motion";

/** A number that counts up from zero the first time it is seen, with optional text before and after it. */
export function CountUp({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  /** Digits after the decimal point, for averages such as 5.54. */
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduced = useReducedMotion();
  const final = `${prefix}${value.toFixed(decimals)}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reduced) {
      el.textContent = final;
      return;
    }
    const controls = animate(0, value, {
      duration: 1.6,
      ease: ease.out,
      onUpdate: (v) => {
        el.textContent = `${prefix}${v.toFixed(decimals)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, value, prefix, suffix, decimals, reduced, final]);

  return (
    <span className={className}>
      {/* The counting is for the eye; screen readers get the number itself. */}
      <span className="sr-only">{final}</span>
      <span ref={ref} aria-hidden="true">
        {prefix}
        {(0).toFixed(decimals)}
        {suffix}
      </span>
    </span>
  );
}
