import type { ComponentType } from "react";
import type { ImageSource } from "@/lib/image";

export interface ProjectSummary {
  id: number;
  title: string;
  category: string;
  description: string;
  image: ImageSource;
  /** The image is a logo: it's shown whole, on white, instead of filling its frame. */
  logo?: boolean;
  /** The image spells a word. A frame too narrow for it shows it whole, on this color. */
  whole?: string;
  /** What the card's link says, for projects that aren't case studies. */
  link?: string;
}

export interface GalleryImage {
  src: ImageSource;
  alt: string;
  /** Takes the full width of a gallery that sets its images in pairs. */
  wide?: boolean;
  /**
   * Centres the image on a white panel of this shape (width ÷ height), at most `fill` of the panel's
   * width: for badges, logos and screenshots with see-through edges.
   */
  panel?: { ratio: number; fill?: number };
}

export interface AcceptanceLevel {
  label: string;
  percentage: number;
  tone: "positive" | "neutral" | "negative";
  characteristics: string;
  feedback: string;
}

/* ───── story case study: a longer write-up told in sections (ALICE) ───── */

/** A label with a sentence or two: summary cards, system layers, trust notes. */
export interface Labelled {
  label: string;
  text: string;
}

/** A short title with a sentence or two: findings, principles, decisions, lessons. */
export interface Point {
  title: string;
  text: string;
}

export interface Persona {
  name: string;
  /** Request type, shown as a tag. */
  tag: string;
  text: string;
  /** What this persona's flow puts to the test. */
  tests: string;
  portrait: ImageSource;
  alt: string;
}

export interface Story {
  /** e.g. "Story 1 · John · Accommodation". */
  label: string;
  title: string;
  portrait: ImageSource;
  /** Three screens, each paired with the decision below it. */
  screens: GalleryImage[];
  decisions: Point[];
}

export interface StoryCaseStudy {
  kind: "story";
  id: number;
  title: string;
  /** Product name, shown above the title. */
  product: string;
  category: string;
  description: string;
  hero: ImageSource;
  heroAlt: string;
  meta: Array<[label: string, value: string]>;
  summary: Labelled[];
  problem: {
    title: string;
    paragraphs: string[];
    stats: Array<{ value: number; suffix: string; label: string }>;
  };
  research: {
    title: string;
    intro: string;
    groups: Array<{ title: string; methods: Array<[method: string, count: number]> }>;
    /** What we learned; a finding may carry the AI-acceptance split as a bar. */
    findings: Array<Point & { acceptance?: Array<Pick<AcceptanceLevel, "label" | "percentage" | "tone">> }>;
    note: string;
  };
  mainIdea: {
    title: string;
    quoteLabel: string;
    quote: string;
    fieldsLabel: string;
    fields: Array<[label: string, value: string]>;
    caption: string;
  };
  personas: { title: string; items: Persona[] };
  principles: { title: string; items: Point[] };
  howItWorks: { title: string; layers: Labelled[]; steps: string[]; caption: string };
  walkthrough: { title: string; stories: Story[] };
  behavior: {
    title: string;
    intro: string;
    patterns: string[];
    tone: string[];
    /** Typical wording → what the assistant says. */
    toneExamples: Array<[typical: string, ours: string]>;
    /** If… → the assistant… */
    mistakes: Array<[when: string, then: string]>;
    safeguards: Labelled[];
  };
  outcome: {
    title: string;
    text: string;
    goal: string;
    measures: Array<{ title: string; items: string[] }>;
  };
  keyFeatures: string[];
  roadmap: { title: string; items: Array<Labelled & { title: string; link?: { to: string; label: string } }> };
  learned: Point[];
  /** A short reel of the case, shown under the summary. */
  Reel?: ComponentType<{ project: StoryCaseStudy }>;
}

/** A case study with its own page component: its copy and layout live in that component. */
export interface PageCaseStudy {
  kind: "page";
  id: number;
  title: string;
  /** Preloaded before navigation; the project card's image morphs into it. */
  hero: ImageSource;
  Page: ComponentType<{ project: PageCaseStudy }>;
}

export interface SubProject {
  title: string;
  description: string;
  image: ImageSource;
  isPasswordProtected?: boolean;
  /** The project's own case study on this site; the card links to it. */
  projectId?: number;
}

/** An older project: a short write-up and its images, laid out by pages/Project.tsx. */
export interface LegacyProject {
  kind: "legacy";
  id: number;
  title: string;
  category: string;
  client: string;
  duration: string;
  year: string;
  role: string;
  description: string;
  overview?: string;
  challenge?: string;
  solution?: string;
  outcome?: string;
  hero: ImageSource;
  heroAlt: string;
  /** The hero is a logo: shown whole, on white. */
  logo?: boolean;
  isNDA?: boolean;
  methodology?: string[];
  tools?: string[];
  figmaEmbed?: string;
  subProjects?: SubProject[];
  gallery?: { title: string; layout: "pairs" | "columns"; images: GalleryImage[] };
}

export type Project = StoryCaseStudy | PageCaseStudy | LegacyProject;
