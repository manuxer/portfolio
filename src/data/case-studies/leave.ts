import hero from "@/assets/leave/hero.webp?responsive";
import LeaveCaseStudy from "@/components/LeaveCaseStudy";
import type { PageCaseStudy } from "../types";

const leave: PageCaseStudy = {
  kind: "page",
  id: 12,
  title: "AI-assisted leave, from request to resolution",
  hero,
  Page: LeaveCaseStudy,
};

export default leave;
