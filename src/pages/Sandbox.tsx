import { useEffect } from "react";
import { Aurora } from "@/components/Aurora";
import { ContactCTA } from "@/components/ContactCTA";
import { PhonePlayer } from "@/components/PhonePlayer";
import { PosterArt } from "@/components/PosterArt";
import { Reveal } from "@/components/Reveal";
import { WordsReveal } from "@/components/WordsReveal";
import { pages } from "@/data/pages";
import { sandbox, type SandboxStudy } from "@/data/sandbox";
import { useTitle } from "@/hooks/useTitle";
import { cn } from "@/lib/cn";
import "@/sandbox/posters.css";

const label = "text-[1.0625rem] font-semibold text-fg";

function Brief({ study }: { study: SandboxStudy }) {
  return (
    <div className="container-x grid gap-x-16 gap-y-9 pt-10 md:grid-cols-[5fr_7fr] md:pt-12">
      <div className="space-y-8">
        <div>
          <h3 className={label}>User pain point</h3>
          <p className="t-body mt-2">{study.pain}</p>
        </div>
        <div>
          <h3 className={label}>Business case</h3>
          <p className="t-body mt-2">{study.business}</p>
        </div>
      </div>
      <div className="space-y-8">
        <div>
          <h3 className={label}>Key design decisions</h3>
          <ol className="mt-3 space-y-3">
            {study.decisions.map((d, i) => (
              <li key={i} className="grid grid-cols-[1.6rem_1fr] leading-relaxed text-fg">
                <span aria-hidden="true" className="font-semibold text-fg-3">
                  {i + 1}
                </span>
                {d}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className={label}>What I’d measure</h3>
          <ul className="t-body mt-2">
            {study.measure.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Study({ study, flip }: { study: SandboxStudy; flip: boolean }) {
  return (
    <section
      id={study.slug}
      data-study={study.slug}
      aria-label={`${study.name}, ${study.domain}`}
      className={cn("study", flip && "flip")}
    >
      <Reveal blur={false}>
        <div className="poster">
          <PosterArt slug={study.slug} />
          <div className="poster-title">
            <p className="poster-name">
              <strong>{study.name}</strong>
              {study.domain}
            </p>
            <h2>{study.headline}</h2>
          </div>
          <PhonePlayer file={study.file} label={study.name} screen={study.screen} steps={study.flow} />
        </div>
      </Reveal>
      <Reveal>
        <Brief study={study} />
      </Reveal>
    </section>
  );
}

/**
 * For a direct link to one study. The posters above it change height a little as their typefaces arrive,
 * so once those are in, line the study up again, unless the visitor has already moved on.
 */
function useSettleOnLinkedStudy() {
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    const moved = new AbortController();
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
      window.addEventListener(type, () => moved.abort(), { signal: moved.signal, passive: true });
    void document.fonts.ready.then(() => {
      if (!moved.signal.aborted) target.scrollIntoView({ behavior: "instant" });
    });
    return () => moved.abort();
  }, []);
}

export function Component() {
  useTitle(pages["/sandbox"].title);
  useSettleOnLinkedStudy();

  return (
    <>
      <section className="relative overflow-hidden pb-16 pt-40 md:pb-20 md:pt-52">
        <Aurora interactive={false} className="opacity-70" />
        <div className="aurora-fade" aria-hidden="true" />
        <div className="container-x relative text-center">
          <WordsReveal as="h1" className="t-headline" text="Sandbox" />
          <Reveal delay={0.2}>
            <p className="t-lead mx-auto mt-6 max-w-2xl">
              Small design experiments across different industries. Each one pairs a short brief with a prototype that
              plays the whole flow.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <nav aria-label="Experiments" className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-2">
              {sandbox.map((s) => (
                <a key={s.slug} href={`#${s.slug}`} className="chip glass glass-soft specular text-[0.9rem]">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.accent }} aria-hidden="true" />
                  {s.name}
                </a>
              ))}
            </nav>
          </Reveal>
        </div>
      </section>

      <div className="space-y-24 pb-10 md:space-y-36">
        {sandbox.map((study, i) => (
          <Study key={study.slug} study={study} flip={i % 2 === 1} />
        ))}
      </div>

      <ContactCTA />
    </>
  );
}
