import gsap from "gsap";
import clayModel from "@/assets/hero-character-clay.webp";
import lineDrawing from "@/assets/hero-character-lines.webp";
import { INTRO_SESSION_KEY } from "@/lib/intro";

/** The page's size on the canvas while it is being designed. intro.css leaves the same margins. */
const ZOOM = 0.8;
/** Overall pace: 1 is as written below, more is faster. */
const PACE = 1.12;
/** How long to wait for the web font, in milliseconds, before measuring the headline without it. */
const FONT_WAIT = 700;
/** If most frames take longer than this, in milliseconds, go straight to the page. */
const SLOW_FRAME = 70;

interface Point {
  x: number;
  y: number;
}
interface Box extends Point {
  w: number;
  h: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const centre = ({ x, y, w, h }: Box): Point => ({ x: x + w / 2, y: y + h / 2 });

/** Left edge of the first character and right edge of each one, from the left of `title`. */
function characterEdges(title: HTMLElement) {
  const left = title.getBoundingClientRect().left;
  const range = document.createRange();
  const edges: number[] = [];
  const text = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  for (let node = text.nextNode(); node; node = text.nextNode()) {
    for (let i = 0; i < (node.nodeValue ?? "").length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      if (!edges.length) edges.push(rect.left - left);
      edges.push(rect.right - left);
    }
  }
  return edges;
}

/** A copy of the avatar in the same place, or another picture of him, which then has no shadow. */
function copyOf(figure: HTMLElement, src?: string) {
  const copy = document.createElement("div");
  copy.className = figure.className;
  const picture = figure.querySelector("img")!.cloneNode() as HTMLImageElement;
  if (src) {
    picture.src = src;
    picture.style.filter = "none";
  }
  copy.append(picture);
  return copy;
}

/** Thin lines that ride on the edge of each sweep, only where he is. */
function scanOf(figure: HTMLElement) {
  const scan = document.createElement("div");
  scan.className = `intro-scan ${figure.className}`;
  scan.style.maskImage = `url("${figure.querySelector("img")!.src}")`;
  return scan;
}

/**
 * Plays the intro on the real hero, inside `ui`, the canvas around it (Intro.tsx). Calls `onEnd`
 * when the page is the visitor's. Returns a cleanup that puts everything back the way it was.
 */
export function playIntro(ui: HTMLElement, onEnd: () => void) {
  const hero = document.querySelector<HTMLElement>('[data-intro="hero"]');
  if (!hero) return onEnd();

  const part = (name: string) => ui.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
  const piece = (name: string) => hero.querySelector<HTMLElement>(`[data-intro="${name}"]`)!;
  // The pieces of the page without a name of their own.
  const light = hero.querySelectorAll(".aurora, .aurora-fade");
  const logos = hero.querySelector(".logo-marquee");
  const nav = document.querySelector(".site-nav");
  const root = document.documentElement;
  const front = part("front");
  const cursor = part("cursor");
  const paper = part("paper");
  const outline = part("outline");
  const badge = part("badge");
  const { width: W, height: H } = front.getBoundingClientRect();

  /** Where the drawn cursor is. */
  const hand: Point = { x: W * 0.62, y: H + 60 };
  /** Where the visitor's own pointer is, once it has moved. */
  let pointer: Point | null = null;
  let timeline: gsap.core.Timeline | null = null;
  let skipped = false;
  let over = false;

  // The avatar, on screens wide enough for him. While he is drawn there is a line drawing and a clay
  // model of him too, and a copy underneath whose only visible part is his shadow.
  const figure = hero.querySelector<HTMLElement>('[data-intro="avatar"]');
  const extra = figure?.getClientRects().length
    ? {
        shadow: copyOf(figure),
        lines: copyOf(figure, lineDrawing),
        clay: copyOf(figure, clayModel),
        scan: scanOf(figure),
      }
    : null;
  if (figure && extra) {
    figure.before(extra.shadow, extra.lines, extra.clay);
    figure.after(extra.scan);
    figure.querySelector("img")!.style.filter = "none";
  }
  /** How far down each of the three has come, 0 to 1. */
  const sweep = { lines: 0, clay: 0, colour: 0 };
  const drawAvatar = () => {
    if (!figure || !extra) return;
    const { offsetWidth: w, offsetHeight: h } = figure;
    const { naturalWidth, naturalHeight } = figure.querySelector("img")!;
    // The picture sits at the bottom of its box; the sweeps run over the picture.
    const tall = Math.min(h, (w * naturalHeight) / (naturalWidth || Infinity)) || h;
    const [line, model, colour] = [sweep.lines, sweep.clay, sweep.colour].map((p) => h - tall + tall * p);
    extra.lines.style.clipPath = `inset(${model}px 0 ${h - line}px 0)`;
    extra.clay.style.clipPath = `inset(${colour}px 0 ${h - model}px 0)`;
    figure.style.clipPath = `inset(0 0 ${h - colour}px 0)`;
    extra.scan.style.backgroundPosition = [line, model, colour].map((y) => `0 ${y > h - tall ? y - 2 : -9}px`).join();
  };

  const ctx = gsap.context(() => {
    gsap.set(hero, { visibility: "hidden" });
    // Where scrollbars take up room, their empty track shows the root's background.
    gsap.set(root, { backgroundColor: "var(--intro-desk)" });
    gsap.set([paper, part("label")], { autoAlpha: 0 });
    gsap.from(part("dots"), { opacity: 0, duration: 0.5, ease: "power1.out" });
    gsap.from([part("toolbar"), part("skip")], { opacity: 0, y: 20, duration: 0.5, ease: "power3.out", delay: 0.1 });
    gsap.from(part("present"), { opacity: 0, y: -20, duration: 0.5, ease: "power3.out", delay: 0.1 });
  });

  const build = () => {
    const onCanvas = (r: DOMRect): Box => ({
      x: mix(W / 2, r.left, ZOOM),
      y: mix(H / 2, r.top, ZOOM),
      w: r.width * ZOOM,
      h: r.height * ZOOM,
    });

    // ── The pieces of the page, measured at full size ──
    const title = piece("title");
    const name = title.querySelector<HTMLElement>("span")!;
    const lines = [...piece("lead").children] as HTMLElement[];
    const [work, touch] = [...piece("buttons").children] as HTMLElement[];
    const glass = hero.querySelector<HTMLElement>('[data-intro="glass"]');
    const glassFull = glass && extra ? onCanvas(glass.getBoundingClientRect()) : null;
    gsap.set([work, touch], { transition: "none" });

    const board: Box = { x: (W * (1 - ZOOM)) / 2, y: (H * (1 - ZOOM)) / 2, w: W * ZOOM, h: H * ZOOM };
    const titleRect = title.getBoundingClientRect();
    const titleBox = onCanvas(titleRect);
    const edges = characterEdges(title);
    const nameBox = onCanvas(name.getBoundingClientRect());
    const workRect = work.getBoundingClientRect();
    const touchRect = touch.getBoundingClientRect();
    const workBox = onCanvas(workRect);
    const touchBox = onCanvas(touchRect);
    const inks = [work, touch].map((button) => getComputedStyle(button).color);
    const present = part("present").getBoundingClientRect();

    // Placeholder bars, one for each line of the text under the headline.
    const range = document.createRange();
    const bars = lines.flatMap((line) => {
      range.selectNodeContents(line);
      return [...range.getClientRects()].map((rect) => {
        const { x, y, w, h } = onCanvas(rect);
        const bar = document.createElement("i");
        bar.className = "intro-bar";
        Object.assign(bar.style, { left: `${x}px`, top: `${y + h * 0.3}px`, width: `${w}px`, height: `${h * 0.4}px` });
        return bar;
      });
    });
    part("bars").replaceChildren(...bars);

    // ── An empty artboard ──
    const below = hero.offsetHeight - H;
    gsap.set(hero, {
      visibility: "visible",
      zIndex: 1,
      scale: ZOOM,
      transformOrigin: `50% ${H / 2}px`,
      clipPath: below > 1 ? `inset(0 0 ${below}px 0)` : "none",
    });
    gsap.set(paper, { scale: ZOOM });
    gsap.set(title, { clipPath: "inset(-20% 100% -20% 0)" });
    gsap.set(name, { "--painted": -4 });
    gsap.set([lines, light, logos, piece("cue")], { opacity: 0 });
    gsap.set([work, touch], { visibility: "hidden", color: "transparent" });
    gsap.set(work, { borderRadius: 4 });
    part("size").textContent = `${Math.round(W)} × ${Math.round(H)}`;
    if (extra) {
      gsap.set(glass, { visibility: "hidden" });
      gsap.set(extra.shadow, { opacity: 0 });
      drawAvatar();
    }

    // ── Things the cursor can do ──
    const tl = gsap.timeline();
    timeline = tl;
    const follow = () => gsap.set(cursor, { x: hand.x, y: hand.y });
    const select = ({ x, y, w, h }: Box, size = "") => {
      Object.assign(outline.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
      badge.textContent = size;
    };
    const sizeOf = (w: number, h: number) => `${Math.round(w / ZOOM)} × ${Math.round(h / ZOOM)}`;
    const show = (names: string[], at: number) => tl.set(names.map(part), { autoAlpha: 1 }, at);
    const hide = (names: string[], at: number) => tl.set(names.map(part), { autoAlpha: 0 }, at);
    const tool = (tool: string, at: number) => tl.call(() => void (part("toolbar").dataset.tool = tool), undefined, at);
    const press = (at: number, until: number) =>
      tl
        .to(part("arrow"), { scale: 0.86, transformOrigin: "12% 8%", duration: 0.07 }, at)
        .to(part("arrow"), { scale: 1, duration: 0.14 }, until);
    /** Moves in a soft arc, because one direction settles before the other. */
    const go = (to: Point, at: number, duration: number) =>
      tl
        .to(hand, { x: to.x, duration, ease: "power2.inOut" }, at)
        .to(hand, { y: to.y, duration, ease: "power3.inOut", onUpdate: follow }, at);
    /** Drags out a box from its top left corner. `paint` hears how far it has come, 0 to 1 across and down. */
    const drag = (box: Box, at: number, duration: number, paint: (x: number, y: number) => void) => {
      press(at, at + duration);
      show(["outline"], at);
      tl.to(hand, { x: box.x + box.w, duration, ease: "power2.inOut" }, at).to(
        hand,
        {
          y: box.y + box.h,
          duration,
          ease: "sine.inOut",
          onUpdate: () => {
            const w = hand.x - box.x;
            const h = hand.y - box.y;
            follow();
            select({ ...box, w, h }, sizeOf(w, h));
            paint(w / box.w, h / box.h);
          },
        },
        at,
      );
    };
    const cut = (x: number, y: number) => `inset(0 ${(1 - x) * 100}% ${(1 - y) * 100}% 0)`;

    // ── The artboard, as big as the visitor's window ──
    show(["cursor"], 0);
    go(board, 0, 0.5);
    tool("frame", 0.3);
    tl.set(paper, { autoAlpha: 1, "--lift": 0 }, 0.52);
    drag(board, 0.52, 0.5, (x, y) => gsap.set(paper, { clipPath: cut(x, y) }));
    tl.set(paper, { clipPath: "none" }, 1.03)
      .to(paper, { "--lift": 1, duration: 0.4, ease: "power1.out" }, 1.03)
      .to(part("label"), { autoAlpha: 1, duration: 0.2 }, 0.96);
    hide(["outline"], 1.14);

    // ── The headline, typed ──
    const caret = part("caret");
    Object.assign(caret.style, { top: `${titleBox.y + titleBox.h * 0.06}px`, height: `${titleBox.h * 0.86}px` });
    const typed = { characters: 0 };
    const type = () => {
      const edge = edges[Math.round(typed.characters)];
      gsap.set(title, { clipPath: `inset(-20% ${titleRect.width - edge}px -20% -5%)` });
      caret.style.left = `${mix(W / 2, titleRect.left + edge, ZOOM) + 1}px`;
    };
    type();
    go({ x: titleBox.x + edges[0] * ZOOM + 2, y: titleBox.y + titleBox.h * 0.6 }, 1.06, 0.34);
    tool("text", 1.2);
    press(1.4, 1.46);
    show(["caret"], 1.42);
    tl.to(typed, { characters: edges.length - 1, duration: 0.46, ease: "none", onUpdate: type }, 1.5);

    // ── The brand gradient, dragged across the name ──
    const ramp = part("ramp");
    const rampY = nameBox.y + nameBox.h * 1.02;
    Object.assign(ramp.style, { left: `${nameBox.x}px`, top: `${rampY}px`, width: "0px" });
    // Drops below the words while they are typed, then over to the name.
    tl.to(hand, { y: rampY + nameBox.h * 0.42, duration: 0.24, ease: "power2.out", onUpdate: follow }, 1.48)
      .to(hand, { x: nameBox.x, duration: 0.42, ease: "power2.inOut", onUpdate: follow }, 1.6)
      .to(hand, { y: rampY, duration: 0.24, ease: "power2.inOut", onUpdate: follow }, 1.8);
    hide(["caret"], 2.02);
    tool("fill", 1.94);
    press(2.06, 2.46);
    tl.call(() => select(nameBox), undefined, 1.98);
    show(["outline"], 1.98);
    show(["ramp"], 2.06);
    tl.to(
      hand,
      {
        x: nameBox.x + nameBox.w,
        duration: 0.4,
        ease: "power1.inOut",
        onUpdate: () => {
          follow();
          ramp.style.width = `${hand.x - nameBox.x}px`;
          gsap.set(name, { "--painted": mix(-4, 100, (hand.x - nameBox.x) / nameBox.w) });
        },
      },
      2.06,
    );
    hide(["outline"], 2.54);
    tl.to(ramp, { autoAlpha: 0, duration: 0.16 }, 2.52);

    // ── The text below it: placeholders first, then the words ──
    tl.from(bars, { scaleX: 0, duration: 0.34, stagger: 0.07, ease: "power3.out" }, 2.44)
      .to(bars, { opacity: 0, duration: 0.24, stagger: 0.05 }, 2.92)
      .to(lines, { opacity: 1, duration: 0.3, stagger: 0.06 }, 2.92);

    // ── The avatar, in front of a sheet of glass ──
    let t = 2.5;
    if (extra && glassFull) {
      const glassBox: Box = { ...glassFull, h: board.y + board.h - glassFull.y }; // it runs on past the fold
      go(glassBox, t, 0.34);
      tool("shape", t + 0.18);
      tl.set(glass, { visibility: "visible" }, t + 0.36);
      drag(glassBox, t + 0.36, 0.34, (x, y) => gsap.set(glass, { clipPath: cut(x, (y * glassBox.h) / glassFull.h) }));
      tl.to(glass, { clipPath: "inset(-12% -12% -12% -12%)", duration: 0.2 }, t + 0.71);
      hide(["outline"], t + 0.82);
      tl.to(sweep, { lines: 1, duration: 0.8, ease: "power1.inOut", onUpdate: drawAvatar }, t + 0.54)
        .to(sweep, { clay: 1, duration: 0.7, ease: "power1.inOut", onUpdate: drawAvatar }, t + 0.98)
        .to(sweep, { colour: 1, duration: 0.7, ease: "power1.inOut", onUpdate: drawAvatar }, t + 1.32)
        .to(extra.shadow, { opacity: 1, duration: 0.5, ease: "power1.inOut" }, t + 1.7);
      t += 0.74;
    }

    // ── A button, then a copy of it ──
    go(workBox, t, 0.36);
    tool("shape", t + 0.1);
    tl.set(work, { visibility: "visible" }, t + 0.38);
    drag(workBox, t + 0.38, 0.24, (x, y) => gsap.set(work, { clipPath: cut(x, y) }));
    tl.set(work, { clipPath: "none" }, t + 0.63);
    tl.to(work, { borderRadius: workRect.height / 2, color: inks[0], duration: 0.2, ease: "power2.out" }, t + 0.64);
    tool("move", t + 0.68);

    const grab: Point = { x: workBox.x + workBox.w * 0.72, y: workBox.y + workBox.h * 0.66 };
    const from: Point = { x: workRect.left - touchRect.left, y: workRect.top - touchRect.top };
    const copy = { moved: 0 };
    go(grab, t + 0.64, 0.18);
    press(t + 0.84, t + 1.2);
    tl.set(touch, { visibility: "visible", x: from.x, y: from.y }, t + 0.84);
    tl.to(
      copy,
      {
        moved: 1,
        duration: 0.36,
        ease: "power2.inOut",
        onUpdate: () => {
          const p = copy.moved;
          hand.x = grab.x - from.x * ZOOM * p;
          hand.y = grab.y - from.y * ZOOM * p;
          follow();
          gsap.set(touch, { x: from.x * (1 - p), y: from.y * (1 - p) });
          select({
            x: mix(workBox.x, touchBox.x, p),
            y: mix(workBox.y, touchBox.y, p),
            w: mix(workBox.w, touchBox.w, p),
            h: mix(workBox.h, touchBox.h, p),
          });
        },
      },
      t + 0.84,
    );
    tl.to(touch, { color: inks[1], duration: 0.2 }, t + 1.08);

    // Guides, once the copy lines up: along the edges in a row, through the middle in a stack.
    const inRow = Math.abs(from.y) < 1;
    const gap = Math.round(inRow ? touchRect.left - workRect.right : touchRect.top - workRect.bottom);
    const between = inRow
      ? { x: (workBox.x + workBox.w + touchBox.x) / 2, y: workBox.y + workBox.h + 16 }
      : { x: workBox.x + workBox.w + 22, y: (workBox.y + workBox.h + touchBox.y) / 2 };
    part("gap").textContent = `${gap}`;
    Object.assign(part("gap").style, { left: `${between.x}px`, top: `${between.y}px` });
    const guide = inRow
      ? { x: workBox.x - 28, y: workBox.y + workBox.h, w: touchBox.x + touchBox.w - workBox.x + 56, h: 1 }
      : { x: centre(workBox).x, y: workBox.y - 18, w: 1, h: touchBox.y + touchBox.h - workBox.y + 36 };
    Object.assign(part("guide").style, {
      left: `${guide.x}px`,
      top: `${guide.y}px`,
      width: `${guide.w}px`,
      height: `${guide.h}px`,
    });
    show(["guide", "gap"], t + 1.12);
    hide(["guide", "gap", "outline"], t + 1.42);

    // ── Present ──
    const button = { x: present.left + present.width * 0.62, y: present.top + present.height * 0.58 };
    go(button, t + 1.4, 0.5);
    press(t + 1.94, t + 2.04);
    tl.addLabel("present", t + 2)
      .fromTo(
        part("ring"),
        { scale: 0.2, opacity: 0.9 },
        { scale: 1.3, opacity: 0, duration: 0.5, ease: "power2.out" },
        "present",
      )
      .to(part("present"), { scale: 0.94, duration: 0.08, yoyo: true, repeat: 1 }, "present")
      .to([hero, paper], { scale: 1, duration: 0.9, ease: "power3.inOut" }, "present+=.08")
      .to(root, { backgroundColor: getComputedStyle(document.body).backgroundColor, duration: 0.4 }, "present+=.4")
      .to(part("dots"), { scale: 1 / ZOOM, duration: 0.9, ease: "power3.inOut" }, "present+=.08")
      .to([part("toolbar"), part("skip")], { opacity: 0, y: 30, duration: 0.3, ease: "power2.in" }, "present+=.05")
      .to([part("present"), part("label")], { opacity: 0, duration: 0.25 }, "present+=.2")
      .to(light, { opacity: 1, duration: 1, ease: "power1.inOut" }, "present+=.3")
      .fromTo(
        nav,
        { opacity: 0, y: -26 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
        "present+=.6",
      )
      .fromTo(logos, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "present+=.62")
      .to(piece("cue"), { opacity: 1, duration: 0.5 }, "present+=.8")
      .call(handOver, undefined, "present+=.34")
      .set(front, { pointerEvents: "none" }, "present+=.9")
      .call(end, undefined, "present+=1.45")
      .timeScale(PACE);

    /** The cursor becomes the visitor's: its label turns to "You" and it flies to their own pointer. */
    function handOver() {
      const start = { ...hand };
      const flight = { p: 0 };
      if (matchMedia("(hover: hover)").matches) cursor.dataset.who = "you";
      gsap.to(flight, {
        p: 1,
        duration: 0.62,
        delay: 0.12,
        ease: "power3.inOut",
        onUpdate: () => {
          const to = pointer ?? { x: start.x - W * 0.04, y: start.y + H * 0.08 };
          hand.x = mix(start.x, to.x, flight.p);
          hand.y = mix(start.y, to.y, flight.p);
          follow();
        },
      });
      gsap.to(cursor, { autoAlpha: 0, duration: 0.2, delay: 0.7 });
    }
  };

  const end = () => {
    if (over) return;
    over = true;
    cleanup();
    ui.hidden = true; // React removes it a moment later
    onEnd();
  };

  /** Runs through what is left to design in a moment, then presents it. */
  const skip = () => {
    if (skipped) return;
    skipped = true;
    hurry();
  };
  const hurry = () => {
    const tl = timeline;
    if (!tl || tl.time() >= tl.labels.present) return;
    const present = () => void tl.timeScale(PACE * 1.4).play();
    ctx.add(() => {
      tl.pause();
      gsap.to(tl, { time: tl.labels.present, duration: 0.3, ease: "power1.inOut", onComplete: present });
    });
  };

  /** On a computer that can't keep up, a slow-motion intro would only be in the way. */
  let last = performance.now();
  let frames = 0;
  let slow = 0;
  const watch = () => {
    const now = performance.now();
    if (now - last > SLOW_FRAME) slow++;
    last = now;
    if (++frames < 15) return;
    if (slow > frames / 2) return end(); // a single stall, or a visit to another tab, doesn't count
    frames = slow = 0;
  };
  gsap.ticker.add(watch);

  const listeners = new AbortController();
  const options = { signal: listeners.signal, passive: true };
  front.addEventListener("pointerdown", skip, options);
  window.addEventListener("keydown", skip, options);
  window.addEventListener("wheel", skip, options);
  window.addEventListener("resize", () => Math.abs(front.clientWidth - W) > 1 && end(), options);
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "mouse") pointer = { x: event.clientX, y: event.clientY };
    },
    options,
  );

  function cleanup() {
    gsap.ticker.remove(watch);
    listeners.abort();
    // Resetting a style must not set off the element's own transition: the button labels would blink.
    const still = [hero, nav].filter((el) => el !== null);
    still.forEach((el) => el.classList.add("intro-still"));
    ctx.revert();
    // Whatever the timeline changed along the way goes too, so the page keeps no trace of it.
    const touched = [hero, piece("title"), piece("title").children, piece("lead").children, piece("buttons").children];
    gsap.set([...touched, piece("cue"), light, logos, nav, root], { clearProps: "all" });
    if (figure && extra) {
      gsap.set(piece("glass"), { clearProps: "visibility,clipPath" }); // the rest belongs to HeroCharacter
      figure.style.clipPath = figure.querySelector("img")!.style.filter = "";
      Object.values(extra).forEach((copy) => copy.remove());
    }
    void root.offsetWidth; // applies all of that before transitions are back on
    still.forEach((el) => el.classList.remove("intro-still"));
  }

  window.scrollTo(0, 0);
  try {
    sessionStorage.setItem(INTRO_SESSION_KEY, "1");
  } catch {
    // Storage is blocked (some embeds): it plays again next time.
  }
  const wait = new Promise((resolve) => setTimeout(resolve, FONT_WAIT));
  void Promise.race([document.fonts.ready, wait]).then(() => {
    if (listeners.signal.aborted) return;
    ctx.add(build);
    if (skipped) hurry();
  });
  return cleanup;
}
