/** Where the site lives. Search engines and link previews need complete addresses. */
export const SITE_URL = "https://manuxer.com";

/** What the browser tab says. The space that keeps "Day 1" on one line becomes a plain one here. */
export const tabTitle = (title?: string) =>
  title ? `${title.replace(/\u00a0/g, " ")} | manuxer` : "manuxer | Product Designer Portfolio";

/**
 * The pages besides the projects: their names, and the sentence shown for them in search results
 * and link previews. The projects' own are in projects.ts.
 */
export const pages = {
  "/": {
    title: undefined,
    description:
      "I’m Manu, a product designer. At Amazon, I led design for AI, self-service and accessibility products used by more than 1.5 million people in 55+ countries.",
  },
  "/projects": {
    title: "Work",
    description: "A collection of my work spanning UX research, product design, accessibility, and creative experiments.",
  },
  "/sandbox": {
    title: "Sandbox",
    description:
      "Short design experiments you can watch: an everyday problem, the decisions behind the design, and a prototype that plays the flow.",
  },
  "/about": {
    title: "About",
    description:
      "How I went from front-end engineering to user experience design, and what I bring from 14+ years across tech, consulting and agency work.",
  },
  "/resume": {
    title: "Resume",
    description:
      "My experience as a product designer at Amazon, UserWorks, Deloitte and Infosys, with skills, tools and a PDF to download.",
  },
} as const;
