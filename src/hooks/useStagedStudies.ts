import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { sandbox } from "@/data/sandbox";
import { loadTypefaces } from "@/sandbox/load";

const files = sandbox.map((s) => s.file);

/** Set once every typeface is in, so coming back to the page needs no waiting. */
let settled = false;

/** How far down a reload is about to put the visitor: where <ScrollRestoration> keeps it (see Layout). */
function savedPosition(key: string): number {
  try {
    return JSON.parse(sessionStorage.getItem("react-router-scroll-positions") ?? "{}")[key] ?? 0;
  } catch {
    return 0;
  }
}

/** The study in the link. */
const linked = () => document.getElementById(window.location.hash.slice(1));

/**
 * Lets the Sandbox page open quickly although each study has typefaces of its own. The study seen first gets its files
 * straight away. The others wait for that, skipped while off screen (see [data-waiting] in sandbox/posters.css), then
 * get theirs and are put in place one per frame. On a reload halfway down nothing waits: any study may be the one seen
 * first, and the files are in the browser's cache.
 *
 * Studies change height a little on the way. Until all are in, the page holds on to where a link, a button or a reload
 * has put the visitor, unless they move.
 *
 * Returns whether a study is still waiting.
 */
export function useStagedStudies() {
  const { key } = useLocation();
  const [saved] = useState(() => savedPosition(key));
  const [first] = useState(() => Math.max(0, sandbox.findIndex((s) => window.location.hash === `#${s.slug}`)));
  const [placed, setPlaced] = useState(settled ? files.length : 0);
  const done = placed === files.length;
  const hold = useRef<HTMLElement | number | null>(null);

  useEffect(() => {
    if (settled) return;
    let alive = true;
    void (async () => {
      await loadTypefaces([files[first]]);
      await loadTypefaces(files);
      for (let n = saved ? files.length : 1; alive && n <= files.length; n++) {
        setPlaced(n);
        await new Promise((next) => requestAnimationFrame(next));
      }
      if (alive) settled = true;
    })();
    return () => {
      alive = false;
    };
  }, [first, saved]);

  useEffect(() => {
    if (done) return;
    hold.current = saved || linked();
    const listening = new AbortController();
    const { signal } = listening;
    window.addEventListener("hashchange", () => (hold.current = linked()), { signal });
    for (const event of ["wheel", "pointerdown", "keydown"])
      window.addEventListener(event, () => (hold.current = null), { signal, passive: true });
    return () => listening.abort();
  }, [done, saved]);

  useLayoutEffect(() => {
    if (!placed || hold.current === null) return;
    if (typeof hold.current !== "number") hold.current.scrollIntoView({ behavior: "instant" });
    else if (done) window.scrollTo({ top: hold.current, behavior: "instant" });
  }, [placed, done]);

  return (i: number) => !saved && i >= placed && i !== first;
}
