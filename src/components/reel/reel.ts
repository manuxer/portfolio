/**
 * What a project reel is made of, and the small helpers its player and shots share. A reel is a
 * list of scenes; each has a caption and a picture, which is a video or a still shot that moves.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { isPicture, type ImageSource } from "@/lib/image";

/** A caption line that takes over at `at` seconds, in the scene's own time (video time for videos). */
export interface Beat {
  at: number;
  text: string;
  /** Zoom on the video from this beat on: scale, around a point given in percent. */
  zoom?: { scale: number; x: number; y: number };
}

export interface ReelVideo {
  src: string;
  poster: string;
  width: number;
  height: number;
  /** How it's framed: a phone, a panel, or a desktop window. */
  frame: "phone" | "panel" | "desk";
  label: string;
}

export interface Box {
  w: number;
  h: number;
}

/** What a still scene's picture is drawn with. */
export interface Shot {
  box: Box;
  /** The caption line that's showing. */
  beat: number;
  reduced: boolean;
}

export interface Scene {
  id: string;
  chapter: string;
  face?: ImageSource;
  kicker: string;
  title: string;
  text?: string;
  /** Short facts on one line, such as the role and the dates. */
  facts?: string[];
  beats?: Beat[];
  /** Seconds in the scene's own time: the video's length, or how long a still scene stays. */
  length: number;
  /** Playback speed, 1 if not given. */
  rate?: number;
  video?: ReelVideo;
  /** The picture of a still scene. */
  media?: (shot: Shot) => ReactNode;
}

/** A big number, or a short text such as a range, with what it counts. */
export interface Figure {
  value?: number;
  prefix?: string;
  suffix?: string;
  /** Shown as written, for ranges. */
  text?: string;
  unit?: string;
  label: string;
}

export const rateOf = (s: Scene) => s.rate ?? 1;

/** Seconds a scene takes to watch. */
export const realLength = (s: Scene) => s.length / rateOf(s);

/** When each scene starts, the reel's length, and its chapters (runs of scenes with the same chapter). */
export function plan(scenes: Scene[]) {
  const starts = scenes.map((_, i) => scenes.slice(0, i).reduce((sum, s) => sum + realLength(s), 0));
  const total = starts[starts.length - 1] + realLength(scenes[scenes.length - 1]);
  const chapters = scenes.reduce<Array<{ name: string; scenes: number[] }>>((acc, s, i) => {
    const last = acc[acc.length - 1];
    if (last?.name === s.chapter) last.scenes.push(i);
    else acc.push({ name: s.chapter, scenes: [i] });
    return acc;
  }, []);
  return { starts, total, chapters };
}

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** The last beat that has started by `t`. */
export const beatAt = (beats: Beat[] | undefined, t: number) => {
  if (!beats) return 0;
  let i = 0;
  beats.forEach((b, j) => {
    if (b.at <= t) i = j;
  });
  return i;
};

/** Width over height of an imported picture. */
export const ratioOf = (src: ImageSource, fallback = 1) => (isPicture(src) ? src.img.w / src.img.h : fallback);

/** The content size of an element, kept up to date. */
export function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState<Box>({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, box] as const;
}

/** The largest w×h with this aspect ratio that fits in the box. */
export function fit(box: Box, ratio: number, maxH = Infinity) {
  let h = Math.min(box.h, maxH);
  let w = h * ratio;
  if (w > box.w) {
    w = box.w;
    h = w / ratio;
  }
  return { w: Math.floor(w), h: Math.floor(h) };
}
