import type { AvatarHandle } from "./start";

/*
 * Lets the first-load intro find the avatar once he is ready: it draws him in, then wakes him.
 * Kept apart from the WebGL code, so the page doesn't load that until the avatar starts.
 */

let current: AvatarHandle | null = null;
const waiting = new Set<(avatar: AvatarHandle) => void>();

export function setAvatar(avatar: AvatarHandle | null) {
  current = avatar;
  if (!avatar) return;
  waiting.forEach((fn) => fn(avatar));
  waiting.clear();
}

/** Calls back with the avatar, now or as soon as he is ready. Returns a way to stop waiting. */
export function whenAvatarReady(fn: (avatar: AvatarHandle) => void) {
  if (current) {
    fn(current);
    return () => {};
  }
  waiting.add(fn);
  return () => void waiting.delete(fn);
}
