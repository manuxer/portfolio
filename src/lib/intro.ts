/*
 * Coordination between the first-load intro (src/intro) and the page.
 *
 * A script in index.html adds `intro-pending` to <html> before the first paint when the intro should
 * play: on the landing page, once per session, and only if the visitor hasn't asked for less motion.
 * The intro then builds the real hero in front of them, so that first hero renders finished, without
 * an entrance of its own.
 */

export const INTRO_PENDING = "intro-pending";
export const INTRO_ACTIVE = "intro-active";
export const INTRO_SESSION_KEY = "manuxer:intro";

const root = typeof document === "undefined" ? null : document.documentElement;

/** Decided once, before the app renders. */
export const introWillPlay = !!root?.classList.contains(INTRO_PENDING);

/** True while the intro covers the page or is building it. */
export function introIsOn() {
  return !!root && (root.classList.contains(INTRO_PENDING) || root.classList.contains(INTRO_ACTIVE));
}

let claimed = false;

/**
 * Called by the intro when it mounts. False if the cover already gave up (slow network), in which
 * case the page is showing and the intro must not play.
 */
export function claimIntro() {
  if (claimed) return true; // React's dev double-mount runs the intro's effect twice
  if (!root?.classList.contains(INTRO_PENDING)) return false;
  claimed = true;
  root.classList.replace(INTRO_PENDING, INTRO_ACTIVE);
  return true;
}

/** Hands the page over to the visitor. */
export function endIntro() {
  root?.classList.remove(INTRO_PENDING, INTRO_ACTIVE);
}

/** True for the first hero after loading, which the intro stages. Later visits to Home use the hero's own entrance. */
let staged = introWillPlay;
export const heroIsStaged = () => staged;
export function markHeroShown() {
  staged = false;
}
