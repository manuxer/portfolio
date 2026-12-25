import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Lock } from "lucide-react";
import { CaseHero, MetaCard, NextProject } from "@/components/CaseStudyParts";
import { CaseStoryView } from "@/components/CaseStory";
import { ContactCTA } from "@/components/ContactCTA";
import { Gallery } from "@/components/Gallery";
import { Img } from "@/components/Img";
import { Reveal } from "@/components/Reveal";
import { WordsReveal } from "@/components/WordsReveal";
import { loadProject, nextProjectOf } from "@/data/projects";
import type { LegacyProject, SubProject } from "@/data/types";
import { useTitle } from "@/hooks/useTitle";
import { cn } from "@/lib/cn";
import { HERO_SIZES, preloadImage } from "@/lib/image";
import { spring } from "@/lib/motion";
import { MAILTO } from "@/lib/site";
import NotFound from "@/pages/NotFound";

export async function loader({ params }: LoaderFunctionArgs) {
  const id = Number(params.id);
  const project = Number.isInteger(id) ? await loadProject(id) : null;
  // Give the hero a moment to decode so the shared-element morph lands on a
  // real frame; never hold navigation hostage to a slow network.
  if (project) await Promise.race([preloadImage(project.hero, HERO_SIZES), new Promise((r) => setTimeout(r, 600))]);
  return project;
}

export function Component() {
  const project = useLoaderData<typeof loader>();
  if (!project) return <NotFound />;
  if (project.kind === "story") return <CaseStoryView key={project.id} project={project} />;
  if (project.kind === "page") return <project.Page key={project.id} project={project} />;
  return <LegacyView key={project.id} project={project} />;
}

/* ───────────────────────── older projects ───────────────────────── */

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed text-fg-2">
          <span className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-blue)]" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <Reveal>
      <h2 className="t-title">{children}</h2>
    </Reveal>
  );
}

/**
 * The older projects: the same opening as the newer case studies (picture, then category, title, lead
 * and facts), followed by whichever parts the project has.
 */
function LegacyView({ project }: { project: LegacyProject }) {
  useTitle(project.title);
  const next = nextProjectOf(project.id);
  const [locked, setLocked] = useState<SubProject | null>(null);
  const { overview, methodology, tools, subProjects, gallery, figmaEmbed } = project;

  const story = [
    ["Challenge", project.challenge],
    ["Solution", project.solution],
    ["Outcome", project.outcome],
  ].filter((part): part is [string, string] => part[1] !== undefined);
  const lists = [
    ["Methodology", methodology],
    ["Tools and technologies", tools],
  ].filter((part): part is [string, string[]] => part[1] !== undefined);

  const sections: Array<{ id: string; body: ReactNode }> = [];
  if (project.isNDA)
    sections.push({
      id: "nda",
      body: (
        <Reveal>
          <div className="glass glass-rim flex items-start gap-4 rounded-[22px] p-6">
            <Lock size={18} className="mt-0.5 shrink-0 text-fg-2" />
            <p className="text-[0.97rem] font-medium text-fg">
              This project is under NDA. Details are limited to protect confidential information.
            </p>
          </div>
        </Reveal>
      ),
    });
  if (overview && (story.length > 0 || figmaEmbed))
    sections.push({
      id: "overview",
      body: (
        <>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <SectionTitle>Overview</SectionTitle>
              <Reveal delay={0.08}>
                <p className="t-body-lg mt-6">{overview}</p>
              </Reveal>
            </div>
            <div className="space-y-10">
              {story.map(([title, text]) => (
                <Reveal key={title}>
                  <h3 className="t-subtitle">{title}</h3>
                  <p className="t-body mt-3">{text}</p>
                </Reveal>
              ))}
            </div>
          </div>
          {figmaEmbed && (
            <Reveal className="mt-12 md:mt-16" blur={false}>
              <div className="media-frame aspect-video">
                <iframe
                  src={figmaEmbed}
                  title={`${project.title} presentation`}
                  className="absolute inset-0 h-full w-full"
                  loading="lazy"
                  allowFullScreen
                />
              </div>
            </Reveal>
          )}
        </>
      ),
    });
  if (lists.length > 0)
    sections.push({
      id: "methods",
      body: (
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          {lists.map(([title, items]) => (
            <Reveal key={title}>
              <h2 className="t-subtitle">{title}</h2>
              <div className="mt-5">
                <BulletList items={items} />
              </div>
            </Reveal>
          ))}
        </div>
      ),
    });
  if (subProjects)
    sections.push({
      id: "related",
      body: (
        <>
          <SectionTitle>Related projects</SectionTitle>
          <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-2 md:gap-8">
            {subProjects.map((sub) => (
              <SubProjectCard key={sub.title} sub={sub} onLocked={() => setLocked(sub)} />
            ))}
          </div>
        </>
      ),
    });
  if (gallery)
    sections.push({
      id: "gallery",
      body: (
        <>
          <SectionTitle>{gallery.title}</SectionTitle>
          {/* With nothing else to tell, the overview introduces the pictures. */}
          {overview && story.length === 0 && (
            <Reveal delay={0.08}>
              <p className="t-body-lg mt-6 max-w-3xl">{overview}</p>
            </Reveal>
          )}
          <Gallery id="gallery" images={gallery.images} layout={gallery.layout} className="mt-10 md:mt-14" />
        </>
      ),
    });

  return (
    <article>
      <CaseHero id={project.id} image={project.hero} alt={project.heroAlt} logo={project.logo} />

      <section className="pb-20 pt-14 md:pb-28 md:pt-20">
        <div className="container-x grid gap-10 lg:grid-cols-3 lg:gap-16">
          <div className="lg:col-span-2">
            <Reveal>
              <p className="t-eyebrow">{project.category}</p>
            </Reveal>
            <WordsReveal as="h1" text={project.title} className="t-headline mt-4" delay={0.05} stagger={0.05} />
            <Reveal delay={0.25}>
              <p className="t-lead mt-6 max-w-2xl">{project.description}</p>
            </Reveal>
          </div>
          <Reveal delay={0.2} blur={false}>
            <MetaCard
              items={[
                ["Company", project.client],
                ["Timeline", project.duration],
                ["Year", project.year],
                ["My role", project.role],
              ]}
            />
          </Reveal>
        </div>
      </section>

      {sections.map(({ id, body }, i) => (
        <section key={id} id={id} className={cn("section", i % 2 === 0 && "section-alt")}>
          <div className="container-x">{body}</div>
        </section>
      ))}

      <NextProject next={next} />
      <ContactCTA />
      <LockedDialog project={locked} onClose={() => setLocked(null)} />
    </article>
  );
}

function SubProjectCard({ sub, onLocked }: { sub: SubProject; onLocked: () => void }) {
  const body = (
    <>
      <div className="relative aspect-[16/9] overflow-hidden">
        <Img
          src={sub.image}
          alt=""
          sizes="(min-width: 1200px) 540px, (min-width: 768px) 46vw, 92vw"
          className="h-full w-full object-cover transition-transform duration-1000 ease-[var(--ease-out)] group-hover:scale-[1.04]"
        />
        {sub.isPasswordProtected && (
          <span className="glass glass-soft absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-fg">
            <Lock size={12} strokeWidth={2.4} /> Password protected
          </span>
        )}
      </div>
      <div className="p-6 text-left md:p-7">
        <h3 className="text-[1.15rem] font-semibold tracking-[-0.02em] text-fg">{sub.title}</h3>
        <p className="t-body mt-2">{sub.description}</p>
        {sub.projectId !== undefined && (
          <span className="link-chevron mt-3">
            View case study <ChevronRight size={17} strokeWidth={2.2} className="nudge-x" />
          </span>
        )}
      </div>
    </>
  );

  const lift =
    "surface-card group block overflow-hidden transition-[box-shadow,transform] duration-500 ease-[var(--ease-spring)] hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)] active:scale-[0.98]";

  if (sub.projectId !== undefined) {
    return (
      <Link to={`/projects/${sub.projectId}`} viewTransition className={lift}>
        {body}
      </Link>
    );
  }
  return sub.isPasswordProtected ? (
    <button type="button" onClick={onLocked} className={lift}>
      {body}
    </button>
  ) : (
    <div className="surface-card group overflow-hidden">{body}</div>
  );
}

/** The original gate had no destination to unlock, so this offers an honest path: ask for access. */
function LockedDialog({ project, onClose }: { project: SubProject | null; onClose: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[90] grid place-items-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="locked-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close"
            className="absolute inset-0 bg-black/25 backdrop-blur-[6px] dark:bg-black/50"
            onClick={onClose}
          />
          <motion.div
            className="glass glass-strong glass-rim relative w-full max-w-md rounded-[32px] p-8"
            initial={{ opacity: 0, scale: 0.92, y: 16, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            exit={{ opacity: 0, scale: 0.96, y: 8, filter: "blur(4px)" }}
            transition={spring.smooth}
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-fg text-bg dark:bg-surface dark:text-fg dark:shadow-[inset_0_0_0_1px_var(--hairline-strong)]">
              <Lock size={20} />
            </span>
            <h2 id="locked-title" className="t-subtitle mt-5">
              Protected project
            </h2>
            <p className="t-body mt-2">
              {project.title} is password protected. Get in touch and I’ll share access.
            </p>
            <div className="mt-8 flex justify-end gap-2">
              <button ref={cancelRef} type="button" onClick={onClose} className="btn btn-sm btn-glass glass glass-soft">
                Cancel
              </button>
              <a href={`${MAILTO}?subject=${encodeURIComponent(`Access request: ${project.title}`)}`} className="btn btn-sm btn-primary">
                Request access
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
