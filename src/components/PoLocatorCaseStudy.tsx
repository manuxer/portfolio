/**
 * The PO Locator study (/projects/12): a usability evaluation of the tool on USPS.com that
 * finds Post Office locations. The copy and images come from the old portfolio page.
 */
import { ContactCTA } from "@/components/ContactCTA";
import { NextProject } from "@/components/CaseStudyParts";
import { CountUp } from "@/components/CountUp";
import { Reveal, Stagger, StaggerItem } from "@/components/Reveal";
import { SectionDock } from "@/components/SectionDock";
import { Heading } from "@/components/StoryParts";
import {
  DeliverySection,
  Figure,
  FindingGroup,
  HighlightsBlock,
  ObjectivesSection,
  Phones,
  ResearchSection,
  Row,
  StudyHeader,
  UserGroupsSection,
} from "@/components/UspsParts";
import { SIZES, gallery } from "@/components/usps-gallery";
import { nextProjectOf } from "@/data/projects";
import type { PageCaseStudy } from "@/data/types";
import { useTitle } from "@/hooks/useTitle";
import { cn } from "@/lib/cn";
import surveys from "@/assets/usps/usps-surveys.webp?responsive";
import userGroups from "@/assets/usps/user-groups.webp?responsive";
import overviewPhoto from "@/assets/usps/po-locator/usps-po-hero.webp?responsive";
import landing from "@/assets/usps/po-locator/po-locator-landing.webp?responsive";
import surveys1 from "@/assets/usps/po-locator/po-loc-sm1.webp?responsive";
import surveys2 from "@/assets/usps/po-locator/po-loc-sm2.webp?responsive";
import navMobile from "@/assets/usps/po-locator/po-locator-nav-m.webp?responsive";
import navDesktop from "@/assets/usps/po-locator/po-locator-nav-d.webp?responsive";
import currentLanding from "@/assets/usps/po-locator/current-po-locator.webp?responsive";
import currentResults from "@/assets/usps/po-locator/current-po-locator-results.webp?responsive";
import finding1 from "@/assets/usps/po-locator/finding1.webp?responsive";
import recommend1b from "@/assets/usps/po-locator/recommend1b.webp?responsive";
import recommend1a from "@/assets/usps/po-locator/recommend1a.webp?responsive";
import suggest3 from "@/assets/usps/po-locator/suggest3.webp?responsive";
import finding2a from "@/assets/usps/po-locator/finding2a.webp?responsive";
import finding2b from "@/assets/usps/po-locator/finding2b.webp?responsive";
import finding2c from "@/assets/usps/po-locator/finding2c.webp?responsive";
import finding4 from "@/assets/usps/po-locator/finding4.webp?responsive";
import finding5 from "@/assets/usps/po-locator/finding5.webp?responsive";
import recommend5 from "@/assets/usps/po-locator/recommend5.webp?responsive";
import suggest2 from "@/assets/usps/po-locator/suggest2.webp?responsive";
import custSuggest2 from "@/assets/usps/po-locator/cust-suggest2.webp?responsive";
import redesign from "@/assets/usps/po-locator/current-po-locator-redesign.webp?responsive";
import custSuggest3 from "@/assets/usps/po-locator/cust-suggest3.webp?responsive";
import suggest4 from "@/assets/usps/po-locator/suggest4.webp?responsive";
import finalReport from "@/assets/usps/po-locator/final-report.webp?responsive";

const HERO_ALT = "Isometric illustration of a small post office with red mailboxes, a bench and a street lamp";

const DOCK = [
  { id: "overview", label: "Overview" },
  { id: "objectives", label: "Objectives" },
  { id: "research", label: "Research" },
  { id: "current", label: "Current app" },
  { id: "findings", label: "Findings" },
  { id: "ratings", label: "Ratings" },
  { id: "recommendation", label: "Recommendation" },
];

const OVERVIEW = gallery("overview", {
  photo: { src: overviewPhoto, alt: "A person using PO Locator on a laptop, with location pins on a map" },
  landing: {
    src: landing,
    alt: "The PO Locator page on USPS.com, Find USPS Locations: a location field, location type and distance menus, and a Search button",
  },
});

const RESEARCH = gallery("research", {
  illustration: {
    src: surveys,
    alt: "Isometric illustration of a small room where a person holds up a sign asking “Have you used usps.com?” to people at a table",
  },
  surveys1: {
    src: surveys1,
    alt: "Survey results as bar charts: shipping for business or personal reasons, business size, and how often people visit mailing and shipping websites",
  },
  surveys2: {
    src: surveys2,
    alt: "Survey results as bar charts: what people do on mailing and shipping sites, the devices they use, where they live and their age",
  },
});

const USERS = gallery("users", {
  groups: {
    src: userGroups,
    alt: "Two photos for the two user groups: a woman putting mail into a mailbox, and a woman at a desk preparing a package",
    look: "cutout",
  },
});

const CURRENT = gallery("current", {
  navMobile: { src: navMobile, alt: "The USPS.com mobile menu with Quick Tools open and Find USPS Locations circled" },
  navDesktop: { src: navDesktop, alt: "The USPS.com homepage on desktop with the Quick Tools menu open and Find USPS Locations circled" },
  landing: { src: currentLanding, alt: "The current PO Locator search, as first shown and with its filters open" },
  results: { src: currentResults, alt: "The current PO Locator results list with a map, a location’s details and its special hours" },
});

const FINDINGS = gallery("findings", {
  finding1: { src: finding1, alt: "PO Locator results beside a map crowded with identical location pins" },
  recommend1b: { src: recommend1b, alt: "Redesigned results with numbered map pins that match the numbered results" },
  recommend1a: { src: recommend1a, alt: "Redesigned results where the location details open on the map beside a highlighted pin" },
  suggest3: { src: suggest3, alt: "Results beside a map, with an arrow from a result to its highlighted pin" },
  finding2a: { src: finding2a, alt: "PO Locator on a phone: List and Map tabs above a map full of pins" },
  finding2b: { src: finding2b, alt: "PO Locator on a phone: a map of pins filling the screen" },
  finding2c: { src: finding2c, alt: "PO Locator on a phone: a selected Post Office with its hours under the map" },
  finding4: {
    src: finding4,
    alt: "The search form set to 20 Miles, captioned “Most would not travel 20 miles to reach a Post Office”, and set to 5 Miles, captioned “Have 5 miles as the default radius”",
    look: "paper",
  },
  finding5: {
    src: finding5,
    alt: "PO Locator with Show Filters open: checkboxes for mailing, business, passport, financial and pickup services, and hours",
  },
  recommend5: { src: recommend5, alt: "The filters with a Passport Appointment tag and an Apply button above the checkboxes" },
  suggest2: { src: suggest2, alt: "Results with a Passport Appointment filter tag under the search fields" },
});

const SUGGESTIONS = gallery("suggestions", {
  sort: {
    src: custSuggest2,
    alt: "A PO Locator result with its distance and hours, above an Australia Post result showing Closed now and Directions",
    look: "paper",
  },
  redesign: { src: redesign, alt: "The redesign mockups: the results list, and the location details, special hours and drawers" },
  map: {
    src: custSuggest3,
    alt: "A results list beside a zoomed-out map, above an address field with Google autosuggestions",
    look: "paper",
  },
});

const FINAL = gallery("final", {
  googleMaps: { src: suggest4, alt: "Australia Post’s locator: a list of results beside a Google map with red pins" },
  report: {
    src: finalReport,
    alt: "Cover of the USPS.com® PO Locator Usability Test, Findings and Recommendations Report, with the USPS.COM and UserWorks logos",
  },
});

const RATINGS: Array<[value: number, label: string]> = [
  [5.54, "How intuitive it was to use PO Locator"],
  [4.13, "Usefulness of the map"],
  [6.09, "Usefulness of the results list"],
  [6.39, "Usefulness of the location details view"],
];

const display = "font-[family-name:var(--font-display)] font-semibold tracking-[-0.045em] tabular-nums";

export default function PoLocatorCaseStudy({ project }: { project: PageCaseStudy }) {
  useTitle(project.title);
  const next = nextProjectOf(project.id);

  return (
    <article>
      <StudyHeader
        project={project}
        heroAlt={HERO_ALT}
        lead="PO Locator is a tool on USPS.com to find USPS® locations, get directions and check hours of operation."
        meta={[
          ["Client", "USPS", "USPS.com"],
          ["My role", "UX Designer"],
          ["Research", "24 usability test sessions", "Remote, with consumers and business users"],
          ["Delivered", "Findings and recommendations report", "With recommended designs"],
        ]}
        summary={[
          {
            label: "Goal",
            text: "Obtain user impressions and feedback on the current PO Locator and the redesign concepts.",
          },
          {
            label: "Research",
            text: "24 usability test sessions were conducted remotely with consumers and business users of USPS.com.",
          },
          { label: "Key finding", text: "The map was seen as the least useful component." },
        ]}
      />

      {/* ── Overview and highlights ── */}
      <section id="overview" className="section section-alt">
        <div className="container-x">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <Heading title="Overview" />
              <Reveal delay={0.1}>
                <p className="t-body-lg mt-6">
                  When you search for a Post Office, you can use filters to narrow the results. The location details
                  page then shows which of those services are available in person at that facility.
                </p>
                <p className="t-body-lg mt-4">
                  The tool was evaluated through usability testing with actual USPS customers.
                </p>
              </Reveal>
            </div>
            <Figure gallery={OVERVIEW} name="photo" sizes={SIZES.half} credit />
          </div>

          <HighlightsBlock
            title="Highlights of the tool"
            items={[
              "Customers can look up USPS® locations, directions and hours of operation",
              "They can use their current location to find Post Office locations nearby",
              "They can enter their city and state, or just their ZIP Code™",
              "Locations can be filtered by the services they offer",
            ]}
          >
            <Figure gallery={OVERVIEW} name="landing" sizes={SIZES.full} credit />
          </HighlightsBlock>
        </div>
      </section>

      <ObjectivesSection
        objectives={[
          {
            text: "Obtain user impressions and feedback on the current PO Locator and the redesign concepts, including:",
            sub: ["Likes and dislikes", "Points of confusion", "Unmet business needs", "Desired additions and changes"],
          },
          "Compare USPS® PO Locator with competing and alternative locator tools",
          "Employ user research methods to gain a deep understanding of what USPS users need, want, and prefer",
          "Identify areas where the application doesn’t match users’ expectations",
          "Develop and prioritize design recommendations that improve user satisfaction",
        ]}
        process={[
          "Recruit a diverse sample of USPS customers with the best available mix of age, location, business size and industry",
          "Prepare materials for research, testing and other deliverables",
          "Conduct, moderate and observe user interviews to gather quantitative and qualitative data",
          "Gather feedback from USPS users on the changes needed to the application",
          "Identify opportunities to improve PO Locator on USPS.com",
          "Analyze the data to prioritize PO Locator issues",
          "Recommend changes and update the application through prototypes",
          "Present the findings and recommendations report and deliver prototypes",
          "Discuss design decisions with developers to check feasibility and find workarounds",
        ]}
      />

      <ResearchSection
        illustration={<Figure gallery={RESEARCH} name="illustration" sizes={SIZES.full} />}
        discovery={[
          "Getting familiar with PO Locator and the project timelines",
          "Heuristic evaluation of the PO Locator screens and user journey",
          "Stakeholder interviews with USPS product and business owners",
        ]}
        surveys={["Web-based surveys for USPS users", "Recruiting a good mix of test participants, based on the requirements"]}
        surveyImages={
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            <Figure gallery={RESEARCH} name="surveys1" sizes={SIZES.half} />
            <Figure gallery={RESEARCH} name="surveys2" sizes={SIZES.half} />
          </div>
        }
        interviews={[
          "Moderated, structured interviews with USPS users",
          "Conducted by phone and web conference",
          "Moderators followed a standardized interview guide, tailored to each user group",
        ]}
        session={[
          "Confirming each participant’s background",
          "Discussing how participants use locators and what they expect from PO Locator",
          "Exploring and discussing the current PO Locator and how it shows special hours",
          "Exploring and discussing the prototype of the PO Locator redesign concept",
          "As time allowed, exploring and discussing another online locator (Australia Post, Home Depot, Apple, REI, or Williams-Sonoma)",
        ]}
      />

      <UserGroupsSection
        lines={["The discovery phase identified two major user groups: consumers and business users."]}
        sessions={24}
        sessionsText="usability test sessions were conducted remotely with consumers and business users of USPS.com"
        image={<Figure gallery={USERS} name="groups" sizes={SIZES.full} />}
      />

      {/* ── The current application ── */}
      <section id="current" className="section section-alt">
        <div className="container-x">
          <Heading title="The current PO Locator" />
          <div className="mt-12 space-y-20 md:mt-16 md:space-y-24">
            <Row title="Navigation" text={["Participants were first asked to find PO Locator from the USPS homepage."]} stack>
              <div className="grid items-start gap-6 md:grid-cols-[minmax(0,0.3fr)_minmax(0,1fr)] md:gap-8">
                <Figure
                  gallery={CURRENT}
                  name="navMobile"
                  sizes="(min-width: 768px) 300px, 60vw"
                  caption="Mobile"
                  className="max-w-[260px] md:max-w-none"
                />
                <Figure
                  gallery={CURRENT}
                  name="navDesktop"
                  sizes="(min-width: 1200px) 840px, (min-width: 768px) 72vw, 92vw"
                  caption="Desktop"
                />
              </div>
            </Row>
            <Row
              title="Landing page"
              text={["Participants were then asked to search for a Post Office location and use filters, depending on the scenario."]}
              stack
            >
              <Figure gallery={CURRENT} name="landing" sizes={SIZES.full} />
            </Row>
            <Row
              title="Results"
              text={["Participants searched with a ZIP Code™ and opened the details of a specific Post Office location."]}
              stack
            >
              <Figure gallery={CURRENT} name="results" sizes={SIZES.full} />
            </Row>
          </div>
        </div>
      </section>

      {/* ── Findings and recommendations ── */}
      <section id="findings" className="section">
        <div className="container-x">
          <Heading title="Detailed findings and recommendations" />
          <div className="mt-12 space-y-12 md:mt-16 md:space-y-16">
            <FindingGroup>
              <Row tone="finding" label="Finding" title="Interactions between the map and the results were insufficient">
                <Figure gallery={FINDINGS} name="finding1" sizes={SIZES.row} />
              </Row>
              <Row tone="recommendation" label="Recommendation" title="Number the pins to match the results">
                <Figure gallery={FINDINGS} name="recommend1b" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                title="Highlight the map pin and display location details while hovering over a search result"
              >
                <Figure gallery={FINDINGS} name="recommend1a" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                title="Highlight the map pin when hovering over a result"
                text={["Highlighting the pin helps users connect it with the result."]}
              >
                <Figure gallery={FINDINGS} name="suggest3" sizes={SIZES.row} />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row tone="finding" label="Finding" title="The map was difficult to use on mobile">
                <Phones gallery={FINDINGS} names={["finding2a", "finding2b", "finding2c"]} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                text={[
                  "Consider overlaying the search terms on the map so that they stay visible. Also consider adding a “tab” or other area near the bottom that a user can tap and hold to scroll the page.",
                ]}
              />
            </FindingGroup>

            <FindingGroup>
              <Row tone="finding" label="Finding" title="The 20-mile default was too far">
                <Figure gallery={FINDINGS} name="finding4" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendations"
                points={[
                  "Add a 5-mile radius option, which was missing",
                  "Consider changing the default to 5 or 10 miles",
                  "When the default finds nothing, move on to the next larger distance until there are results",
                ]}
              />
            </FindingGroup>

            <FindingGroup>
              <Row tone="finding" label="Finding" title="Viewing and applying filters was problematic">
                <Figure gallery={FINDINGS} name="finding5" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendations"
                points={[
                  "Include the option to view and apply filters from the results list",
                  "Show a tag for each applied filter, and an “Apply” button to confirm the selected filters",
                ]}
              >
                <Figure gallery={FINDINGS} name="recommend5" sizes={SIZES.row} />
              </Row>
              <Row tone="recommendation" label="Recommendation" title="Show a tag for each applied filter to confirm the selection">
                <Figure gallery={FINDINGS} name="suggest2" sizes={SIZES.row} />
              </Row>
            </FindingGroup>
          </div>
        </div>
      </section>

      {/* ── Ratings and suggestions ── */}
      <section id="ratings" className="section section-alt">
        <div className="container-x">
          <Heading title="Customer ratings">How participants rated the current PO Locator</Heading>
          <Reveal className="mt-10 md:mt-12">
            <p className="t-label">Average rating</p>
          </Reveal>
          <Stagger className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RATINGS.map(([value, label]) => {
              const lowest = value === Math.min(...RATINGS.map(([v]) => v));
              return (
                <StaggerItem key={label} className="h-full">
                  <div className="glass glass-soft glass-rim h-full rounded-[26px] p-7">
                    <CountUp
                      value={value}
                      decimals={2}
                      className={cn(display, "block text-[3rem] leading-none", lowest ? "text-[var(--negative)]" : "text-fg")}
                    />
                    <p className="mt-4 font-medium leading-snug text-fg">{label}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
          <Reveal className="mt-8">
            <p className="t-body-lg">The map was seen as the least useful component.</p>
          </Reveal>

          <div className="mt-24 md:mt-32">
            <Heading title="Customer suggestions" />
            <div className="mt-12 space-y-16 md:mt-16 md:space-y-20">
              <Row
                label="Navigation"
                title="Customers suggested more ways to sort the results than distance"
                text={["For example, by which locations are open now, how late they stay open, or how many days they are open."]}
              >
                <Figure gallery={SUGGESTIONS} name="sort" sizes={SIZES.row} />
              </Row>
              <Row
                label="Redesign"
                title="Participants compared the current PO Locator with the redesign mockup and gave feedback"
              >
                <Figure gallery={SUGGESTIONS} name="redesign" sizes={SIZES.row} />
              </Row>
              <Row
                label="Map"
                title="Have the map update when the user zooms out, to show more locations (as Google Maps does)"
                text={["Suggestions while entering an address would be a nice addition to PO Locator."]}
              >
                <Figure gallery={SUGGESTIONS} name="map" sizes={SIZES.row} />
              </Row>
            </div>
          </div>
        </div>
      </section>

      {/* ── The final recommendation ── */}
      <section id="recommendation" className="section">
        <div className="container-x">
          <Heading title="Final UX recommendation" />
          <Row
            tone="recommendation"
            label="Map"
            title="Use Google Maps instead of Esri"
            points={["Most customers use Google Maps", "Many of the features could be built with the Google Maps APIs"]}
            className="mt-12 md:mt-16"
          >
            <Figure gallery={FINAL} name="googleMaps" sizes={SIZES.row} />
          </Row>
        </div>
      </section>

      <DeliverySection gallery={FINAL} name="report" />

      <NextProject next={next} />
      <ContactCTA />
      <SectionDock items={DOCK} />
    </article>
  );
}
