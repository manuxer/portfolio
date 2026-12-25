/**
 * Image groups for the USPS studies' pages (see UspsParts): each group is what the lightbox
 * pages through, and its images are looked up by name.
 */
import type { LightboxItem } from "@/components/lightbox-context";
import userBusiness from "@/assets/usps/user-business.webp?responsive";
import userConsumer from "@/assets/usps/user-consumer.webp?responsive";

/** An image on the page: everything the lightbox needs except its key. */
export type Shot = Omit<LightboxItem, "key">;

/** The images of one part of the page, which the lightbox pages through, and each one's index by name. */
export interface Gallery<K extends string> {
  items: LightboxItem[];
  index: Record<K, number>;
}

export function gallery<K extends string>(id: string, shots: Record<K, Shot>): Gallery<K> {
  const names = Object.keys(shots) as K[];
  return {
    items: names.map((name) => ({ key: `${id}-${name}`, ...shots[name] })),
    index: Object.fromEntries(names.map((name, i) => [name, i])) as Record<K, number>,
  };
}

/** Image widths for the USPS pages' layouts, from the 1200px container less its padding. */
export const SIZES = {
  full: "(min-width: 1200px) 1112px, 92vw",
  /** The image column beside a finding or a step. */
  row: "(min-width: 1200px) 640px, (min-width: 768px) 56vw, 92vw",
  half: "(min-width: 1200px) 540px, (min-width: 768px) 46vw, 92vw",
  /** Two side by side at every width. */
  pair: "(min-width: 1200px) 544px, 45vw",
  third: "(min-width: 1200px) 350px, (min-width: 768px) 30vw, 92vw",
  phone: "(min-width: 768px) 220px, 30vw",
};

/** One photo for each user group, shown on both pages. */
export const USERS = gallery("users", {
  consumer: { src: userConsumer, alt: "A woman putting mail into a mailbox" },
  business: { src: userBusiness, alt: "A woman at a desk preparing a package" },
});
