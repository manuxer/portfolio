import hero from "@/assets/usps/po-locator/po-banner.webp?responsive";
import PoLocatorCaseStudy from "@/components/PoLocatorCaseStudy";
import type { PageCaseStudy } from "../types";

const poLocator: PageCaseStudy = {
  kind: "page",
  id: 12,
  title: "PO Locator - Find USPS® Locations",
  hero,
  Page: PoLocatorCaseStudy,
};

export default poLocator;
