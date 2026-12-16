import aliceIntro from "@/assets/alice.png?responsive";
import asl from "@/assets/hermes/h26.png?responsive";
import atozCard from "@/assets/atoz/hero.webp?responsive";
import leaveCard from "@/assets/leave/hero.webp?responsive";
import joiningCard from "@/assets/joining/hero.webp?responsive";
import uspsCard from "@/assets/legacy/files/USPS/Logo/USPS_logo.png?responsive";
import poLocatorCard from "@/assets/usps/po-locator/po-banner.webp?responsive";
import postalStoreCard from "@/assets/usps/postal-store/usps-van-in-box.webp?responsive";
import mbtaCard from "@/assets/legacy/files/MBTA/img/MBTA-hero.jpeg?responsive";
import experimentsCard from "@/assets/legacy/files/Experiments/VisualSearch.png?responsive";
import userworksCard from "@/assets/legacy/img/UW.png?responsive";
import artworkCard from "@/assets/legacy/files/MyPaintings/1.jpg?responsive";
import type { Project, ProjectSummary } from "./types";


/** The Work page, in display order. */
export const projects: ProjectSummary[] = [
  {
    id: 8,
    title: "AI-assisted leave, from request to resolution",
    category: "UX | Product design | Research | Gen AI",
    description:
      "Employees ask for leave in their own words in the A to Z Assistant, and case managers review documents with Aza in USC, their case tool. A person approves every important decision.",
    image: leaveCard,
  },
  {
    id: 9,
    title: "Simplifying disability and leave requests with AI",
    category: "UX | Product design | Research | Gen AI",
    description:
      "A conversational AI system for streamlining disability and leave services intake, based on research with employees and ops associates",
    image: aliceIntro,
  },
  {
    id: 11,
    title: "AI Sign Language Interpretation Platform",
    category: "UX | Product Design | Research | AI Accessibility",
    description:
      "An AI-powered sign language interpretation service supporting workplace accessibility for Amazon's global operations",
    image: asl,
  },
  {
    id: 10,
    title: "Personal information management in AtoZ",
    category: "UX | Product design | Research",
    description: "How 1.5 million Amazon employees view and update their own personal information.",
    image: atozCard,
  },
  {
    id: 14,
    title: "Joining Amazon, from offer to Day 1",
    category: "UX | Product design | Research",
    description: "How I redesigned the weeks between a job offer and Day 1 at Amazon, for new hires and their managers.",
    image: joiningCard,
  },
  {
    id: 2,
    title: "Usability evaluation and interaction design",
    category: "UX | Research",
    description: "Usability analysis and redesign of the Postal Service website",
    image: uspsCard,
  },
  {
    id: 12,
    title: "PO Locator - Find USPS® Locations",
    category: "UX | Research",
    description: "A tool to find USPS Locations on USPS.com (or send directions) and hours of operation.",
    image: poLocatorCard,
  },
  {
    id: 13,
    title: "USPS® Online Postal Store",
    category: "UX | Research",
    description:
      "Online Postal Store - Order stamps, shipping supplies, and unique items only available from the United States Postal Service.",
    image: postalStoreCard,
  },
  {
    id: 3,
    title: "Accessibility evaluation and inclusive design",
    category: "Accessibility",
    description: "Accessibility evaluation and remediation of the MBTA intranet website",
    image: mbtaCard,
  },
  {
    id: 4,
    title: "My experiments",
    category: "UI/UX",
    description: "A collection of my design experiments",
    image: experimentsCard,
  },
  {
    id: 5,
    title: "Usability engineering",
    category: "UX specialist",
    description: "Design - Evaluate - Iterate",
    image: userworksCard,
  },
  {
    id: 6,
    title: "My artwork",
    category: "Artwork / Paintings",
    description: "An artist is a simplifier.. Art is the elimination of the unnecessary!",
    image: artworkCard,
  },
];

/** Home page "Featured projects". */
export const featured: ProjectSummary[] = projects.slice(0, 4);

/** Next project in Work order; unlisted projects lead back to the first. */
export function nextProjectOf(id: number): ProjectSummary {
  const index = projects.findIndex((p) => p.id === id);
  return projects[(index + 1) % projects.length];
}

/** Loads a project's full write-up on demand so each case study is its own chunk. */
export async function loadProject(id: number): Promise<Project | null> {
  switch (id) {
    case 8:
      return (await import("./case-studies/leave")).default;
    case 9:
      return (await import("./case-studies/alice")).default;
    case 10:
      return (await import("./case-studies/atoz")).default;
    case 11:
      return (await import("./case-studies/hermes")).default;
    case 12:
      return (await import("./case-studies/po-locator")).default;
    case 13:
      return (await import("./case-studies/postal-store")).default;
    case 14:
      return (await import("./case-studies/joining")).default;
    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
    case 6:
    case 7:
      return (await import("./case-studies/legacy")).legacyProjects[id] ?? null;
    default:
      return null;
  }
}
