import { useRef, type ReactNode } from "react";
import { motion, useInView, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Download } from "lucide-react";
import { Ambient, Aurora } from "@/components/Aurora";
import { ButtonAnchor } from "@/components/Button";
import { TechChips } from "@/components/CaseStudyParts";
import { ContactCTA } from "@/components/ContactCTA";
import { Reveal, Stagger, StaggerItem } from "@/components/Reveal";
import { WordsReveal } from "@/components/WordsReveal";
import { pages } from "@/data/pages";
import { useTitle } from "@/hooks/useTitle";
import { EMAIL, LINKEDIN, MAILTO, publicUrl } from "@/lib/site";
import { spring } from "@/lib/motion";

interface Role {
  title: string;
  period: string;
  company: string;
  summary: string;
  highlights?: string[];
}

// The same facts as public/Manu_Resume.pdf, which the page offers as a download: change both together.
const experience: Role[] = [
  {
    title: "Lead Product Designer",
    period: "Oct 2021 – Jan 2026",
    company: "Amazon",
    summary:
      "AI assistants, self-service and mobile experiences, and data platforms at global scale, used by more than 1.5M people in 55+ countries.",
    highlights: [
      "Designed the interaction model for AZA, an AI assistant that orchestrates 17+ expert sub-agents across millions of queries in 60 countries. Its confirmation loops and human-in-the-loop escalation became the org’s template for agentic UX.",
      "Redesigned a high-stakes request workflow with explainable AI: conversational intake with ALICE, and document extraction that people confirm first. Document review time fell by 35–45% and case handling time by 25–30%.",
      "Founded and led Hermes, a 0-to-1 AI sign language interpretation platform for Deaf and Hard-of-Hearing users, from field research to pilots that reached over 90% meeting coverage.",
      "Redesigned a global self-service platform end to end, replacing a legacy third-party system. In the first month it reached 87% self-service adoption and 65K+ profile updates.",
      "Moved a native mobile app from status checking to proactive updates, with push notifications and home-screen tiles. One tile cut related contacts by about 70%.",
      "Unified 5+ builder tools in FPDS, the data platform behind 9,000+ apps, into one experience with shared privacy and data-access patterns.",
      "Extended Stencil, the org’s design system, with WCAG 2.2 AA components and patterns adopted across 10+ AI and enterprise products.",
      "Mentored 10+ designers, and shaped roadmaps through PRFAQs and executive reviews.",
    ],
  },
  {
    title: "User Experience Specialist",
    period: "May 2019 – Oct 2021",
    company: "UserWorks",
    summary: "UX research and design consulting for clients such as USPS.com, BrainScope and MassDOT.",
    highlights: [
      "Led research and redesign recommendations for USPS.com (2.3B+ sessions a year) through accessibility audits, heuristic evaluations, and usability testing.",
      "Delivered interaction models, prototypes, and inclusive design recommendations for healthcare, government, and education clients.",
    ],
  },
  {
    title: "UX Consultant & Product Designer",
    period: "Mar 2016 – Jan 2018",
    company: "Deloitte",
    summary:
      "Led design for Straight2Bank, Standard Chartered’s global B2B banking platform. Reusable patterns and a design system freed up about 4,000 hours of productivity. Facilitated client workshops and design sprints that aligned stakeholders on product vision and roadmap.",
  },
  {
    title: "Senior UX Designer",
    period: "Aug 2011 – Mar 2016",
    company: "Infosys",
    summary:
      "Redesigned Fidelity’s NetBenefits, raising customer engagement by 35% through clearer information architecture and pattern-driven UI. Led eDelivery and a shared component library.",
  },
];

const skills = [
  {
    title: "Product and interaction design",
    body: "Interaction models, information architecture, native mobile and web, prototyping, motion",
  },
  { title: "AI and agentic UX", body: "Multi-agent and conversational UX, human-in-the-loop, explainability, trust" },
  { title: "Vibe coding and AI prototyping", body: "Working prototypes in real code to test interaction concepts early" },
  { title: "Systems and platforms", body: "Design systems and tokens, platform and data UX, multi-surface patterns" },
  { title: "Research and accessibility", body: "Contextual inquiry, usability testing, WCAG 2.2 AA, inclusive design" },
  { title: "Leadership", body: "North-star vision, PRFAQs, executive storytelling, mentoring, critique" },
];

const tools = ["Figma", "Figma Make", "Claude Code", "Cursor", "Sketch", "Adobe CC", "HTML/CSS/JS"];

/** Spec-sheet row: label on the left, content on the right. */
function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="hairline-t relative grid gap-6 pt-8 md:grid-cols-[200px_1fr] md:gap-10 md:pt-10">
      <Reveal>
        <h2 className="t-subtitle md:sticky md:top-28">{title}</h2>
      </Reveal>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function TimelineItem({ role }: { role: Role }) {
  const ref = useRef<HTMLLIElement>(null);
  const reached = useInView(ref, { once: true, margin: "0px 0px -45% 0px" });

  return (
    <li ref={ref} className="relative pl-10">
      <motion.span
        aria-hidden="true"
        className="absolute left-0 top-[0.4em] grid h-[13px] w-[13px] place-items-center rounded-full border border-[var(--hairline-strong)] bg-bg"
        animate={reached ? { scale: [1, 1.35, 1] } : undefined}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <motion.span
          className="h-[7px] w-[7px] rounded-full"
          style={{ background: "linear-gradient(135deg, var(--brand-yellow), var(--brand-red))" }}
          initial={{ scale: 0 }}
          animate={{ scale: reached ? 1 : 0 }}
          transition={spring.snappy}
        />
      </motion.span>
      <Reveal>
        <div className="flex flex-col justify-between gap-1 md:flex-row md:items-baseline md:gap-6">
          <h3 className="text-[1.25rem] font-semibold tracking-[-0.022em]">{role.title}</h3>
          <p className="shrink-0 text-[0.95rem] tabular-nums text-fg-3">{role.period}</p>
        </div>
        <p className="mt-1 font-medium text-fg">{role.company}</p>
        <p className="t-body mt-3">{role.summary}</p>
        {role.highlights && (
          <ul className="mt-4 space-y-2.5">
            {role.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[0.98rem] leading-relaxed text-fg-2">
                <span className="mt-[0.62em] h-1 w-1 shrink-0 rounded-full bg-fg-3" />
                {h}
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </li>
  );
}

/** Experience timeline whose spine fills as you read down it. */
function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.55"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <ol ref={ref} className="relative space-y-12">
      <span aria-hidden="true" className="absolute bottom-2 left-[6px] top-3 w-px bg-[var(--hairline-strong)]" />
      <motion.span
        aria-hidden="true"
        className="absolute bottom-2 left-[6px] top-3 w-px origin-top"
        style={{
          scaleY: fill,
          background: "linear-gradient(var(--brand-yellow), var(--brand-red), var(--brand-green), var(--brand-blue))",
        }}
      />
      {experience.map((role) => (
        <TimelineItem key={role.company + role.period} role={role} />
      ))}
    </ol>
  );
}

export function Component() {
  useTitle(pages["/resume"].title);

  return (
    <>
      <section className="relative overflow-hidden pb-10 pt-40 text-center md:pt-52">
        <Aurora interactive={false} className="opacity-70" />
        <div className="aurora-fade" aria-hidden="true" />
        <div className="container-x relative">
          <WordsReveal as="h1" className="t-headline" text="Resume" />
          <Reveal delay={0.2}>
            <p className="t-lead mx-auto mt-6 max-w-2xl">
              My professional background and experience building human-first products from 0 to 1
            </p>
          </Reveal>
          <Reveal delay={0.32}>
            <ButtonAnchor href={publicUrl("Manu_Resume.pdf")} size="lg" newTab className="group mt-10">
              <Download size={18} className="nudge-down" /> Download PDF
            </ButtonAnchor>
          </Reveal>
        </div>
      </section>

      {/* Clips the glow behind the skills, which runs the full width of the window. */}
      <section className="overflow-x-clip pb-6 pt-16 md:pt-24">
        <div className="container-narrow space-y-16 md:space-y-24">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h2 className="t-title">Manu</h2>
                <p className="t-lead mt-2">Lead Product Designer</p>
              </div>
              <div className="flex flex-col gap-1.5 md:items-end">
                <a href={MAILTO} className="link-underline self-start text-fg md:self-end">
                  {EMAIL}
                </a>
                <a
                  href={LINKEDIN}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group link-chevron self-start md:self-end"
                >
                  LinkedIn <ArrowUpRight size={16} className="nudge-up" />
                </a>
              </div>
            </div>
          </Reveal>

          <Block title="About">
            <Reveal>
              <p className="t-body-lg !text-fg">
                Lead product designer with 14+ years of turning complex, high-stakes systems into simple products people
                trust. At Amazon, I led design for agentic AI, global self-service, and 0-to-1 accessibility products,
                taking work from PRFAQ and north-star vision to shipped, measured outcomes. I’m hands-on, prototyping in
                Figma and in code.
              </p>
            </Reveal>
          </Block>

          <Block title="Experience">
            <Timeline />
          </Block>

          <Block title="Education">
            <Reveal>
              <div className="flex flex-col justify-between gap-1 md:flex-row md:items-baseline md:gap-6">
                <h3 className="text-[1.25rem] font-semibold tracking-[-0.022em]">M.S. Human-Computer Interaction</h3>
                <p className="shrink-0 text-[0.95rem] tabular-nums text-fg-3">2018–2019</p>
              </div>
              <p className="t-body mt-1">University of Maryland, Baltimore County (UMBC)</p>
            </Reveal>
          </Block>

          <div className="relative">
            <div className="pointer-events-none absolute -inset-y-24 left-1/2 w-screen -translate-x-1/2 overflow-hidden">
              <Ambient variant="b" />
            </div>
            <Block title="Skills">
              <Stagger className="grid gap-4 sm:grid-cols-2">
                {skills.map((s) => (
                  <StaggerItem key={s.title} className="glass glass-soft glass-rim rounded-[22px] p-6">
                    <h3 className="font-semibold tracking-[-0.018em] text-fg">{s.title}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-fg-2">{s.body}</p>
                  </StaggerItem>
                ))}
              </Stagger>
            </Block>
          </div>

          <Block title="Tools">
            <TechChips items={tools} />
          </Block>

          <Block title="References">
            <Reveal>
              <p className="t-body-lg">Available upon request</p>
            </Reveal>
          </Block>
        </div>
      </section>

      <ContactCTA />
    </>
  );
}
