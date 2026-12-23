import { EYE_CENTRES, FACE, REST_POSE, VIEW, type AvatarPose } from "./renderer";

/*
 * What the avatar does from moment to moment. He looks at the pointer wherever it goes on the page:
 * the eyes get there first, the head follows, the shoulders come along a little. After five seconds
 * without movement he goes back to resting: facing you, breathing, blinking, glancing around.
 */

const IDLE_AFTER = 5000;
/** How far in front of him the page sits, in CSS pixels. Smaller means bigger turns. */
const DISTANCE = 620;
const rad = (degrees: number) => (degrees * Math.PI) / 180;
const HEAD_ROLL = rad(10);
const LIMIT = { yaw: rad(21), up: rad(13), down: rad(12), gazeX: 12.5, gazeY: 6.5 };

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Eases into a limit instead of hitting it. */
const soft = (v: number, limit: number) => limit * Math.tanh(v / limit);

class Spring {
  value: number;
  velocity = 0;
  target: number;
  private readonly speed: number;
  private readonly damping: number;
  constructor(value: number, speed: number, damping = 1) {
    this.value = value;
    this.target = value;
    this.speed = speed;
    this.damping = damping;
  }
  step(dt: number, speed = this.speed) {
    this.velocity += (speed * speed * (this.target - this.value) - 2 * this.damping * speed * this.velocity) * dt;
    this.value += this.velocity * dt;
  }
}

/** Where the drawing sits on screen. */
export interface Placement {
  left: number;
  top: number;
  scale: number;
}

// The hello, in milliseconds after it starts.
const HELLO = { wave: 420, lower: 2250, end: 3300 };

export class AvatarBehaviour {
  /** Set by the intro while he is being drawn. */
  reveal: AvatarPose["reveal"] = null;
  /** The intro leads his eyes with its own cursor; the visitor's pointer waits its turn. */
  led = false;
  placement: Placement = { left: 0, top: 0, scale: 1 };

  private pointer: { x: number; y: number } | null = null;
  private lastMove = -Infinity;
  private last = 0;
  private born = 0;
  private noticed = false;

  private attention = new Spring(0, 6);
  private yaw = new Spring(0, 8.5, 0.86);
  private pitch = new Spring(0, 8.5, 0.9);
  private roll = new Spring(0, 6, 0.9);
  private gazeX = new Spring(0, 30);
  private gazeY = new Spring(0, 30);
  private turn = new Spring(0, 4.2);
  private lowered = new Spring(1, 9, 0.78);
  private brow = new Spring(0, 11);
  private smile = new Spring(0, 9);

  private helloAt = Infinity;
  private blinkAt = 1600;
  private blinkAgain = false;
  private glance = { from: 0, until: 0, x: 0, y: 0, next: 3800 };

  /** The pointer moved (client coordinates). */
  look(x: number, y: number, now: number) {
    const wasIdle = now - this.lastMove > IDLE_AFTER;
    this.pointer = { x, y };
    this.lastMove = now;
    if (wasIdle && this.noticed && Math.random() < 0.6) this.blinkAt = Math.min(this.blinkAt, now + 60);
    this.noticed = true;
  }

  /** Forget the pointer and go back to resting now. */
  rest() {
    this.lastMove = -Infinity;
  }

  /** Is this point on him (client coordinates)? */
  touches(x: number, y: number) {
    const { left, top, scale } = this.placement;
    const px = (x - left) / scale + VIEW.x;
    const py = (y - top) / scale + VIEW.y;
    const inHead = Math.hypot((px - 745) / 250, (py - 340) / 330) < 1;
    return inHead || (py > 640 && Math.abs(px - 690) < 330 + (py - 640) * 0.35);
  }

  /** Raise a hand, wave, and lower it again. */
  hello(at: number) {
    if (at - this.helloAt < HELLO.end && at > this.helloAt) return;
    this.helloAt = at;
  }

  /** True when nothing needs a full frame rate. */
  get calm() {
    return !this.reveal && this.attention.value < 0.02 && this.lowered.value > 0.998 && Math.abs(this.yaw.velocity) < 0.05;
  }

  update(now: number): AvatarPose {
    if (!this.last) {
      this.last = this.born = now;
      this.blinkAt = now + 1600;
      this.glance.next = now + between(3600, 5200);
    }
    // After a pause (hidden tab, scrolled away) carry on from here instead of catching up.
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    const time = (now - this.born) / 1000;
    const tracking = this.pointer !== null && now - this.lastMove < IDLE_AFTER;
    this.attention.target = tracking ? 1 : 0;

    // Resting: a slow drift, and now and then a glance to one side.
    if (now > this.glance.next && !tracking) {
      const left = Math.random() < 0.62;
      this.glance = {
        from: now,
        until: now + between(900, 1700),
        x: rad(left ? between(-26, -14) : between(10, 20)),
        y: rad(between(-6, 9)),
        next: now + between(5200, 9000),
      };
      if (Math.random() < 0.5) this.blinkAt = now + 40;
    }
    const glancing = now < this.glance.until && !tracking;
    const idleYaw = rad(1.6) * Math.sin(time * 0.62) + rad(0.9) * Math.sin(time * 1.13 + 1) + (glancing ? this.glance.x * 0.45 : 0);
    const idlePitch = rad(0.9) * Math.sin(time * 0.81 + 2) + (glancing ? this.glance.y * 0.4 : 0);

    // Direction to the pointer, seen from his face.
    const { left, top, scale } = this.placement;
    const toYaw = (x: number) => (this.pointer ? Math.atan2(this.pointer.x - (left + (x - VIEW.x) * scale), DISTANCE) : 0);
    const toPitch = (y: number) => (this.pointer ? Math.atan2(this.pointer.y - (top + (y - VIEW.y) * scale), DISTANCE) : 0);
    const a = this.attention.value;
    const lookYaw = toYaw(FACE.x);
    const lookPitch = toPitch(FACE.y);

    const waving = now >= this.helloAt && now < this.helloAt + HELLO.end;
    const hello = waving ? now - this.helloAt : 0;
    const greet = waving ? smooth(0, 300, hello) * (1 - smooth(HELLO.lower - 100, HELLO.end, hello)) : 0;

    // The head takes about 60% of the way; his natural tilt means "left" on screen is slightly up for him.
    const wantYaw = mix(idleYaw, soft(lookYaw * 0.62, LIMIT.yaw), a);
    const wantPitch = mix(idlePitch, lookPitch < 0 ? soft(lookPitch * 0.55, LIMIT.up) : soft(lookPitch * 0.5, LIMIT.down), a);
    const cos = Math.cos(HEAD_ROLL);
    const sin = Math.sin(HEAD_ROLL);
    this.yaw.target = wantYaw * cos + wantPitch * sin;
    this.pitch.target = -wantYaw * sin + wantPitch * cos;
    this.roll.target = rad(0.8) * Math.sin(time * 0.47) + wantYaw * -0.1 - greet * rad(3.2) + greet * rad(1.1) * Math.sin(hello / 210);

    const headSpeed = mix(4.4, 8.5, Math.max(a, greet));
    // Small fixed steps keep the springs steady at any frame rate.
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.attention.step(h, tracking ? 9 : 4);
      this.yaw.step(h, headSpeed);
      this.pitch.step(h, headSpeed);
      this.roll.step(h);
    }

    // Eyes cover whatever the head hasn't reached yet, so they lead and then settle.
    const headScreenYaw = this.yaw.value * cos - this.pitch.value * sin;
    const headScreenPitch = this.yaw.value * sin + this.pitch.value * cos;
    const eyeYaw = mix((glancing ? this.glance.x : 0) - headScreenYaw, lookYaw - headScreenYaw, a);
    const eyePitch = mix((glancing ? this.glance.y : 0) - headScreenPitch, lookPitch - headScreenPitch, a);
    this.gazeX.target = eyeYaw;
    this.gazeY.target = eyePitch;
    const gaze: number[] = [];
    for (let i = 0; i < steps; i++) {
      this.gazeX.step(h);
      this.gazeY.step(h);
    }
    for (const eye of EYE_CENTRES) {
      // Each eye aims for itself, so they turn in a little when the pointer is close.
      const own = this.pointer ? (toYaw(eye.x) - lookYaw) * a : 0;
      const gx = soft(31 * Math.sin(this.gazeX.value + own * 0.8), LIMIT.gazeX);
      const gy = soft(27 * Math.sin(this.gazeY.value), LIMIT.gazeY);
      gaze.push(gx * cos + gy * sin, -gx * sin + gy * cos);
    }

    // Shoulders come along slowly.
    this.turn.target = wantYaw * 0.24;
    // Arm up, then down out of view.
    this.lowered.target = waving && hello < HELLO.lower ? 0 : 1;
    const near = this.pointer ? Math.hypot(this.pointer.x - (left + (FACE.x - VIEW.x) * scale), this.pointer.y - (top + (FACE.y - VIEW.y) * scale)) / scale : 1e4;
    this.brow.target = clamp(-this.pitch.value * 2.6, -0.35, 0.8) + greet * 0.7;
    this.smile.target = greet * 0.9 + a * 0.6 * (1 - smooth(120, 330, near));
    for (let i = 0; i < steps; i++) {
      this.turn.step(h);
      this.lowered.step(h, this.lowered.target === 0 ? 9.5 : 6.6);
      this.brow.step(h);
      this.smile.step(h);
    }

    // The wave itself: three swings from the elbow, with the hand and fingers trailing.
    const swing = waving ? smooth(HELLO.wave, HELLO.wave + 220, hello) * (1 - smooth(HELLO.lower - 260, HELLO.lower + 60, hello)) : 0;
    const phase = ((hello - HELLO.wave) / 1000) * 2 * Math.PI * 1.9;

    return {
      ...REST_POSE,
      yaw: this.yaw.value,
      pitch: this.pitch.value,
      roll: this.roll.value,
      gaze: gaze as AvatarPose["gaze"],
      blink: this.blinks(now, greet),
      lids: soft(27 * Math.sin(this.gazeY.value), LIMIT.gazeY) * 0.55,
      brow: this.brow.value,
      smile: this.smile.value,
      turn: this.turn.value,
      sway: Math.sin(time * 0.55) * 3.5 + this.turn.value * 60,
      breath: 0.5 - 0.5 * Math.cos((time * 2 * Math.PI) / 4.4),
      lowered: clamp(this.lowered.value, -0.06, 1),
      wave: swing * rad(10) * Math.sin(phase),
      hand: swing * rad(8) * Math.sin(phase - 0.7),
      fingers: swing * rad(4) * Math.sin(phase - 1.3),
      light: this.lightFrom(lookYaw, lookPitch, a),
      reveal: this.reveal,
    };
  }

  private lightFrom(yaw: number, pitch: number, a: number): [number, number, number] {
    return [Math.sin(yaw), Math.sin(pitch), a];
  }

  /** A blink every few seconds, sometimes twice in a row, plus a slight squint when he smiles. */
  private blinks(now: number, greet: number): [number, number] {
    const since = now - this.blinkAt;
    let shut = 0;
    if (since >= 0) {
      if (since < 75) shut = smooth(0, 75, since);
      else if (since < 105) shut = 1;
      else if (since < 250) shut = 1 - smooth(105, 250, since);
      else {
        this.blinkAt = this.blinkAgain ? now + 60 : now + between(2300, 5600);
        this.blinkAgain = !this.blinkAgain && Math.random() < 0.18;
      }
    }
    const squint = greet * 0.16 + Math.max(this.smile.value, 0) * 0.06;
    return [Math.max(shut, squint), Math.max(shut, squint)];
  }
}
