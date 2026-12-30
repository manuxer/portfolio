import type { ReactNode } from "react";
import arrow from "@/sandbox/art/arrow.svg";
import blister from "@/sandbox/art/blister.svg";
import boat from "@/sandbox/art/boat.svg";
import chair from "@/sandbox/art/chair.svg";
import curtain from "@/sandbox/art/curtain.svg";
import jacket from "@/sandbox/art/jacket.svg";
import plate from "@/sandbox/art/plate.svg";
import rings from "@/sandbox/art/rings.svg";
import sweater from "@/sandbox/art/sweater.svg";

const pic = (src: string, className: string) => <img src={src} alt="" loading="lazy" decoding="async" className={className} />;

/** One large picture per study, taken from the world of its product. Placed by sandbox/posters.css. */
const ART: Record<string, ReactNode> = {
  tab: <span className="paper" />,
  aloft: pic(arrow, "arrow"),
  dose: pic(blister, "blister"),
  "field-co": pic(sweater, "sweater"),
  forkful: pic(plate, "plate"),
  hearth: <span className="switch" />,
  thread: pic(jacket, "jacket"),
  ferry: (
    <>
      <span className="sun" />
      {pic(boat, "boat")}
      <span className="sea" />
    </>
  ),
  ember: pic(rings, "rings"),
  cinepass: (
    <>
      <span className="light" />
      {pic(curtain, "curtain")}
      {pic(curtain, "curtain curtain-right")}
    </>
  ),
  haven: (
    <>
      <span className="floor" />
      {pic(chair, "chair")}
      <span className="daylight">
        <i />
        <i />
        <i />
        <i />
      </span>
    </>
  ),
};

export function PosterArt({ slug }: { slug: string }) {
  return (
    <div className="art" aria-hidden="true">
      {ART[slug]}
    </div>
  );
}
