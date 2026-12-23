/**
 * First-load intro: the home page is designed in front of the visitor (about 6 s).
 *
 * On a blank canvas, a cursor called Manu draws an artboard the size of the visitor's window, types
 * the headline, drags the brand gradient across the name, draws a button and duplicates it, and
 * sketches the avatar, who goes from line drawing to clay to full colour and starts watching the
 * cursor. A click on Present zooms the artboard up until it is the page. The cursor's label turns
 * into "You", it flies to the visitor's own pointer, and the avatar follows it there and waves.
 *
 * The artboard is the real hero, scaled down, so there is nothing to swap at the end. This file is
 * the canvas around it; timeline.ts moves everything. See README.md.
 */
import { useLayoutEffect, useRef, useState } from "react";
import { Frame, MousePointer2, PaintBucket, Play, Square, Type } from "lucide-react";
import { claimIntro, endIntro } from "@/lib/intro";
import { playIntro } from "./timeline";
import "./intro.css";

const TOOLS = { move: MousePointer2, frame: Frame, text: Type, fill: PaintBucket, shape: Square };

export default function Intro() {
  const ui = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);

  useLayoutEffect(() => {
    const end = () => {
      endIntro();
      setOver(true);
    };
    if (!ui.current || !claimIntro()) return end();
    return playIntro(ui.current, end);
  }, []);

  if (over) return null;
  return (
    <div ref={ui}>
      {/* Behind the hero: the canvas and the artboard's paper. */}
      <div className="intro-desk" aria-hidden="true">
        <div className="intro-dots" data-part="dots" />
        <div className="intro-paper" data-part="paper" />
      </div>

      {/* In front of it: the tools. A click anywhere skips ahead. */}
      <div className="intro-front" data-part="front">
        <div aria-hidden="true">
          <p className="intro-label" data-part="label">
            Home <span data-part="size" />
          </p>
          <div data-part="bars" />
          <div className="intro-guide" data-part="guide" />
          <span className="intro-gap" data-part="gap" />
          <div className="intro-outline" data-part="outline">
            <i />
            <i />
            <i />
            <i />
            <span data-part="badge" />
          </div>
          <div className="intro-ramp" data-part="ramp">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="intro-caret" data-part="caret" />
          <div className="intro-toolbar" data-part="toolbar" data-tool="move">
            {Object.entries(TOOLS).map(([name, Icon]) => (
              <span key={name} data-name={name}>
                <Icon size={17} strokeWidth={2} />
              </span>
            ))}
          </div>
          <span className="intro-present" data-part="present">
            <Play size={13} fill="currentColor" strokeWidth={0} /> Present
          </span>
        </div>
        <button type="button" className="intro-skip" data-part="skip">
          Skip intro
        </button>
        <div className="intro-cursor" data-part="cursor" aria-hidden="true">
          <span className="intro-ring" data-part="ring" />
          <svg width="26" height="28" viewBox="0 0 26 28" data-part="arrow">
            <path d="M3.1 3.9 9.4 23a1.3 1.3 0 0 0 2.4.1l3.3-7.2a1.6 1.6 0 0 1 .8-.8l7.2-3.2a1.3 1.3 0 0 0-.1-2.4L4.7 2.3a1.3 1.3 0 0 0-1.6 1.6Z" />
          </svg>
          <span className="intro-tag" data-part="tag">
            <span>Manu</span>
            <span>You</span>
          </span>
        </div>
      </div>
    </div>
  );
}
