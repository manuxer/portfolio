import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { spring } from "@/lib/motion";

export interface DockItem {
  id: string;
  label: string;
}

/**
 * Floating glass table of contents for long case studies. It rises in once
 * the reader is past the header, tracks the section in view with a sliding
 * lens, and shows reading progress along its lower edge.
 */
export function SectionDock({ items }: { items: DockItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const [visible, setVisible] = useState(false);
  /** Whether chips are scrolled out of sight on either side; those edges fade instead of cutting a word. */
  const [more, setMore] = useState({ left: false, right: false });
  const listRef = useRef<HTMLDivElement>(null);

  // Follow the scroll position. The active section is the last one to have passed the middle of the
  // screen, so it stays right in parts of the page the dock doesn't list, and wherever the reader
  // lands. The dock shows from the first section until the next-project card (or the footer).
  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    const end = document.querySelector("[data-dock-end]") ?? document.querySelector("footer");
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const height = window.innerHeight;
        const startY = sections[0]?.getBoundingClientRect().top ?? 0;
        const endY = end ? end.getBoundingClientRect().top : Infinity;
        setVisible(startY < height * 0.6 && endY > height - 40);
        const passed = sections.filter((el) => el.getBoundingClientRect().top <= height * 0.5);
        setActive((passed.at(-1) ?? sections[0])?.id);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  // Keep the active chip centred when the dock scrolls horizontally (mobile).
  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!list || !chip) return;
    list.scrollTo({ left: chip.offsetLeft - list.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active, visible]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => {
      const left = list.scrollLeft > 4;
      const right = list.scrollLeft < list.scrollWidth - list.clientWidth - 4;
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
    };
    update();
    list.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      list.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [visible, items]);
  const edges = `linear-gradient(90deg, ${more.left ? "transparent" : "#000"}, #000 28px, #000 calc(100% - 28px), ${more.right ? "transparent" : "#000"})`;

  const jump = (id: string) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Sections"
          className="fixed inset-x-0 bottom-[max(16px,env(safe-area-inset-bottom))] z-40 flex justify-center px-[max(12px,env(safe-area-inset-left),env(safe-area-inset-right))]"
          initial={{ opacity: 0, y: 28, scale: 0.94, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
          exit={{ opacity: 0, y: 20, scale: 0.96, filter: "blur(6px)" }}
          transition={spring.smooth}
        >
          <div className="glass glass-strong glass-rim relative max-w-full overflow-hidden rounded-full p-1.5">
            <div
              ref={listRef}
              className="no-scrollbar relative flex overflow-x-auto"
              style={more.left || more.right ? { maskImage: edges, WebkitMaskImage: edges } : undefined}
            >
              {items.map((item) => (
                <button
                  key={item.id}
                  data-id={item.id}
                  type="button"
                  onClick={() => jump(item.id)}
                  aria-current={active === item.id ? "true" : undefined}
                  className="relative h-9 shrink-0 rounded-full px-4 text-[0.875rem] font-medium text-fg-2 transition-colors hover:text-fg aria-[current=true]:text-fg"
                >
                  {active === item.id && (
                    <motion.span layoutId="dock-active" className="nav-indicator nav-indicator-active" transition={spring.snappy} />
                  )}
                  <span className="relative whitespace-nowrap">{item.label}</span>
                </button>
              ))}
            </div>
            <ReadingLine />
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

/**
 * Reading progress along the dock's lower edge. It mounts together with the dock: a spring started
 * while the dock is still hidden stays at zero after a reload or Back, until the next scroll.
 */
function ReadingLine() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return (
    <motion.span
      aria-hidden="true"
      className="absolute inset-x-5 bottom-[3px] h-[2px] origin-left rounded-full"
      style={{
        scaleX: progress,
        background: "linear-gradient(90deg, var(--brand-yellow), var(--brand-red), var(--brand-green), var(--brand-blue))",
      }}
    />
  );
}
