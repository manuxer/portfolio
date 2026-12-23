import { ATLAS, CELL_DATA, DEPTH, DEPTH_DATA, EYES, LAYERS, SOURCE } from "./data";

/*
 * Draws the avatar with WebGL. Each layer of the render (torso, resting sleeve, raised arm, hand,
 * head) is a grid of points with real depth, so turning the head moves the nose more than the ears.
 * At rest the picture is the original render, pixel for pixel; everything else is a pose on top.
 */

export interface AvatarPose {
  /** Head turn in radians: right, down, and tilt clockwise, seen from the front. */
  yaw: number;
  pitch: number;
  roll: number;
  /** How far each iris moves from the centre, in render pixels: left eye x, y, right eye x, y. */
  gaze: [number, number, number, number];
  /** 0 open to 1 closed, for each eye. */
  blink: [number, number];
  /** Upper lids following the gaze, in pixels (down is positive). */
  lids: number;
  brow: number;
  smile: number;
  /** Upper body: turn in radians, sideways sway in pixels, breath 0 to 1. */
  turn: number;
  sway: number;
  breath: number;
  /** 0 raised, 1 lowered out of view. */
  lowered: number;
  /** Forearm, hand and finger angles while waving, in radians. */
  wave: number;
  hand: number;
  fingers: number;
  /** Direction of the soft light that follows the pointer, and how strong it is. */
  light: [number, number, number];
  /** While the intro draws him: how far down the lines, the clay and the colour have come (0 to 1). */
  reveal: [number, number, number] | null;
}

export const REST_POSE: AvatarPose = {
  yaw: 0,
  pitch: 0,
  roll: 0,
  gaze: [0, 0, 0, 0],
  blink: [0, 0],
  lids: 0,
  brow: 0,
  smile: 0,
  turn: 0,
  sway: 0,
  breath: 0,
  lowered: 1,
  wave: 0,
  hand: 0,
  fingers: 0,
  light: [0, 0, 0],
  reveal: null,
};

/** The part of the render the canvas shows, with room for a wide wave and a tilted head. */
export const VIEW = { x: -110, y: -40, width: SOURCE.width + 126, height: SOURCE.height + 40 } as const;
/** Between the eyes, in render pixels: where he looks from. */
export const FACE = { x: 748, y: 330 } as const;
export const EYE_CENTRES = EYES.map((e) => ({ x: e.iris[0], y: e.iris[1] }));
/** The head's natural tilt in the render; it turns around its own upright axis. */
const HEAD_ROLL = (10 * Math.PI) / 180;

type LayerName = keyof typeof LAYERS;
const ORDER: LayerName[] = ["torso", "sleeve", "arm", "hand", "head"];
const LAYER_ID: Record<LayerName, number> = { torso: 0, sleeve: 1, arm: 2, hand: 3, head: 4 };
const PICTURE = 0;
const RIM = 1;
const ERASE = 2;

const f = (n: number) => (Number.isInteger(n) ? `${n}.` : `${n}`);
const floats = (name: string, values: number[]) =>
  `const float ${name}[${values.length}] = float[${values.length}](${values.map(f).join(", ")});`;
const vec4s = (name: string, values: number[][]) =>
  `const vec4 ${name}[${values.length}] = vec4[${values.length}](${values.map((v) => `vec4(${v.map(f).join(", ")})`).join(", ")});`;

const VERTEX = `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
uniform int uLayer;
uniform vec4 uView;
uniform vec3 uBody;
uniform vec4 uArm;
uniform mat3 uHead;
uniform vec3 uHeadMove;
uniform vec2 uFace;
out vec2 vSrc;
out vec3 vNormal;
out vec3 vRestNormal;
out float vDepth;
out float vFade;

const vec3 PIVOT = vec3(716., 480., -118.);
const float CAMERA = 2600.;
const vec2 ELBOW = vec2(168., 1110.);

vec2 spin(vec2 p, vec2 at, float a) {
  float s = sin(a), c = cos(a);
  vec2 d = p - at;
  return at + vec2(d.x * c - d.y * s, d.x * s + d.y * c);
}

float bump(vec2 p, vec2 at, vec2 size) {
  vec2 d = (p - at) / size;
  return exp(-dot(d, d));
}

// Forearm and hand sink out of view together, tilting in towards the body.
vec2 lower(vec2 p, float low) {
  vec2 at = vec2(165., 840.);
  p = at + (p - at) * (1. + .07 * sin(3.1416 * clamp(low, 0., 1.)));
  return spin(p, at, .34 * low) + vec2(150. * low, 915. * low);
}

// Breathing, swaying and turning. The bottom edge stays put, below the fold.
vec3 body(vec3 p) {
  float h = clamp((1284. - p.y) / 640., 0., 1.);
  float up = h * h * (3. - 2. * h);
  p.x += (p.z + 90.) * sin(uBody.x) * (.35 + .65 * up);
  p.x += uBody.y * up;
  p.x += (p.x - 690.) * uBody.z * .007 * bump(p.xy, vec2(690., 900.), vec2(900., 260.));
  p.y -= uBody.z * 5. * up;
  return p;
}

void main() {
  vec3 p = aPosition;
  vec3 n = aNormal;
  vSrc = p.xy;
  vFade = 1.;
  float low = uArm.x;

  if (uLayer == 4) {
    // Brows and the corners of the smile.
    p.y -= uFace.x * 7. * (bump(p.xy, vec2(690., 256.), vec2(62., 20.)) + bump(p.xy, vec2(852., 286.), vec2(58., 20.)));
    float cheeks = bump(p.xy, vec2(652., 446.), vec2(44., 36.)) - bump(p.xy, vec2(820., 482.), vec2(40., 36.));
    p.x -= uFace.y * 4. * cheeks;
    p.y -= uFace.y * 5. * abs(cheeks);
    p = uHead * (p - PIVOT) + PIVOT + uHeadMove;
    n = uHead * n;
    p = p + (body(vec3(PIVOT.xy + vec2(0., 110.), PIVOT.z)) - vec3(PIVOT.xy + vec2(0., 110.), PIVOT.z));
  } else {
    if (uLayer == 2) {
      // Raised sleeve: the forearm waves while the shoulder stays put.
      float fore = smoothstep(1130., 950., p.y) * smoothstep(320., 240., p.x);
      p.xy = spin(p.xy, ELBOW, uArm.y * fore);
      p.xy = mix(lower(p.xy, low), p.xy, smoothstep(235., 400., aPosition.x) * smoothstep(1190., 1000., aPosition.y));
      vFade = 1. - smoothstep(.04, .2, low) * smoothstep(225., 300., aPosition.x);
    } else if (uLayer == 3) {
      p.xy = spin(p.xy, vec2(170., 806.), uArm.z * smoothstep(840., 730., aPosition.y));
      p.xy = spin(p.xy, vec2(165., 640.), uArm.w * smoothstep(690., 420., aPosition.y));
      p.xy = lower(spin(p.xy, ELBOW, uArm.y), low);
    }
    p = body(p);
  }

  // Perspective that leaves the resting picture untouched.
  float s = (CAMERA - aPosition.z) / (CAMERA - p.z);
  p.xy = vec2(700., 520.) + (p.xy - vec2(700., 520.)) * s;
  vNormal = n;
  vRestNormal = aNormal;
  vDepth = aPosition.z;
  vec2 q = (p.xy - uView.xy) / uView.zw;
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., -p.z / 1000., 1.);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
in vec2 vSrc;
in vec3 vNormal;
in vec3 vRestNormal;
in float vDepth;
in float vFade;
uniform sampler2D uPicture;
uniform int uLayer;
uniform int uPass;
uniform vec2 uOffset;
uniform vec4 uGaze;
uniform vec3 uLids;
uniform vec3 uLight;
uniform vec4 uReveal;
uniform vec4 uArm;
uniform float uPixel;
uniform vec3 uInk;
out vec4 outColor;

const vec2 ATLAS = vec2(${f(ATLAS.width)}, ${f(ATLAS.height)});
const vec3 KEY = vec3(-.451, -.551, .702);
${vec4s("AXIS", EYES.map((e) => [...e.origin, ...e.axis]))}
${vec4s("IRIS", EYES.map((e) => [...e.iris, 0]))}
${vec4s("GLINT", EYES.map((e) => [...e.glint]))}
${vec4s("GLINT2", EYES.map((e) => [...e.glint2]))}
${vec4s("WHITE", EYES.map((e) => [e.white[0], e.white[1], e.white[2], e.white[3]]))}
${vec4s("SPRITE", EYES.map((e) => [...e.sprite]))}
${floats("SPAN", EYES.map((e) => e.length))}
${floats("UPPER", EYES.flatMap((e) => [...e.upper]))}
${floats("LOWER", EYES.flatMap((e) => [...e.lower]))}
${floats("FOLD", EYES.flatMap((e) => [...e.fold]))}

vec4 picture(vec2 src) {
  return textureGrad(uPicture, (src + uOffset) / ATLAS, dFdx(vSrc) * .7 / ATLAS, dFdy(vSrc) * .7 / ATLAS);
}
vec4 atlas(vec2 at, float shrink) {
  return textureGrad(uPicture, at / ATLAS, dFdx(vSrc) * shrink / ATLAS, dFdy(vSrc) * shrink / ATLAS);
}

// Lids move over the eye: the lash line travels with the edge, the fold mostly stays, and the
// skin between them unrolls. Below the edge sit the white, the iris and its reflections.
vec3 eyes(vec2 p, vec3 colour) {
  for (int i = 0; i < 2; i++) {
    vec2 axis = AXIS[i].zw, down = vec2(-axis.y, axis.x), d = p - AXIS[i].xy;
    float along = dot(d, axis), t = dot(d, down), span = SPAN[i];
    if (along < -1. || along > span + 1. || t < -64. || t > 30.) continue;
    float k = clamp(along / span, 0., 1.), ends = k * (1. - k);
    int o = i * 5, q = i * 4;
    float upper = ends * (UPPER[o] + k * (UPPER[o + 1] + k * (UPPER[o + 2] + k * (UPPER[o + 3] + k * UPPER[o + 4]))));
    float lower = ends * (LOWER[o] + k * (LOWER[o + 1] + k * (LOWER[o + 2] + k * (LOWER[o + 3] + k * LOWER[o + 4]))));
    float fold = FOLD[q] + k * (FOLD[q + 1] + k * (FOLD[q + 2] + k * FOLD[q + 3]));
    float shut = i == 0 ? uLids.x : uLids.y;
    float move = shut * (lower + .6 - upper) + (1. - shut) * uLids.z * 4. * ends;
    float edge = upper + move, e = edge - t;
    vec3 skin = colour;
    if (e > 0. && abs(move) > .01) {
      float lash = min(4.6, fold * .5), crease = fold - 2., top = fold + 15.;
      float creaseTo = max(crease + .9 * move, lash + .6), topTo = top + move;
      float from = e < lash ? e : e < creaseTo ? lash + (e - lash) * (crease - lash) / (creaseTo - lash)
        : e < topTo ? crease + (e - creaseTo) * (top - crease) / max(topTo - creaseTo, .5) : e - move;
      from += clamp(move * .25, 0., .9) * (1. - smoothstep(0., 6., from));
      skin = picture(AXIS[i].xy + axis * along + down * (upper - from)).rgb;
      float unrolled = smoothstep(3., 12., move) * smoothstep(lash * .7, lash + 2.5, e) * (1. - smoothstep(creaseTo - 2., creaseTo + 3., e));
      if (unrolled > 0.) {
        vec3 lid = vec3(0.);
        for (int j = -3; j <= 3; j++) {
          float kk = clamp(k + float(j) * .055, .14, .86), ee = kk * (1. - kk);
          float uu = ee * (UPPER[o] + kk * (UPPER[o + 1] + kk * (UPPER[o + 2] + kk * (UPPER[o + 3] + kk * UPPER[o + 4]))));
          float ff = FOLD[q] + kk * (FOLD[q + 1] + kk * (FOLD[q + 2] + kk * FOLD[q + 3]));
          lid += picture(AXIS[i].xy + axis * kk * span + down * (uu - ff * .62)).rgb;
        }
        float h = clamp((e - lash) / max(creaseTo - lash, 1.), 0., 1.);
        skin = mix(skin, lid / 7. * vec3(1.17, 1.1, 1.02) * (.84 + .3 * h * (1.7 - h)), unrolled);
      }
    }
    float soft = .55 * max(1., uPixel);
    float open = smoothstep(-soft, soft, t - edge) * smoothstep(-soft, soft, lower - t) * step(0., along) * step(along, span);
    if (open > 0.) {
      float under = t - edge;
      vec2 gaze = i == 0 ? uGaze.xy : uGaze.zw;
      vec3 ball = atlas(WHITE[i].zw + p - WHITE[i].xy, .7).rgb;
      ball *= 1. - clamp(move / 7., 0., 1.) * .3 * (1. - smoothstep(0., 9., under));
      vec2 r = p - IRIS[i].xy - gaze;
      vec2 turned = r / (1. - .5 * (gaze * gaze) / 900.);
      if (max(abs(turned.x), abs(turned.y)) < 22.) {
        vec4 iris = atlas(SPRITE[i].xy + SPRITE[i].zw * .5 + turned * 2., 1.4);
        vec3 lit = iris.rgb / max(iris.a, .01) * (.1 + .9 * smoothstep(2.5, 11., under));
        ball = mix(ball, lit, iris.a);
      }
      vec2 g = (p - GLINT[i].xy - gaze * .45) / GLINT[i].zw;
      vec2 h = (p - GLINT2[i].xy - gaze * .45) / GLINT2[i].zw;
      ball = mix(ball, vec3(.46, .46, .56), .3 * (1. - smoothstep(.1, 1.15, length(h))));
      ball = mix(ball, vec3(1.), 1. - smoothstep(.72, 1.18, length(g)));
      skin = mix(skin, ball, open);
    }
    return skin;
  }
  return colour;
}

float luma(vec3 c) { return dot(c, vec3(.299, .587, .114)); }

void main() {
  // Below the fold the sweater mirrors itself, so no movement shows where the picture ends.
  vec2 p = vec2(vSrc.x, ${f(SOURCE.height - 0.5)} - abs(vSrc.y - ${f(SOURCE.height - 0.5)}));
  float keep = vFade;
  // While the arm is raised, the resting sleeve behind it stops at the elbow.
  if (uLayer == 1) keep *= 1. - smoothstep(-10., 0., length(p - vec2(352., 792.)) - mix(300., 900., smoothstep(.0, .14, uArm.x)));

  if (uPass == 1) {
    // A hairline of light around him, so the black sweater holds its shape on black.
    // Only the edge matters; the layer itself covers the rest.
    if (picture(p).a > .995) discard;
    float a = 0., r = 1.3 * uPixel;
    for (int i = 0; i < 8; i++) {
      float w = float(i) * .7854;
      a += picture(p + vec2(cos(w), sin(w)) * r).a;
    }
    a = min(a / 5., 1.) * .55 * keep;
    if (a < .004) discard;
    outColor = vec4(a);
    return;
  }

  vec4 texel = picture(p);
  float alpha = texel.a * keep;
  if (alpha < .004) discard;
  float y = (vSrc.y + 40.) / 1324. + (p.x - 700.) * .00006;
  if (uPass == 2) {
    // Clears what this layer hides, so the line drawing has no lines showing through.
    outColor = vec4(alpha * step(y, uReveal.x) * step(uReveal.y, y));
    return;
  }
  vec3 colour = texel.rgb / max(texel.a, .001);
  if (uLayer == 4) colour = eyes(p, colour);

  vec3 n = normalize(vNormal), rest = normalize(vRestNormal);
  float turned = dot(n, KEY) - dot(rest, KEY);
  colour *= 1. + turned * .55;
  if (uLight.z > 0.) {
    float lit = max(dot(n, normalize(vec3(uLight.xy, .55))), 0.);
    colour += (colour * .16 + .008) * lit * lit * uLight.z;
  }

  if (uReveal.w > .5) {
    // Line drawing, then clay, then colour, each sweeping down behind the last.
    float drawn = step(y, uReveal.x), solid = step(y, uReveal.y), painted = step(y, uReveal.z);
    float w = 1.1 * max(uPixel, .8);
    float gx = luma(picture(p + vec2(w, 0.)).rgb) - luma(picture(p - vec2(w, 0.)).rgb);
    float gy = luma(picture(p + vec2(0., w)).rgb) - luma(picture(p - vec2(0., w)).rgb);
    float sketch = smoothstep(.05, .16, length(vec2(gx, gy)));
    float step_ = 15., c = abs(fract(vDepth / step_) - .5) * step_, cw = fwidth(vDepth);
    float contour = (1. - smoothstep(cw * .5, cw * 1.4, c)) * (1. - smoothstep(4., 9., cw));
    // Outlines where a layer really ends; the soft seams between layers don't count.
    float most = 0., least = 1.;
    for (int i = 0; i < 4; i++) {
      float a = float(i) * 1.5708 + .785, near = picture(p + vec2(cos(a), sin(a)) * w * 1.6).a;
      most = max(most, near);
      least = min(least, near);
    }
    float ink = max(max(sketch * .8, contour * .42), smoothstep(.3, .8, most - least) * texel.a);
    float shade = .2 + .8 * max(dot(n, KEY), 0.);
    vec3 clay = mix(vec3(.36, .37, .42), vec3(.96, .95, .94), shade) * (.9 + .25 * clamp(luma(colour) - .35, -.35, .35));
    vec3 stage = painted > .5 ? colour : solid > .5 ? clay : uInk;
    float cover = painted > .5 || solid > .5 ? alpha : ink * alpha * drawn;
    // A bright line rides each sweep.
    float rides = 0.;
    rides = max(rides, 1. - smoothstep(0., .006, abs(y - uReveal.x)));
    rides = max(rides, 1. - smoothstep(0., .008, abs(y - uReveal.y)));
    rides = max(rides, 1. - smoothstep(0., .008, abs(y - uReveal.z)));
    stage = mix(stage, uInk, rides * .85);
    cover = max(cover, rides * alpha * step(.001, uReveal.x));
    outColor = vec4(stage * cover, cover);
    return;
  }
  outColor = vec4(colour * alpha, alpha);
}`;

const bytes = (data: string) => Uint8Array.from(atob(data), (c) => c.charCodeAt(0));

interface Mesh {
  vertices: Float32Array;
  indices: Uint16Array;
  ranges: Record<LayerName, { start: number; count: number }>;
}

/** How far the sweater goes on past the end of the picture, in render pixels. */
const BELOW_FOLD = 160;

/** Grid points with depth and a surface direction, skipping cells that hold no picture. */
function buildMesh(): Mesh {
  const depth = bytes(DEPTH_DATA);
  const cells = bytes(CELL_DATA);
  const vertices: number[] = [];
  const indices: number[] = [];
  const ranges = {} as Mesh["ranges"];
  for (const name of ORDER) {
    const layer = LAYERS[name];
    const [x0, y0, w, h] = layer.box;
    const [nx, ny] = layer.grid;
    const rows = y0 + h >= SOURCE.height ? ny + 1 : ny; // one more row below the fold
    const base = vertices.length / 6;
    const z = (i: number, j: number) => {
      const at = Math.min(Math.max(j, 0), ny) * (nx + 1) + Math.min(Math.max(i, 0), nx);
      return DEPTH.min + ((DEPTH.max - DEPTH.min) * depth[layer.z + at]) / 255;
    };
    const dx = w / nx;
    const dy = h / ny;
    for (let j = 0; j <= rows; j++) {
      const y = j > ny ? y0 + h + BELOW_FOLD : y0 + j * dy;
      for (let i = 0; i <= nx; i++) {
        const sx = (z(i - 1, j) - z(i + 1, j)) / (2 * dx);
        const sy = (z(i, j - 1) - z(i, j + 1)) / (2 * dy);
        const length = Math.hypot(sx, sy, 1);
        vertices.push(x0 + i * dx, y, z(i, j), sx / length, sy / length, 1 / length);
      }
    }
    const start = indices.length;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < nx; i++) {
        const cell = Math.min(j, ny - 1) * nx + i;
        if (!(cells[layer.cells + (cell >> 3)] & (128 >> (cell & 7)))) continue;
        const a = base + j * (nx + 1) + i;
        indices.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
      }
    }
    ranges[name] = { start, count: indices.length - start };
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices), ranges };
}

/** Compiles in the background where the browser can, so the page doesn't stop for it. */
async function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader || !program) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  if (!program) return null;
  gl.linkProgram(program);
  const background = gl.getExtension("KHR_parallel_shader_compile");
  while (background && !gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR)) {
    await new Promise((resolve) => setTimeout(resolve, 16));
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.env.DEV) {
      for (const shader of gl.getAttachedShaders(program) ?? []) console.error(gl.getShaderInfoLog(shader));
      console.error(gl.getProgramInfoLog(program));
    }
    return null;
  }
  return program;
}

/** Head rotation around its own tilted axis, as a column-major 3 × 3 matrix. */
function headMatrix(yaw: number, pitch: number, roll: number) {
  const mul = (a: number[], b: number[]) =>
    Array.from({ length: 9 }, (_, i) => {
      const r = Math.floor(i / 3);
      const c = i % 3;
      return a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6];
    });
  const z = (a: number) => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const y = [Math.cos(yaw), 0, Math.sin(yaw), 0, 1, 0, -Math.sin(yaw), 0, Math.cos(yaw)];
  const x = [1, 0, 0, 0, Math.cos(pitch), Math.sin(pitch), 0, -Math.sin(pitch), Math.cos(pitch)];
  const m = mul(mul(mul(z(HEAD_ROLL + roll), y), x), z(-HEAD_ROLL));
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
}

export interface AvatarRenderer {
  resize(width: number, height: number): void;
  draw(pose: AvatarPose): void;
  dispose(): void;
}

/** Null when WebGL 2 isn't available or would run without a graphics card; the still image stays then. */
export async function createAvatarRenderer(
  canvas: HTMLCanvasElement,
  picture: HTMLImageElement,
  signal?: AbortSignal,
): Promise<AvatarRenderer | null> {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  const program = await compile(gl);
  if (!program) return null;
  if (signal?.aborted) {
    gl.deleteProgram(program);
    return null;
  }
  const { vertices, indices, ranges } = buildMesh();

  gl.useProgram(program);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    layer: at("uLayer"),
    view: at("uView"),
    body: at("uBody"),
    arm: at("uArm"),
    head: at("uHead"),
    headMove: at("uHeadMove"),
    face: at("uFace"),
    pass: at("uPass"),
    offset: at("uOffset"),
    gaze: at("uGaze"),
    lids: at("uLids"),
    light: at("uLight"),
    reveal: at("uReveal"),
    pixel: at("uPixel"),
    ink: at("uInk"),
  };
  gl.uniform4f(u.view, VIEW.x, VIEW.y, VIEW.width, VIEW.height);
  gl.uniform3f(u.ink, 0.357, 0.506, 0.757);
  gl.enable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0, 0, 0, 0);

  return {
    resize(width, height) {
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
    },
    draw(pose) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (pose.reveal && pose.reveal[0] <= 0) return; // not drawn yet
      gl.uniform1f(u.pixel, VIEW.width / canvas.width);
      gl.uniform3f(u.body, pose.turn, pose.sway, pose.breath);
      gl.uniform4f(u.arm, pose.lowered, pose.wave, pose.hand, pose.fingers);
      gl.uniformMatrix3fv(u.head, false, headMatrix(pose.yaw, pose.pitch, pose.roll));
      gl.uniform3f(u.headMove, Math.sin(pose.roll) * 90, 0, 0);
      gl.uniform2f(u.face, pose.brow, pose.smile);
      gl.uniform4f(u.gaze, ...pose.gaze);
      gl.uniform3f(u.lids, pose.blink[0], pose.blink[1], pose.lids);
      gl.uniform3f(u.light, ...pose.light);
      const reveal = pose.reveal;
      gl.uniform4f(u.reveal, reveal?.[0] ?? 0, reveal?.[1] ?? 0, reveal?.[2] ?? 0, reveal ? 1 : 0);
      const armUp = pose.lowered < 0.995;
      const layers = ORDER.filter((name) => armUp || (name !== "arm" && name !== "hand"));
      const paint = (name: LayerName, pass: number) => {
        const { box, at: place } = LAYERS[name];
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.uniform1i(u.pass, pass);
        gl.uniform1i(u.layer, LAYER_ID[name]);
        gl.uniform2f(u.offset, place[0] - box[0], place[1] - box[1]);
        gl.blendFunc(pass === ERASE ? gl.ZERO : gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.drawElements(gl.TRIANGLES, ranges[name].count, gl.UNSIGNED_SHORT, ranges[name].start * 2);
      };
      // First the hairline of light behind every layer, then the layers themselves, back to front.
      if (!reveal) layers.forEach((name) => paint(name, RIM));
      for (const name of layers) {
        if (reveal) paint(name, ERASE);
        paint(name, PICTURE);
      }
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(vertexBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      // Browsers keep only a few WebGL drawings alive at a time, so hand this one back right away.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
