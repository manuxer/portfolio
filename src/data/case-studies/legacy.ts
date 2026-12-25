import amazonLogo from "@/assets/amazon-phone-logo.png?responsive";
import type { ImageSource, Picture } from "@/lib/image";
import { publicUrl } from "@/lib/site";
import type { GalleryImage, LegacyProject } from "../types";

// Images pulled from the manupeethambar/manuxer repo into src/assets/legacy
// (same paths as on the old site), so they ship with the site.
const assets = import.meta.glob<Picture>("../../assets/legacy/**/*.{png,jpg,jpeg}", {
  eager: true,
  query: "?responsive",
  import: "default",
});
const legacy = (path: string): ImageSource => {
  const source = assets[`../../assets/legacy${path}`];
  if (!source) throw new Error(`Missing legacy asset: ${path}`);
  return source;
};
const ndaThumb = publicUrl("lovable-uploads/dc5f6271-b4ae-4ce0-b1fe-3878571be0f1.png");

/** Numbered pictures (1.png, 2.png, …), described in order. */
const numbered = (path: (n: number) => string, alts: string[]): GalleryImage[] =>
  alts.map((alt, i) => ({ src: legacy(path(i + 1)), alt }));

/** The slides from the UserWorks deck; the first one, its cover, gets a row of its own. */
const slides = numbered((n) => `/files/UW/${n}.png`, [
  "Cover slide with the UserWorks logo and the line For a better User Experience",
  "Overview of UserWorks, a consulting firm for usability, user experience and interaction design founded in 1989",
  "Typical methods for research, design and evaluation",
  "Usability evaluation setup, with photos of test sessions in the lab",
  "Section slide: project specific experiences",
  "Usability research and redesign for AAMC, with diagrams of how one document update reaches every application",
  "AAMC redesign: a student’s documents page, with a message that a resume was updated for all applications",
  "AAMC redesign: a student’s record with applications, required documents and their status",
  "Section slide: accessibility review and remediation",
  "Accessibility at UserWorks, with examples of permanent, temporary and situational disabilities",
  "Accessibility tools for visual, motor, auditory and cognitive disabilities, including JAWS, ZoomText and Dragon NaturallySpeaking",
  "Accessibility standards: WCAG 2.0 and 2.1, and Section 508",
  "Accessibility compliance testing, from automated tools to usability testing with blind users",
  "ATLAS accessibility evaluation for MassDOT: a timeline of releases and evaluation rounds from 2017 to 2019",
  "ATLAS accessibility evaluation: the manager screen and the RMV online service center",
]).map((slide, i) => ({ ...slide, wide: i === 0 }));

const list: LegacyProject[] = [
  {
    kind: "legacy",
    id: 1,
    title: "User experience design | NDA",
    category: "UX | Product design | Research",
    client: "Amazon",
    duration: "Multiple projects",
    year: "2021–2026",
    role: "Product, user experience and interaction designer",
    description: "User experience design and product strategy for enterprise products used by more than 1.5M people at Amazon.",
    hero: amazonLogo,
    heroAlt: "Phone with the Amazon logo",
    isNDA: true,
    subProjects: [1, 2, 3, 4].map((n) => ({
      title: `Project Ingress ${n}`,
      description: "Password protected project",
      image: ndaThumb,
      isPasswordProtected: true,
    })),
  },
  {
    kind: "legacy",
    id: 2,
    title: "Usability evaluation and interaction design",
    category: "UX | Research",
    client: "USPS",
    duration: "Multiple projects",
    year: "2020",
    role: "UX Designer",
    description: "Usability analysis and redesign of the Postal Service website.",
    overview:
      "USPS.com is the digital storefront for the United States Postal Service®. The site is an important and ever-growing part of the daily USPS® delivery system, providing 24-hour access to USPS® products and services.",
    challenge:
      "USPS.com needed continuous improvement to handle increased traffic, especially during COVID-19, improve the customer experience, and reduce the burden on Post Office™ locations. The site serves the American public, small and medium businesses, and foreign shippers.",
    solution:
      "Implemented a UX strategy that included usability testing, heuristic evaluations, and continuous improvement. Created a Digital Style Guide (DSG) and UX heuristics to keep the customer experience consistent. Worked with 10 domain-specific teams, including content strategy, design, digital analytics, and user experience.",
    outcome:
      "Improved the USPS.com experience and helped it handle much higher traffic during COVID-19. Delivered projects including the PO Locator redesign and improvements to the USPS® Online Postal Store.",
    hero: legacy("/files/USPS/Logo/USPS_logo.png"),
    heroAlt: "United States Postal Service logo",
    logo: true,
    subProjects: [
      {
        title: "PO Locator: find USPS® locations",
        description: "A tool on USPS.com to find USPS® locations, get directions and check hours of operation.",
        image: legacy("/files/USPS/PO_Locator/img/po-banner.png"),
        projectId: 12,
      },
      {
        title: "USPS® Online Postal Store",
        description:
          "Where customers order stamps, shipping supplies, and unique items only available from the United States Postal Service.",
        image: legacy("/files/USPS/usps_ux/usps-store.png"),
        projectId: 13,
      },
    ],
    gallery: {
      title: "Design process",
      layout: "pairs",
      images: [
        {
          src: legacy("/files/USPS/usps_ux/usps-hero1.png"),
          alt: "USPS.com home page with a phone showing incoming mail in an Informed Delivery email",
          wide: true,
        },
        {
          src: legacy("/files/USPS/usps_ux/cx-at-usps.png"),
          alt: "Slide on customer experience at USPS.com: four imperatives (audience, expectations, value and mission) and six priorities (service, listening, consistency, sustainability, inform and promote)",
        },
        {
          src: legacy("/files/USPS/usps_ux/ux-steps.png"),
          alt: "Slide on the USPS.com approach in five UX-focused steps: discover, analyze, advocate, design and assess",
          panel: { ratio: 1396 / 732 },
        },
        {
          src: legacy("/files/USPS/usps_ux/usps-heuristic.png"),
          alt: "USPS Digital Style Guide page next to a heuristic review that rates an application from 1 to 5, with an overall score of 3.3",
          panel: { ratio: 1003 / 745 },
        },
        {
          src: legacy("/files/USPS/usps_ux/usability-testing.png"),
          alt: "Slide on usability testing and user interviews: menu labels changed from Mail & Ship, Track & Manage and Postal Store to Send, Receive and Shop, above a photo of a person at a desk with two monitors",
        },
      ],
    },
  },
  {
    kind: "legacy",
    id: 3,
    title: "Accessibility evaluation and inclusive design",
    category: "Accessibility",
    client: "MBTA",
    duration: "3 months",
    year: "2021",
    role: "UX Designer and Accessibility Specialist",
    description: "Accessibility evaluation and remediation of the MBTA intranet website.",
    overview:
      "The MBTA intranet is an internal application that MBTA employees use to communicate, share information and get their work done. It includes discussion forums, surveys, directories, content management and analytics.",
    challenge:
      "Find the areas where the system could introduce barriers or cause difficulty for people with disabilities. Testing covered 41 pages and use cases, with WCAG 2.1 Level AA as the guide.",
    solution:
      "Evaluated the site with the JAWS screen reader, Dragon NaturallySpeaking, keyboard-only navigation, and color contrast tools. Tested in Chrome, Internet Explorer, and Firefox. Provided detailed findings and recommendations for remediation.",
    outcome:
      "Delivered an accessibility report with severity ratings and recommendations. It identified key issues, including missing alt text, problems with keyboard access and focus indicators, and gaps in WCAG compliance, and explained how to fix each one.",
    hero: legacy("/files/MBTA/img/MBTA-hero.jpeg"),
    heroAlt:
      "People walking along a train platform beside a train, including a child holding hands with a person who uses a power wheelchair",
    methodology: [
      "Opened the intranet in a web browser, with accounts provided by the MBTA team",
      "Tested 41 pages and use cases chosen by the client",
      "Used W3C’s Web Content Accessibility Guidelines (WCAG 2.1), Level AA, as the guide",
      "Explored every area of the screen, including menus, forms and other components, for a complete review",
    ],
    tools: [
      "Lighthouse, the accessibility audit in Chrome’s developer tools",
      "JAWS screen reader",
      "Dragon NaturallySpeaking speech recognition software",
      "Color contrast evaluation tool",
      "Keyboard-only evaluation",
    ],
    gallery: {
      title: "Standards, tools and report",
      layout: "pairs",
      images: [
        {
          src: legacy("/files/MBTA/img/MBTA-main.png"),
          alt: "Home page of the MBTA intranet, with a video update from the general manager, the latest updates and a poll",
          wide: true,
          panel: { ratio: 1463 / 742 },
        },
        {
          src: legacy("/files/MBTA/img/MBTA-hero2.jpeg"),
          alt: "Illustration of an MBTA train with speech bubbles for windows, and a person reading on the platform",
        },
        {
          src: legacy("/files/MBTA/img/wcag2-1.png"),
          alt: "EqualWeb badge: Web Content Accessibility Guidelines, WCAG 2.1 AA compliant",
          panel: { ratio: 1, fill: 0.62 },
        },
        {
          src: legacy("/files/MBTA/img/tools.png"),
          alt: "Logos of the tools used: Lighthouse, JAWS, Dragon NaturallySpeaking and a color wheel",
          panel: { ratio: 908 / 543, fill: 0.86 },
        },
        {
          src: legacy("/files/MBTA/img/report.png"),
          alt: "Cover of the MBTA Intranet Accessibility Evaluation, a findings and recommendations report by UserWorks",
        },
      ],
    },
  },
  {
    kind: "legacy",
    id: 4,
    title: "My experiments",
    category: "UI | UX",
    client: "Personal projects",
    duration: "Ongoing",
    year: "2019–present",
    role: "Designer",
    description: "A collection of my design experiments.",
    overview:
      "UI and UX experiments that explore different design patterns, interactions, and visual styles across mobile and web applications.",
    challenge:
      "Explore new design trends and interaction patterns, and push creative boundaries, while keeping the designs usable and accessible.",
    solution:
      "The concepts include SwiftPay (a payment app), a visual search interface, a furniture app, cinePass (movie booking), a food ordering app, and e-commerce sign-up screens. Each one focuses on a specific UX challenge.",
    outcome:
      "The experiments cover several domains and design challenges, and what I learn from them informs decisions on real projects.",
    hero: legacy("/files/Experiments/VisualSearch.png"),
    heroAlt: "Four phone screens of a visual search flow on a yellow background",
    gallery: {
      title: "The experiments",
      layout: "pairs",
      images: [
        {
          src: legacy("/files/Experiments/SwiftPay.png"),
          alt: "SwiftPay, a payment app: landing and onboarding screens, with two people sending money by phone",
        },
        {
          src: legacy("/files/Experiments/VisualSearch.png"),
          alt: "Visual search in four screens: start, take a photo, crop the item and find similar results",
        },
        {
          src: legacy("/files/Experiments/Furniture app.png"),
          alt: "Furniture app: an armchair’s product page, and a trending page with a dog sofa and storage baskets",
        },
        {
          src: legacy("/files/Experiments/e-commerce signup.png"),
          alt: "E-commerce account screens: sign up, log in and forgot password",
        },
        {
          src: legacy("/files/Experiments/cinePass.png"),
          alt: "cinePass, a movie ticket app: pick a cinema on the map, choose a showtime, select seats and get a confirmation",
        },
        {
          src: legacy("/files/Experiments/Food ordering app.png"),
          alt: "Food ordering app: no-contact delivery, a burger’s page, checkout and card details",
        },
      ],
    },
  },
  {
    kind: "legacy",
    id: 5,
    title: "Design consulting at UserWorks",
    category: "UX | Research | Accessibility",
    client: "UserWorks",
    duration: "15 months",
    year: "2019",
    role: "UX Specialist",
    description: "Usability engineering for UserWorks clients: design, evaluate, iterate.",
    overview: "Usability engineering principles and methods, applied through research, design, and evaluation.",
    challenge:
      "Apply a systematic usability engineering process, from user research and iterative design to evaluation and refinement.",
    solution:
      "Followed a structured process that covers the whole design lifecycle: user research, personas, task analysis, prototyping, usability testing, and improvements based on the findings.",
    outcome:
      "Developed a deep understanding of usability engineering and delivered practical designs, validated through systematic evaluation.",
    hero: legacy("/img/UW-logo.png"),
    heroAlt: "UserWorks logo",
    logo: true,
    gallery: { title: "Presentation", layout: "pairs", images: slides },
  },
  {
    kind: "legacy",
    id: 6,
    title: "My artwork",
    category: "Artwork | Paintings",
    client: "Personal collection",
    duration: "Ongoing",
    year: "2001–present",
    role: "Artist",
    description: "An artist is a simplifier. Art is the elimination of the unnecessary!",
    overview:
      "A personal collection of artwork and paintings in different styles and mediums. It’s the creative foundation that informs my design work.",
    hero: legacy("/files/MyPaintings/1.jpg"),
    heroAlt: "Black and white drawing of a woman holding a baby close and kissing its head",
    gallery: {
      title: "Gallery",
      layout: "columns",
      images: numbered((n) => `/files/MyPaintings/${n}.${n <= 12 ? "jpg" : "png"}`, [
        "Black and white drawing of a woman holding a baby close and kissing its head",
        "Painting of fishermen unloading a boat on the shore",
        "Painting of a landscape with large rocks, grass and trees",
        "Painting of women pounding and sorting grain in a courtyard",
        "Painting of a waterfall and small huts in an autumn landscape",
        "Painting of a river flowing past rocks and golden trees",
        "Painting of a village scene with a camel cart, goats and a family under a tree",
        "Painting of a road lined with tall green trees and a few people walking",
        "Three painted plates, two with portraits of a couple in traditional dress",
        "Painting of a crowded city street with tall trees, seen from above",
        "Painting of a road leading toward gray mountains under a cloudy sky",
        "Painting of a crowned figure in pearls holding a lotus flower",
        "Painting of a path lined with tall palm trees at sunset",
        "Painting of a full moon over the sea at night",
        "Painting of a hut and two palm trees under an orange sky",
        "Painting of a city skyline at sunset, reflected in the water",
        "Painting of two birds on a branch in front of an orange sunset",
      ]),
    },
  },
  {
    kind: "legacy",
    id: 7,
    title: "Accommodations intake redesign",
    category: "UX | Product design | Research",
    client: "Amazon",
    duration: "6 months",
    year: "2024",
    role: "Product Designer, UX Researcher",
    description: "Redesigning the accommodations intake process to improve user experience and efficiency.",
    overview:
      "A redesign of the accommodations intake process that simplifies workflows, improves accessibility, and makes the experience better for employees and administrators.",
    hero: amazonLogo,
    heroAlt: "Phone with the Amazon logo",
    figmaEmbed:
      "https://embed.figma.com/deck/LhXIPj37x2N7kwbKGY8NTP/Accommodations-intake-redesign--Copy-?node-id=1-536&viewport=-95%2C-20%2C0.46&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&embed-host=share",
  },
];

export const legacyProjects: Record<number, LegacyProject> = Object.fromEntries(list.map((p) => [p.id, p]));
