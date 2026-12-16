/**
 * The Postal Store study (/projects/13): a usability evaluation of the USPS® Online Postal
 * Store, its Guest Checkout and Stamp Subscriptions. The copy and images come from the old
 * portfolio page.
 */
import { ContactCTA } from "@/components/ContactCTA";
import { NextProject } from "@/components/CaseStudyParts";
import { Reveal } from "@/components/Reveal";
import { SectionDock } from "@/components/SectionDock";
import { Heading } from "@/components/StoryParts";
import {
  DeliverySection,
  Figure,
  FindingGroup,
  HighlightsBlock,
  ObjectivesSection,
  ResearchSection,
  Row,
  StudyHeader,
  UserGroupsSection,
} from "@/components/UspsParts";
import { SIZES, gallery } from "@/components/usps-gallery";
import { nextProjectOf } from "@/data/projects";
import type { PageCaseStudy } from "@/data/types";
import { useTitle } from "@/hooks/useTitle";
import surveys from "@/assets/usps/usps-surveys.webp?responsive";
import userGroups from "@/assets/usps/user-groups.webp?responsive";
import overview from "@/assets/usps/postal-store/usps-store-hero1.webp?responsive";
import landing from "@/assets/usps/postal-store/usps-store-hero0.webp?responsive";
import mobile from "@/assets/usps/postal-store/usps-store-mobile.webp?responsive";
import surveys1 from "@/assets/usps/postal-store/store-gc-sm1.webp?responsive";
import surveys2 from "@/assets/usps/postal-store/store-gc-sm2.webp?responsive";
import surveys3 from "@/assets/usps/postal-store/store-gc-sm3.webp?responsive";
import fnr1a from "@/assets/usps/postal-store/fnr1a.webp?responsive";
import fnr1b from "@/assets/usps/postal-store/fnr1b.webp?responsive";
import fnr2 from "@/assets/usps/postal-store/fnr2.webp?responsive";
import fnr3 from "@/assets/usps/postal-store/fnr3.webp?responsive";
import fnr4 from "@/assets/usps/postal-store/fnr4.webp?responsive";
import fnr2c from "@/assets/usps/postal-store/fnr2c.webp?responsive";
import fnr2d from "@/assets/usps/postal-store/fnr2d.webp?responsive";
import fnr6b from "@/assets/usps/postal-store/fnr6b.webp?responsive";
import fnr6c from "@/assets/usps/postal-store/fnr6c.webp?responsive";
import fnr6d from "@/assets/usps/postal-store/fnr6d.webp?responsive";
import fnr6d2 from "@/assets/usps/postal-store/fnr6d2.webp?responsive";
import fnr6e from "@/assets/usps/postal-store/fnr6e.webp?responsive";
import fnr6f from "@/assets/usps/postal-store/fnr6f.webp?responsive";
import fnr6g from "@/assets/usps/postal-store/fnr6g.webp?responsive";
import fnr6g2 from "@/assets/usps/postal-store/fnr6g2.webp?responsive";
import fnr6h from "@/assets/usps/postal-store/fnr6h.webp?responsive";
import fnr6i from "@/assets/usps/postal-store/fnr6i.webp?responsive";
import fnr7a from "@/assets/usps/postal-store/fnr7a.webp?responsive";
import fnr7b1 from "@/assets/usps/postal-store/fnr7b1.webp?responsive";
import fnr7b2 from "@/assets/usps/postal-store/fnr7b2.webp?responsive";
import fnr7b3 from "@/assets/usps/postal-store/fnr7b3.webp?responsive";
import fnr8a from "@/assets/usps/postal-store/fnr8a.webp?responsive";
import fnr8b from "@/assets/usps/postal-store/fnr8b.webp?responsive";
import fnr8c from "@/assets/usps/postal-store/fnr8c.webp?responsive";
import finalReport from "@/assets/usps/postal-store/final-report.webp?responsive";

const HERO_ALT = "Isometric illustration of a USPS delivery van coming out of an open cardboard box, on a navy background";

const DOCK = [
  { id: "overview", label: "Overview" },
  { id: "objectives", label: "Objectives" },
  { id: "research", label: "Research" },
  { id: "findings", label: "Findings" },
  { id: "store-issues", label: "Store issues" },
  { id: "checkout", label: "Guest checkout" },
  { id: "subscriptions", label: "Stamp subscription" },
];

const OVERVIEW = gallery("overview", {
  overview: {
    src: overview,
    alt: "Three isometric illustrations on navy: a store inside a laptop, a USPS van coming out of a box, and a USPS van on the road",
  },
  mobile: {
    src: mobile,
    alt: "The Postal Store on three phone screens: category icons and a banner, product sections, and the footer",
    look: "cutout",
  },
  landing: { src: landing, alt: "The Postal Store page on desktop: category icons above a Fresh for Summer stamps banner" },
});

const RESEARCH = gallery("research", {
  illustration: {
    src: surveys,
    alt: "Isometric illustration of a small room where a person holds up a sign asking “Have you used usps.com?” to people at a table",
  },
  surveys1: {
    src: surveys1,
    alt: "Survey results as bar charts: USPS.com accounts, business or personal shipments, business size and international shipments",
  },
  surveys2: {
    src: surveys2,
    alt: "Survey results as bar charts: how often people visit mailing and shipping websites, and what they do there",
  },
  surveys3: {
    src: surveys3,
    alt: "Survey results as bar charts: international shipments, how recently people shipped abroad, their devices and their age",
  },
});

const USERS = gallery("users", {
  groups: {
    src: userGroups,
    alt: "Two photos for the two user groups: a woman putting mail into a mailbox, and a woman at a desk preparing a package",
    look: "cutout",
  },
});

const FINDINGS = gallery("findings", {
  navDesktop: {
    src: fnr1a,
    alt: "The USPS.com homepage on desktop with the Shop menu open, and a callout of the Stamps & Supplies quick tool",
    look: "paper",
  },
  navMobile: {
    src: fnr1b,
    alt: "Two phone screens of USPS.com: the menu with Shop expanded, and the homepage",
    look: "cutout",
  },
  landing: { src: fnr2, alt: "The whole Postal Store landing page" },
  search: {
    src: fnr3,
    alt: "Search results for cards, with the search suggestions circled and the forms and labels in the results circled",
    look: "paper",
  },
  searchIdeas: {
    src: fnr4,
    alt: "Search on other sites: a category menu set to All, autosuggestions marked “in Office Products”, and filters under a search field",
    look: "paper",
  },
  landingIdeas: {
    src: fnr2c,
    alt: "The Postal Store header on a phone with the search field circled, the Saved and Search icons crossed out, and a note that saved items can be accessed from the user’s account",
    look: "paper",
  },
  landingVersions: {
    src: fnr2d,
    alt: "Three versions of the Postal Store landing page on a phone with fewer icons",
    look: "cutout",
  },
});

const ISSUES = gallery("issues", {
  blank: {
    src: fnr6b,
    alt: "A page of stamps ending in two blank spaces, noted: users who miss the pagination below may think these blank spaces signal the end of the available items",
    look: "paper",
  },
  blankFix: {
    src: fnr6c,
    alt: "A page of envelopes with its last two spaces filled, circled, and the Results Per Page menu circled",
  },
  pagination: {
    src: fnr6d,
    alt: "Cards and envelopes results with the pagination circled at the bottom, noted: users need to scroll to the bottom to find the pagination",
    look: "paper",
  },
  paginationFix: {
    src: fnr6d2,
    alt: "Cards and envelopes results with Results Per Page and the pagination circled at the top",
  },
  boxes: {
    src: fnr6e,
    alt: "Three photos of a Priority Mail box from different angles, noted: participants liked them, but this was not enough information",
    look: "paper",
  },
  boxesFix: {
    src: fnr6f,
    alt: "A box drawn as a diagram, and a photo of an open box holding objects",
    look: "paper",
  },
  formats: {
    src: fnr6g,
    alt: "The Priority Mail Medium Flat Rate Box page with the Boxes (1-5) format and the quantity circled",
  },
  formatsFix: {
    src: fnr6g2,
    alt: "The same page with a Single box format and an inline error under the quantity in red",
  },
  free: {
    src: fnr6h,
    alt: "The box’s quick view with $0.00 circled for each format and for the total price",
  },
  freeFix: {
    src: fnr6i,
    alt: "The quick view with Free shown next to $0.00 for each format",
    look: "paper",
  },
});

const CHECKOUT = gallery("checkout", {
  chat: {
    src: fnr7a,
    alt: "Three checkout screens on a phone where the Get Online Assistance, Chat Now button covers the form, and an arrow to a small chat icon",
    look: "paper",
  },
  cart1: {
    src: fnr7b1,
    alt: "Two cart rows before and after an update, noted: there is no visual confirmation when users update the cart, and no safety net to prevent clearing the cart by accident",
    look: "paper",
  },
  cart2: {
    src: fnr7b2,
    alt: "The shopping cart with “Your cart is successfully updated!” and the updated item highlighted, noted: clicking Update makes the page refresh and the message appear",
    look: "paper",
  },
  cart3: {
    src: fnr7b3,
    alt: "The shopping cart behind a dialog asking “Are you sure you would like to empty your cart?”, with Clear Shopping Cart circled",
    look: "paper",
  },
});

const SUBSCRIPTIONS = gallery("subscriptions", {
  find: {
    src: fnr8a,
    alt: "Stamps results with the Stamp Subscriptions filter circled, noted: there is a filter for Stamp Subscriptions, but it is easy to miss amongst everything else",
    look: "paper",
  },
  cost: {
    src: fnr8b,
    alt: "A stamp subscription page with the same $11.00 price circled for every format, and a customer quote: “Is it really only $11.00 for all these options? What’s the point of showing the price individually if they are all the same?”",
    look: "paper",
  },
  costFix: {
    src: fnr8c,
    alt: "A stamp subscription page with a unit price of $11.00, four formats and a total price of $22/month for 6 months",
  },
});

const FINAL = gallery("final", {
  report: {
    src: finalReport,
    alt: "Cover of The Postal Store® & Guest Checkout Usability Test, Findings and Recommendations Report, with the USPS.COM and UserWorks logos",
  },
});

export default function PostalStoreCaseStudy({ project }: { project: PageCaseStudy }) {
  useTitle(project.title);
  const next = nextProjectOf(project.id);

  return (
    <article>
      <StudyHeader
        project={project}
        heroAlt={HERO_ALT}
        lead="The Postal Store gives USPS® customers the convenience of ordering online."
        meta={[
          ["Client", "USPS", "USPS.com"],
          ["My role", "UX Designer"],
          ["Research", "28 usability test sessions", "Remote, with Consumers and Business users across the US"],
          ["Platforms", "Mobile and Desktop"],
          ["Delivered", "Findings and recommendations report", "With recommended designs"],
        ]}
        summary={[
          { label: "Goal", text: "Test the Guest Checkout experience to find customer pain points." },
          {
            label: "Research",
            text: "28 usability test sessions were conducted remotely with Consumers and Business users across the US.",
          },
          { label: "Key finding", text: "Customers struggled to find Stamp Subscriptions." },
        ]}
      />

      {/* ── Overview and highlights ── */}
      <section id="overview" className="section section-alt">
        <div className="container-x">
          <Heading title="Overview" />
          <Reveal delay={0.1}>
            <p className="t-body-lg mt-6 max-w-3xl">
              Customers can order stamps, shipping supplies, and unique items only available from the United States
              Postal Service®
            </p>
          </Reveal>
          <Figure gallery={OVERVIEW} name="overview" sizes={SIZES.full} credit className="mt-10 md:mt-12" />

          <HighlightsBlock
            title="Highlights of the site"
            items={[
              "Enables customers to Shop by Category on the page.",
              "Customers can either use their account or use Guest Checkout.",
              "Customers can subscribe for Stamps.",
              "Free shipping supplies for customers.",
            ]}
            aside={<Figure gallery={OVERVIEW} name="mobile" sizes={SIZES.half} className="mx-auto w-full max-w-[520px]" />}
          >
            <Figure gallery={OVERVIEW} name="landing" sizes={SIZES.full} />
          </HighlightsBlock>
        </div>
      </section>

      <ObjectivesSection
        objectives={[
          "Obtain usability data and feedback on the current Postal Store",
          "Test the Guest Checkout experience to find customer pain points",
          "Test finding specific items, adding items to the Cart, and going through checkout as a Guest",
          "Employ user research methods to achieve a deep understanding of what USPS customer need, want, and prefer",
          "Develop and prioritize design recommendations to optimize improvement and maximize user satisfaction",
          "Recommend design solutions and changes for developer handoff",
        ]}
        process={[
          "Recruit a diverse sample of USPS® customers with a best available mix of age, geographic location, business size and business industry",
          "Prepare testing materials for research, testing and other deliverables",
          "Conduct/Moderate/Observe user interviews to gather both quantitative and qualitative data",
          "Gather feedback from USPS customers on the changes needed to the application",
          "Identify opportunities for improving the Postal Store on USPS.com",
          "Analyze data in order to aid in the prioritization of Store and Guest Checkout issues",
          "Make any necessary recommendations and updates to the application through prototypes",
          "Present findings and recommendation report and deliver prototypes",
          "Communicate design decisions with developers for feasibility and workarounds",
        ]}
      />

      <ResearchSection
        illustration={<Figure gallery={RESEARCH} name="illustration" sizes={SIZES.full} credit />}
        discovery={[
          "Familiarization with the Postal Store site and project timelines",
          "Heuristic evaluation of Postal Store screens and user journey",
          "Stakeholder interviews - USPS Product & Business Owners",
        ]}
        surveys={[
          "Web-based surveys targeted to USPS customers",
          "Recruiting test participants with a good mix according to requirements",
        ]}
        surveyImages={
          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            <Figure gallery={RESEARCH} name="surveys1" sizes={SIZES.third} />
            <Figure gallery={RESEARCH} name="surveys2" sizes={SIZES.third} />
            <Figure gallery={RESEARCH} name="surveys3" sizes={SIZES.third} />
          </div>
        }
        interviews={[
          "Moderated, structured interviews with USPS® customers",
          "Conducted via telephone & web conference",
          "Moderators followed standardized interview guide tailored for each user group",
          "Conducted on both Mobile and Desktop",
        ]}
        session={[
          "Confirm customer's background",
          "Discussion of customers’ use of the online Store, and expectations for shopping",
          "Exploration and discussion of the Guest Checkout process",
          "Obtain user insights on Stamp Subscriptions",
        ]}
      />

      <UserGroupsSection
        lines={[
          "During the Discovery phase, major user groups were identified as Consumers and Business users",
          "A focus on those without a USPS.com® account",
        ]}
        sessions={28}
        sessionsText="usability test sessions were conducted remotely with Consumers and Business users across the US"
        image={<Figure gallery={USERS} name="groups" sizes={SIZES.full} />}
      />

      {/* ── Findings and recommendations ── */}
      <section id="findings" className="section section-alt">
        <div className="container-x">
          <Heading title="Detailed Findings and Recommendations" />
          <div className="mt-12 space-y-12 md:mt-16 md:space-y-16">
            <FindingGroup>
              <Row
                tone="finding"
                label="Finding"
                title="Finding the Store - Navigation"
                points={[
                  "Customers gave an average rating of 5.7 (out of a possible 7)",
                  "Nothing on the USPS.com® homepage specifically mentions “Store”",
                ]}
              >
                <Figure gallery={FINDINGS} name="navDesktop" sizes={SIZES.row} />
                <Figure gallery={FINDINGS} name="navMobile" sizes={SIZES.row} className="mt-6 max-w-[440px]" />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row label="Finding" title="Store Landing Page" points={["Customers liked the content and general appearance"]}>
                <Figure gallery={FINDINGS} name="landing" sizes="(min-width: 768px) 340px, 80vw" className="max-w-[340px]" />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row tone="finding" label="Finding" title="Search Issues" points={["Searching for cards in the Store returned non-card items"]}>
                <Figure gallery={FINDINGS} name="search" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                title="Search Recommendations"
                points={[
                  "Add a category dropdown as shown below which has All, stamps, supplies, gifts, etc. as options",
                  "Search field suggests “in Stamps”, or “in Supplies”, etc. below each autosuggest option",
                ]}
                stack
              >
                <Figure gallery={FINDINGS} name="searchIdeas" sizes={SIZES.full} />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row
                tone="recommendation"
                label="Recommendation"
                title="Landing Page Recommendations"
                points={[
                  "Consider reducing the number of icons to raise the fold and avoid the blank space",
                  "Saved could be moved to the Account pop-up, and Search could have a different design",
                ]}
              >
                <Figure gallery={FINDINGS} name="landingIdeas" sizes={SIZES.row} />
                <Figure gallery={FINDINGS} name="landingVersions" sizes={SIZES.row} className="mt-6" />
              </Row>
            </FindingGroup>
          </div>
        </div>
      </section>

      {/* ── Store issues ── */}
      <section id="store-issues" className="section">
        <div className="container-x">
          <Heading title="Store Issues" />
          <div className="mt-12 space-y-12 md:mt-16 md:space-y-16">
            <FindingGroup>
              <Row
                tone="finding"
                label="Finding"
                title="The two blank spaces at the end of each page of items seemed like wasted space"
                points={[
                  "Customers wondered why these spaces were blank",
                  "Customers missed pagination below the fold as they assumed that the items ended",
                ]}
              >
                <Figure gallery={ISSUES} name="blank" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                title="Consider dynamically filling the last 2 spaces depending on the number of items on the list."
                text={["Note that this will also affect the Per Page dropdown number."]}
              >
                <Figure gallery={ISSUES} name="blankFix" sizes={SIZES.row} />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row
                tone="finding"
                label="Finding"
                title="Pagination was generally not an issue, but could be improved"
                points={[
                  "Having pagination at both the top and the bottom would be beneficial",
                  "Per Page control is rather far from the pagination and could be overlooked",
                ]}
              >
                <Figure gallery={ISSUES} name="pagination" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                title="Consider including the pagination and Results Per Page controls at both top and bottom of the page"
              >
                <Figure gallery={ISSUES} name="paginationFix" sizes={SIZES.row} />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row tone="finding" label="Finding" title="Customers found it difficult to know the size of boxes from the current images.">
                <Figure gallery={ISSUES} name="boxes" sizes={SIZES.row} />
              </Row>
              <Row tone="recommendation" label="Recommendation" title="Consider diagrammatic and / or object images for determining box size">
                <Figure gallery={ISSUES} name="boxesFix" sizes={SIZES.row} />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row
                tone="finding"
                label="Finding"
                title="Available box formats was confusing to customers"
                points={[
                  "“Boxes 1-5” option was confusing - pack of 5, or the boxes were part of a set",
                  "Not all read the highlighted text which mentions “single (1-5),”",
                ]}
              >
                <Figure gallery={ISSUES} name="formats" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                points={[
                  "Consider changing the wording to \"Single Box\"",
                  "Highlight the quantity input box in red with the error right below it - inline error.",
                ]}
              >
                <Figure gallery={ISSUES} name="formatsFix" sizes={SIZES.row} />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row
                tone="finding"
                label="Finding"
                title="Using “$0.00” to indicate “free” is not sufficiently clear"
                points={[
                  "Some customers did not take “$0.00” to mean “free\"",
                  "They felt that price would update once the item was added to their cart along with shipping",
                ]}
              >
                <Figure gallery={ISSUES} name="free" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                title="Consider whether showing “Free” wording for free supplies would be beneficial"
              >
                <Figure gallery={ISSUES} name="freeFix" sizes={SIZES.row} />
              </Row>
            </FindingGroup>
          </div>
        </div>
      </section>

      {/* ── Guest checkout ── */}
      <section id="checkout" className="section section-alt">
        <div className="container-x">
          <Heading title="Guest Checkout" />
          <div className="mt-12 space-y-12 md:mt-16 md:space-y-16">
            <FindingGroup>
              <Row
                tone="finding"
                label="Finding"
                title="On Mobile, the Chat Now option got in people’s way"
                points={[
                  "The Chat Now option was very large on Mobile screens",
                  "It reduced the visible screen space and obscured fields lower in the form",
                ]}
              />
              <Row
                tone="recommendation"
                label="Recommendation"
                points={[
                  "Reduce the size of the Chat Now prompt on Mobile",
                  "Show the chat option with text for a couple of seconds and minimizing it to just an icon",
                ]}
              >
                <Figure gallery={CHECKOUT} name="chat" sizes={SIZES.row} />
              </Row>
            </FindingGroup>

            <FindingGroup>
              <Row
                tone="finding"
                label="Finding"
                title="Editing the cart led to confusion"
                points={["When a customer updates the quantity, there is no visual indicator of a successful update"]}
                stack
              >
                <div className="grid items-start gap-6 md:grid-cols-3 md:gap-5">
                  <Figure gallery={CHECKOUT} name="cart1" sizes={SIZES.third} />
                  <Figure gallery={CHECKOUT} name="cart2" sizes={SIZES.third} />
                  <Figure gallery={CHECKOUT} name="cart3" sizes={SIZES.third} />
                </div>
              </Row>
            </FindingGroup>
          </div>
        </div>
      </section>

      {/* ── Stamp subscription ── */}
      <section id="subscriptions" className="section">
        <div className="container-x">
          <Heading title="Stamp Subscription" />
          <div className="mt-12 space-y-12 md:mt-16 md:space-y-16">
            <FindingGroup>
              <Row
                tone="finding"
                label="Finding"
                title="Customers struggled to find Stamp Subscriptions"
                points={[
                  "Customers tended to look first on the USPS.com® homepage, then in Stamps, and then in Business Supplies",
                  "Part of filter options: Those that looked in Stamps missed the filter for Stamp Subscriptions",
                  "Average rating of 2.7 (out of a possible 7) in terms of how easy it was to locate Stamp Subscriptions",
                ]}
              >
                <Figure gallery={SUBSCRIPTIONS} name="find" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                points={[
                  "Stamp subscriptions should be mentioned or linked to in other parts of the site, such as the \"Shop\" megamenu",
                  "Stamp subscriptions could be shown as an additional list item or advertisement",
                ]}
              />
            </FindingGroup>

            <FindingGroup>
              <Row
                tone="finding"
                label="Finding"
                title="Presentation of the stamp subscription costs was confusing or misleading"
                points={[
                  "Odd that the prices shown are all the same",
                  "The total does not update based on the option selected",
                  "Average rating of 3.4 (out of a possible 7) in terms of how easy it was to understand the formats and costs",
                ]}
              >
                <Figure gallery={SUBSCRIPTIONS} name="cost" sizes={SIZES.row} />
              </Row>
              <Row
                tone="recommendation"
                label="Recommendation"
                title="Potential changes to the cost display according to subscriptions"
              >
                <Figure gallery={SUBSCRIPTIONS} name="costFix" sizes={SIZES.row} />
              </Row>
            </FindingGroup>
          </div>
        </div>
      </section>

      <DeliverySection gallery={FINAL} name="report" />

      <NextProject next={next} />
      <ContactCTA />
      <SectionDock items={DOCK} />
    </article>
  );
}
