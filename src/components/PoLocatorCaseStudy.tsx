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
        lead="USPS PO Locator is a tool to find USPS Locations (or send directions) and hours of operation."
        meta={[
          ["Client", "USPS", "USPS.com"],
          ["My role", "UX Designer"],
          ["Research", "24 usability test sessions", "Remote, with Consumers and Business users"],
          ["Delivered", "Findings and recommendations report", "With recommended designs"],
        ]}
        summary={[
          {
            label: "Goal",
            text: "Obtain user impressions and feedback on the current PO Locator and PO Locator redesign concepts.",
          },
          {
            label: "Research",
            text: "24 usability test sessions were conducted remotely with Consumers and Business users of USPS.com.",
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
                  When you search for a Post Office, you can use filter options to narrow your search results, so the
                  location details page will show you which of those services are available in person at a specific
                  facility.
                </p>
                <p className="t-body-lg mt-4">
                  This tool/application was evaluated using usability testing methods with the help of actual USPS end
                  customers.
                </p>
              </Reveal>
            </div>
            <Figure gallery={OVERVIEW} name="photo" sizes={SIZES.half} credit />
          </div>

          <HighlightsBlock
            title="Highlights of the tool"
            items={[
              "Enables customers to look up USPS Locations (or send directions) and hours of operation.",
              "Customers can use their current location for finding Post Office locations around them.",
              "Customers can fill in their City and State or just their ZIP Code™ to find PO locations.",
              "Filter locations according to services listed for various locations.",
            ]}
          >
            <Figure gallery={OVERVIEW} name="landing" sizes={SIZES.full} credit />
          </HighlightsBlock>
        </div>
      </section>

      <ObjectivesSection
        objectives={[
          {
            text: "Obtain user impressions and feedback on the current PO Locator and PO Locator redesign concepts, including:",
            sub: ["Likes/dislikes", "Points of confusion", "Unmet business needs", "Desired additions/changes"],
          },
          "Compare USPS® PO Locator with competitor/alternate locator tools",
          "Employ user research methods to achieve a deep understanding of what USPS users need, want, and prefer",
          "Identify areas in which users' expectations for the application are misaligned",
          "Develop and prioritize design recommendations to optimize improvement and maximize user satisfaction",
        ]}
        process={[
          "Recruit a diverse sample of USPS customers with a best available mix of age, geographic location, business size and business industry",
          "Prepare testing materials for research, testing and other deliverables",
          "Conduct/Moderate/Observe user interviews to gather both quantitative and qualitative data",
          "Gather feedback from USPS users on the changes needed to the application",
          "Identify opportunities for improving the PO Locator Application on USPS.com",
          "Analyze data in order to aid in the prioritization of PO locator issues",
          "Make any necessary recommendations and updates to the application through prototypes",
          "Present findings and recommendation report and deliver prototypes",
          "Communicate design decisions with developers for feasibility and workarounds",
        ]}
      />

      <ResearchSection
        illustration={<Figure gallery={RESEARCH} name="illustration" sizes={SIZES.full} />}
        discovery={[
          "Familiarization with the PO Locator application and project timelines",
          "Heuristic evaluation of PO Locator screens and user journey",
          "Stakeholder interviews - USPS Product & Business Owners",
        ]}
        surveys={["Web-based surveys targeted to USPS users", "Recruiting test participants with a good mix according to requirements"]}
        surveyImages={
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            <Figure gallery={RESEARCH} name="surveys1" sizes={SIZES.half} />
            <Figure gallery={RESEARCH} name="surveys2" sizes={SIZES.half} />
          </div>
        }
        interviews={[
          "Moderated, structured interviews with USPS users",
          "Conducted via telephone & web conference",
          "Moderators followed standardized interview guide tailored for each user group",
        ]}
        session={[
          "Confirm participant background",
          "Discussion of participants’ use of locators, and expectations for PO Locator",
          "Exploration and discussion of the current PO Locator and Special Hours treatment",
          "Exploration and discussion of the PO Locator redesign concept prototype",
          "As time allowed, exploration and discussion of an alternative online locator application (Australia Post, Home Depot, Apple, REI, or Williams-Sonoma)",
        ]}
      />

      <UserGroupsSection
        lines={["During the Discovery phase, major user groups were identified as Consumers and Business users"]}
        sessions={24}
        sessionsText="usability test sessions were conducted remotely with Consumers and Business users of USPS.com"
        image={<Figure gallery={USERS} name="groups" sizes={SIZES.full} />}
      />

      {/* ── The current application ── */}
      <section id="current" className="section section-alt">
        <div className="container-x">
          <Heading title="Current Application - PO Locator" />
          <div className="mt-12 space-y-20 md:mt-16 md:space-y-24">
            <Row title="Navigation" text={["Participants were first asked to locate PO Locator tool from USPS homepage"]} stack>
              <div className="grid items-start gap-6 md:grid-cols-[minmax(0,0.3fr)_minmax(0,1fr)] md:gap-8">
                <Figure
                  gallery={CURRENT}
                  name="navMobile"
                  sizes="(min-width: 768px) 300px, 60vw"
                  caption="Mobile"
                  className="max-w-[260px] md:max-w-none"
                />
                <Figure gallery={CURRENT} name="navDesktop" sizes={SIZES.row} caption="Desktop" />
              </div>
            </Row>
            <Row
              title="PO Locator Landing"
              text={["Participants were then asked to search for a Post Office location and use filter options depending on scenarios"]}
              stack
            >
              <Figure gallery={CURRENT} name="landing" sizes={SIZES.full} />
            </Row>
            <Row
              title="PO Locator Results"
              text={["Participants searched using a zip code and navigated to a specific Post Office location screen"]}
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
          <Heading title="Detailed Findings and Recommendations" />
          <div className="mt-12 space-y-12 md:mt-16 md:space-y-16">
            <FindingGroup>
              <Row tone="finding" label="Finding" title="Interactions between map and results were insufficient">
                <Figure gallery={FINDINGS} name="finding1" sizes={SIZES.row} />
              </Row>
              <Row tone="recommendation" label="Recommendation" title="Show numbers for pins that correspond to the results">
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
                title="Highlight map pin when hovered on result"
                text={["Highlighting the pins while hovering on a result helps users visually associate the two"]}
              >
                <Figure gallery={FINDINGS} name="suggest3" sizes={SIZES.row} />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row tone="finding" label="Finding" title="Difficult to Use the Map on Mobile">
                <Phones gallery={FINDINGS} names={["finding2a", "finding2b", "finding2c"]} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                text={[
                  "Consider overlaying search terms over the map so that they are visible. Also consider adding a “tab” or other area near the bottom that a user can tap and hold to scroll the page.",
                ]}
              />
            </FindingGroup>

            <FindingGroup>
              <Row tone="finding" label="Finding" title="20 miles default was too far">
                <Figure gallery={FINDINGS} name="finding4" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendations"
                points={[
                  "Add a 5-mile radius option. There was no 5-mile radius option",
                  "Consider changing the default to 5 or 10 miles",
                  "Have the system change to the next farther distance if no results are found with the default (until results are found)",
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
                  "Include the option to view and apply filters from the Results List page",
                  "Show a filter applied tag and an “Apply” button/link to confirm selected filters",
                ]}
              >
                <Figure gallery={FINDINGS} name="recommend5" sizes={SIZES.row} />
              </Row>
              <Row tone="recommendation" label="Recommendation" title="Show a filter applied tag to confirm selected filters.">
                <Figure gallery={FINDINGS} name="suggest2" sizes={SIZES.row} />
              </Row>
            </FindingGroup>
          </div>
        </div>
      </section>

      {/* ── Ratings and suggestions ── */}
      <section id="ratings" className="section section-alt">
        <div className="container-x">
          <Heading title="Customer ratings">Participant Ratings on the Current PO Locator</Heading>
          <Reveal className="mt-10 md:mt-12">
            <p className="t-label">Average</p>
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
            <p className="t-body-lg">The map was seen as the least useful component</p>
          </Reveal>

          <div className="mt-24 md:mt-32">
            <Heading title="Customer suggestions" />
            <div className="mt-12 space-y-16 md:mt-16 md:space-y-20">
              <Row
                label="Navigation"
                title="Customer suggested adding other sort options to the results, rather than just by distance"
                text={["For example, open now (vs. closed), latest hours they are open, or number of days open"]}
              >
                <Figure gallery={SUGGESTIONS} name="sort" sizes={SIZES.row} />
              </Row>
              <Row
                label="Redesigned Recommendation"
                title="Participants compared current PO Locator and Redesign mockup to provide feedback"
              >
                <Figure gallery={SUGGESTIONS} name="redesign" sizes={SIZES.row} />
              </Row>
              <Row
                label="Map"
                title="Have the map update when the user zooms out to show additional locations (like Google)"
                text={["Auto-suggest would be a nice addition to PO Locator when entering an address"]}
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
          <Heading title="Final UX Recommendation" />
          <Row
            tone="recommendation"
            label="Map"
            title="Use Google Maps instead of ESRI"
            points={["Most customers use google maps", "A lot of features could be achieved using Google Map APIs"]}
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
