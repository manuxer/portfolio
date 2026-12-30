import { useEffect, useState, type RefObject } from "react";

/** True from the first time the element comes within `margin` of the viewport. */
export function useNear(ref: RefObject<Element | null>, margin = "1200px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, near, margin]);
  return near;
}
