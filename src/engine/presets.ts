import { TAU } from "./math";
import type { SurfaceDef } from "./types";

export const PRESETS: SurfaceDef[] = [
  {
    id: "torus",
    name: "Torus",
    kind: "parametric",
    category: "Surfaces",
    code: `const R = 1.0, r = 0.45;
return [
  (R + r*cos(v)) * cos(u),
  (R + r*cos(v)) * sin(u),
  r * sin(v)
];`,
    uRange: [0, TAU],
    vRange: [0, TAU],
    scale: 1.1,
    description: "The classic donut. (R + r·cos v)·(cos u, sin u), r·sin v",
  },
  {
    id: "sphere",
    name: "Sphere",
    kind: "parametric",
    category: "Surfaces",
    code: `return [
  cos(u) * sin(v),
  sin(u) * sin(v),
  cos(v)
];`,
    uRange: [0, TAU],
    vRange: [0, Math.PI],
    scale: 1.4,
    description: "Unit sphere in spherical coordinates.",
  },
  {
    id: "sincos",
    name: "sin·cos",
    kind: "height",
    category: "Surfaces",
    code: `0.5 * sin(2*x) * cos(2*y)`,
    uRange: [-2.2, 2.2],
    vRange: [-2.2, 2.2],
    scale: 0.65,
    description: "Egg-crate surface z = sin(2x)·cos(2y)/2.",
  },
  {
    id: "mobius",
    name: "Möbius",
    kind: "parametric",
    category: "Surfaces",
    code: `const w = v; // v in [-0.4, 0.4]
return [
  (1 + w*cos(u/2)) * cos(u),
  (1 + w*cos(u/2)) * sin(u),
  w * sin(u/2)
];`,
    uRange: [0, TAU],
    vRange: [-0.4, 0.4],
    scale: 1.2,
    description: "One-sided Möbius strip.",
  },
  {
    id: "klein",
    name: "Klein Bottle",
    kind: "parametric",
    category: "Surfaces",
    code: `// Figure-8 immersion of the Klein bottle
const r = 0.5;
return [
  (1 + r*cos(u/2)*sin(v) - r*sin(u/2)*sin(2*v)) * cos(u),
  (1 + r*cos(u/2)*sin(v) - r*sin(u/2)*sin(2*v)) * sin(u),
  r*sin(u/2)*sin(v) + r*cos(u/2)*sin(2*v)
];`,
    uRange: [0, TAU],
    vRange: [0, TAU],
    scale: 1.05,
    description: "Figure-8 immersion of the non-orientable Klein bottle.",
  },
  {
    id: "trefoil",
    name: "Trefoil Knot",
    kind: "parametric",
    category: "Knots",
    code: `// tube around a trefoil knot
const a = u, r = 0.22;
const cx = sin(a) + 2*sin(2*a);
const cy = cos(a) - 2*cos(2*a);
const cz = -sin(3*a);
// tangent
const tx = cos(a) + 4*cos(2*a), ty = -sin(a) + 4*sin(2*a), tz = -3*cos(3*a);
const tl = hypot(tx, ty, tz);
const Tx = tx/tl, Ty = ty/tl, Tz = tz/tl;
// arbitrary normal via cross with up
let Nx = Ty*1 - Tz*0, Ny = Tz*0 - Tx*1, Nz = Tx*0 - Ty*0;
const nl = hypot(Nx, Ny, Nz) || 1; Nx/=nl; Ny/=nl; Nz/=nl;
const Bx = Ty*Nz - Tz*Ny, By = Tz*Nx - Tx*Nz, Bz = Tx*Ny - Ty*Nx;
return [
  (cx + r*(cos(v)*Nx + sin(v)*Bx)) / 3,
  (cy + r*(cos(v)*Ny + sin(v)*By)) / 3,
  (cz + r*(cos(v)*Nz + sin(v)*Bz)) / 3
];`,
    uRange: [0, TAU],
    vRange: [0, TAU],
    scale: 1.3,
    description: "A tube swept along the (2,3) torus knot.",
  },
  {
    id: "seashell",
    name: "Seashell",
    kind: "parametric",
    category: "Surfaces",
    code: `const a = 0.2 + 0.8 * (v / (2*PI));
return [
  a * cos(2*v) * (1 + cos(u)) * 0.9,
  a * sin(2*v) * (1 + cos(u)) * 0.9,
  a * sin(u) * 0.9 + 1.4 * (v / (2*PI)) - 0.8
];`,
    uRange: [0, TAU],
    vRange: [0, TAU],
    scale: 1.0,
    description: "Logarithmic spiral shell.",
  },
  {
    id: "heart",
    name: "Heart",
    kind: "parametric",
    category: "Surfaces",
    code: `// v: polar angle, u: azimuth
const s = sin(v);
const x = s * cos(u), y = s * sin(u), z = cos(v);
// squish sphere into a heart
return [
  x * 0.9,
  y * 0.55,
  z*0.9 + 0.5 * abs(x) - 0.2 * y*y
];`,
    uRange: [0, TAU],
    vRange: [0, Math.PI],
    scale: 1.25,
    description: "A deformed sphere.",
  },
  {
    id: "gauss",
    name: "Gaussian",
    kind: "height",
    category: "Surfaces",
    code: `1.4 * exp(-(x*x + y*y) * 1.2) - 0.5`,
    uRange: [-2, 2],
    vRange: [-2, 2],
    scale: 0.8,
    description: "Bell curve z = 1.4·e^(−1.2r²).",
  },
  {
    id: "monkey",
    name: "Monkey Saddle",
    kind: "height",
    category: "Surfaces",
    code: `0.35 * (x**3 - 3*x*y*y)`,
    uRange: [-1.4, 1.4],
    vRange: [-1.4, 1.4],
    scale: 1.0,
    description: "z = x³ − 3xy² — a saddle with room for a tail.",
  },
  {
    id: "wavepool",
    name: "Wave Pool ⟲",
    kind: "height",
    category: "Simulations",
    code: `// t is time in seconds — this surface animates
sin(3 * sqrt(x*x + y*y) - 3*t) / (1 + 0.5 * (x*x + y*y))`,
    uRange: [-2, 2],
    vRange: [-2, 2],
    scale: 0.75,
    description: "Animated ripple: a damped wave traveling outward in time.",
  },
  {
    id: "plasma",
    name: "Plasma ⟲",
    kind: "height",
    category: "Simulations",
    code: `// classic demoscene plasma, drifting with t
0.45 * (sin(2*x + t) + sin(2*y - 1.3*t) + sin(1.5*(x + y) + 0.7*t)) / 3
  + 0.2 * sin(sqrt(x*x + y*y) * 3 - t)`,
    uRange: [-2.5, 2.5],
    vRange: [-2.5, 2.5],
    scale: 0.6,
    description: "Interfering sine bands drifting over a radial wave.",
  },
  {
    id: "breathing",
    name: "Breathing Torus ⟲",
    kind: "parametric",
    category: "Simulations",
    code: `// tube radius pulses with t
const R = 1.0, r = 0.35 + 0.15 * sin(2*t);
return [
  (R + r*cos(v)) * cos(u),
  (R + r*cos(v)) * sin(u),
  r * sin(v)
];`,
    uRange: [0, TAU],
    vRange: [0, TAU],
    scale: 1.1,
    description: "A torus whose tube swells and shrinks over time.",
  },
];

/**
 * Editable shader presets (kind: "planar") — one function per screen cell.
 * Kept out of PRESETS: the legacy 13 must stay the first registry entries so
 * keyboard shortcuts 1–9 and v1 saved states keep working unchanged.
 */
export const SHADER_PRESETS: SurfaceDef[] = [
  {
    id: "shader-tunnel",
    name: "Tunnel ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// classic demoscene tunnel — sin/atan2/hypot/log are in scope
const r = hypot(u, v) + 1e-4;
const a = atan2(v, u);
const depth = 10 * log(r) - 2.5 * t;
const glow = 0.5 + 0.5 * sin(depth + 5 * sin(a * 3 + t * 0.7));
return glow * exp(-0.4 * r);`,
    span: 5,
    description: "Per-cell log-polar tunnel — the shader kind's hello world.",
  },
  {
    id: "mouse-julia",
    name: "Mouse Julia ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// Julia set whose seed c follows the mouse — scroll to zoom
const cr = -0.4 + mx * 0.9, ci = 0.5 + my * 0.9;
let zr = u * 1.2, zi = v * 1.2;
for (let i = 0; i < 32; i++) {
  const t2 = zr * zr - zi * zi + cr;
  zi = 2 * zr * zi + ci;
  zr = t2;
  if (zr * zr + zi * zi > 16) return i / 32;
}
return 0.85; // inside the set`,
    span: 4,
    description: "Escape-time Julia with the seed glued to your pointer.",
  },
  {
    id: "ascii-ink",
    name: "Ink Trails ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// feedback ink — prev(u, v) reads the LAST frame's luminance
const d = hypot(u - mx, v - my);
const splat = exp(-d * d * 30);
const smear = prev(u * 1.02, v * 1.02); // outward drift = feedback zoom
return min(1, splat + smear * 0.96);`,
    span: 4,
    description: "Frame-feedback ink that smears and blooms wherever you point.",
  },
  {
    id: "raymarch-torus",
    name: "Raymarch Torus ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// sphere-traced torus — a real 3D scene, one character cell at a time
const cs = cos(t * 0.6), sn = sin(t * 0.6);
// sdf of a torus (R=1, r=0.42) tumbling around the y axis
const sd = (px, py, pz) => {
  const x = px * cs - pz * sn, z = px * sn + pz * cs;
  return hypot(hypot(x, py) - 1, z) - 0.42;
};
let dx = u * 0.62, dy = v * 0.62, dz = 1;
const dl = hypot(dx, dy, dz);
dx /= dl; dy /= dl; dz /= dl;
let dist = 0;
for (let i = 0; i < 64; i++) {
  const px = dx * dist, py = dy * dist, pz = -2.4 + dz * dist;
  const d = sd(px, py, pz);
  if (d < 0.01) {
    // normal from the sdf gradient (torus frame), rotated back to world
    const e = 0.02;
    let nx = sd(px + e, py, pz) - sd(px - e, py, pz);
    let ny = sd(px, py + e, pz) - sd(px, py - e, pz);
    let nz = sd(px, py, pz + e) - sd(px, py, pz - e);
    const nl = hypot(nx, ny, nz);
    nx /= nl; ny /= nl; nz /= nl;
    const wx = nx * cs + nz * sn, wz = -nx * sn + nz * cs;
    const lam = max(0, wx * 0.5 + ny * 0.65 - wz * 0.55);
    return max(0.07, 0.12 + 0.88 * lam - dist * 0.05);
  }
  dist += d;
  if (dist > 5) break;
}
return NaN; // sky stays empty`,
    span: 4,
    description: "Per-cell raymarched torus with sdf lighting — shaders can do 3D too.",
  },
  {
    id: "jellyfish",
    name: "Jellyfish ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// pulsing jellyfish — bell, frilled hem, trailing tentacles, drifting snow
const p = sin(t * 2); // the pulse
const cx = 0.35 * sin(t * 0.3), cy = 0.7 + 0.2 * sin(t * 0.5) + 0.1 * p;
const a = 1.05 * (1 + 0.12 * p), b = 0.8 * (1 - 0.1 * p);
const x = u - cx, y = v - cy;
// bell: upper half-ellipse cut by a wavy hem
const hem = 0.07 * sin(x * 14 + t * 4);
if (y > hem - 0.05) {
  const e = (x / a) ** 2 + (y / b) ** 2;
  if (e < 1) {
    const rim = exp(-(((1 - e) / 0.12) ** 2));
    const veins = 0.12 * sin(atan2(y + 0.4, x) * 16);
    return min(1, 0.25 + 0.35 * (1 - e) + 0.5 * rim + veins);
  }
}
// tentacles: seven strands swaying down from the hem
if (y < 0.05 && y > -3.2) {
  const d = -y; // depth below the bell
  for (let k = 0; k < 7; k++) {
    const len = 2.2 + 0.9 * sin(k * 2.3);
    if (d > len) continue;
    const x0 = (k / 3 - 1) * a * 0.8;
    const sway = 0.22 * sin(d * 2.2 - t * 2.5 + k * 1.7) * min(1, d);
    const w = 0.06 * (1 - d / len) + 0.015;
    if (abs(x - x0 - sway) < w) return 0.75 * (1 - d / len) + 0.1;
  }
}
// marine snow drifting upward
const h = sin(floor(u * 4) * 127.1 + floor(v * 2 - t * 0.6) * 311.7) * 43758.5453;
return h - floor(h) > 0.965 ? 0.12 : NaN;`,
    span: 6,
    description: "A pulsing jellyfish trailing tentacles through drifting marine snow.",
  },
  {
    id: "ascii-city",
    name: "ASCII City ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// fly down a street of a procedural city — 2D grid DDA over hashed heights
const H = (i, k) => { const s = sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - floor(s); };
const ox = 0.5, oy = 1.1 + 0.25 * sin(t * 0.4), oz = t * 2.2; // street = grid column 0
let dx = u * 0.9 + 0.15 * sin(t * 0.3), dy = v * 0.9 - 0.1, dz = 1;
const dl = hypot(dx, dy, dz);
dx /= dl; dy /= dl; dz /= dl;
let i = floor(ox), k = floor(oz);
const sx = dx > 0 ? 1 : -1;
const tdx = abs(1 / dx), tdz = 1 / dz;
let tmx = (dx > 0 ? i + 1 - ox : ox - i) * tdx;
let tmz = (k + 1 - oz) * tdz;
let t0 = 0, side = 0;
for (let n = 0; n < 32; n++) {
  const t1 = min(tmx, tmz);
  if (i !== 0) {
    const h = 0.8 + 3.5 * H(i, k) ** 2;
    const y0 = oy + dy * t0;
    if (y0 < h) {
      // wall: a window grid, some lit
      const along = side === 1 ? oz + dz * t0 : ox + dx * t0;
      const fx = along * 3 - floor(along * 3), fy = y0 * 4 - floor(y0 * 4);
      const win = fx > 0.25 && fx < 0.75 && fy > 0.3 && fy < 0.75;
      const lit = H(floor(along * 3) + i * 7, floor(y0 * 4) + k * 13) > 0.55;
      return (win ? (lit ? 1 : 0.12) : side ? 0.55 : 0.35) * exp(-t0 * 0.05) + 0.02;
    }
    if (dy < 0) {
      const tr = (h - oy) / dy; // roof
      if (tr >= t0 && tr < t1) return 0.7 * exp(-tr * 0.05);
    }
  } else if (dy < 0) {
    const tg = -oy / dy; // street surface, dashed center line
    if (tg < t1) {
      const gz = oz + dz * tg;
      const dash = abs(ox + dx * tg - 0.5) < 0.04 && gz * 1.5 - floor(gz * 1.5) < 0.5;
      return (dash ? 0.85 : 0.2) * exp(-tg * 0.08);
    }
  }
  if (tmx < tmz) { t0 = tmx; tmx += tdx; i += sx; side = 1; }
  else { t0 = tmz; tmz += tdz; k += 1; side = 0; }
}
return NaN; // sky`,
    span: 2,
    description: "First-person flight down a procedural city street, windows lit at random.",
  },
  {
    id: "glyph-ember",
    name: "Glyph Ember ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// feedback fire: each cell inherits the heat of the cells below it, cooled and swirled
const du = 4 / zoom / cols, dv = du * aspect;
const H = (a, b) => { const s = sin(a * 91.7 + b * 47.3) * 43758.5; return s - floor(s); };
const cx = floor(u / du), cy = floor(v / dv), f = floor(t * 30);
const y = v + 0.5 * rows * dv; // height above the bottom edge
if (y < dv * 1.5) return 0.85 + 0.15 * H(cx, f); // the white-hot bed
// turbulence + a slow sideways wind
const sway = 0.6 * sin(v * 3 + t * 1.7) + 0.4 * sin(u * 5 - t * 2.3) + 0.3;
const j = (H(cx + f, cy) - 0.5 + sway * 0.5) * du * 2;
let heat = 0.5 * prev(u + j, v - dv) + 0.25 * (prev(u - du + j, v - dv) + prev(u + du + j, v - dv));
// cooling: a per-row constant plus a grid-sized term keeps flames near 35–40% of the height
heat = heat * 0.97 - (0.5 + H(cy, cx + f)) * (0.1 + 1 / rows);
// the pointer snuffs the flames around it
const d = hypot(u - mx, v - my);
if (d < 0.45) heat *= 0.6 + (0.4 * d) / 0.45;
// sparks drifting up from the bed
if (y < 0.6 * rows * dv && H(cx, floor((y - t * 0.8) / dv)) > 0.997) return 0.9;
return heat > 0.1 ? min(1, heat) : NaN; // cooled smoke disappears`,
    span: 4,
    description: "ASCII fire licking up from a white-hot bed — the pointer snuffs it.",
  },
  {
    id: "glyph-orb",
    name: "Glyph Orb ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// a banded gas giant turning slowly; the sun follows the pointer
const R = 1.25, tilt = -0.42;
let lx = mx, ly = my, lz = 0.6;
const ll = hypot(lx, ly, lz);
lx /= ll; ly /= ll; lz /= ll;
const r2 = u * u + v * v;
if (r2 > R * R) {
  // haze just past the sunlit limb, then a few far stars
  const r = sqrt(r2), h = r - R;
  if (h < 0.18) return 0.5 * (1 - h / 0.18) * (0.2 + max(0, (u * lx + v * ly) / r));
  const s = sin(floor(u * 9) * 12.9898 + floor(v * 5) * 78.233) * 43758.5453;
  return s - floor(s) > 0.992 ? 0.35 : NaN;
}
const nx = u / R, ny = v / R, nz = sqrt(R * R - r2) / R;
// latitude/longitude around the tilted spin axis
const ax = nx * cos(tilt) - ny * sin(tilt), ay = nx * sin(tilt) + ny * cos(tilt);
const lat = asin(max(-1, min(1, ay)));
const lon = atan2(ax, nz) + t * 0.25;
const band = sin(lat * 9 + 0.8 * sin(lon * 3 + lat * 6 + t * 0.2));
const tex = 0.55 + 0.3 * band + 0.1 * sin(lon * 7 + lat * 20);
const lam = max(0, nx * lx + ny * ly + nz * lz);
const rim = (1 - nz) ** 3 * 0.7 * max(0, nx * lx + ny * ly); // light scattering at the limb
return min(1, tex * (0.08 + 0.92 * lam) + rim);`,
    span: 4,
    description: "A banded planet turning in the light of a sun that follows your pointer.",
  },
  {
    id: "glyph-sonar",
    name: "Glyph Sonar ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// sonar pings sweep outward and light up drifting shoals; the pointer echoes
const P = 3.4, sp = 1.6; // seconds between pings, wavefront speed
const front = (t - floor(t / P) * P) * sp;
const d = hypot(u, v);
const ring = exp(-(((d - front) / 0.06) ** 2)) * max(0, 1 - front / 4);
// shoals: drifting interference blobs
const su = u - t * 0.12, sv = v - t * 0.05;
const n = sin(su * 3.1 + sin(sv * 2.3 + t * 0.2)) * sin(sv * 2.7 - sin(su * 1.9));
const shoal = n > 0.45 ? (n - 0.45) / 0.55 : 0;
// a shoal glows after the wavefront passes it, then fades
const since = (front - d) / sp;
const lit = since > 0 ? exp(-since / 0.6) : 0;
// the pointer is a contact: it flares when the ring reaches it
const echo = exp(-((hypot(u - mx, v - my) / 0.12) ** 2)) * exp(-abs(hypot(mx, my) - front) * 4);
const grid = abs(d - floor(d / 0.6 + 0.5) * 0.6) < 0.008 ? 0.12 : 0; // range rings
const l = ring * 0.9 + shoal * (0.18 + 0.8 * lit) + echo + grid;
return l > 0.04 ? min(1, l) : NaN;`,
    span: 5,
    description: "Sonar pings sweeping a field of glyphs, lighting up drifting shoals.",
  },
  {
    id: "glyph-tide",
    name: "Glyph Tide ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// a tide floods and drains a procedural shore; the pointer pushes the water back
const h = 0.5 + 0.25 * sin(u * 1.3 + 0.7 * sin(v * 1.7)) + 0.2 * sin(v * 1.1 - u * 0.6)
  + 0.08 * sin(u * 4.1 + v * 3.7);
const push = 0.25 * exp(-((hypot(u - mx, v - my) / 0.5) ** 2));
const level = 0.5 + 0.18 * sin((t * 2 * PI) / 20) + 0.02 * sin(u * 6 + t * 1.5) - push;
const depth = level - h;
if (depth > 0) {
  // water: swell that quietens with depth, bright foam on the waterline
  const swell = 0.5 + 0.5 * sin(u * 7 + v * 3 - t * 2.2);
  const foam = exp(-depth / 0.025);
  return min(1, 0.12 + 0.25 * swell * exp(-depth * 4) + 0.85 * foam);
}
// exposed flats: dotted contour lines and freshly wet sand by the water
const c = h * 20 - floor(h * 20);
const contour = c < 0.08 && abs(floor(u * 6) + floor(v * 3)) % 2 === 0 ? 0.35 : 0;
const wet = 0.25 * exp(depth / 0.04);
return contour + wet > 0.03 ? contour + wet : NaN;`,
    span: 6,
    description: "An ASCII tide that floods and drains the shore — the pointer parts the water.",
  },
  {
    id: "ascii-stream",
    name: "ASCII Stream ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// streams of glyphs fan out from a beam, pulses of light drifting along them
const H = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
const x = u + 2; // distance from the beam's origin on the left edge
let l = exp(-((v / (0.03 + 0.02 * x)) ** 2)) * exp(-x * 0.4) * 0.9; // the beam
l += exp(-(x * x + v * v) / 0.05); // flare at the origin
for (let k = 0; k < 6; k++) {
  const side = k % 2 ? 1 : -1, j = (k >> 1) + 1;
  const yk = side * j * (0.16 * x + 0.05 * x * x); // bowed fan
  const w = 0.04 + 0.03 * x; // streams widen as they travel
  const dy = abs(v - yk);
  if (dy >= w) continue;
  const row = floor((dy / w) * 3); // up to three rows of glyphs per stream
  const speed = 1.4 + 0.3 * sin(k * 3.7 + row);
  const pulse = 0.5 + 0.5 * sin(x * 3 - t * speed * 2 + k);
  const on = H(floor((x - t * speed) * 12), k * 7 + row) > 0.35 ? 1 : 0.3;
  l = max(l, (0.25 + 0.6 * pulse) * on * (1 - (dy / w) * 0.5) * exp(-x * 0.15));
}
l *= 1 + 0.8 * exp(-((hypot(u - mx, v - my) / 0.5) ** 2)); // the pointer ignites streams
return l > 0.04 ? min(1, l) : NaN;`,
    span: 4,
    description: "Streams of characters fanning out along ribbons of light from a beam.",
  },
  {
    id: "terminal-rain",
    name: "Terminal Rain ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// glyph rain in three depth layers: far columns fall slower and dimmer
const H = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
const du = 4 / zoom / cols, dv = du * aspect;
const c = floor(u / du);
const top = 0.5 * rows * dv, range = rows * dv + 2.5;
let l = -1;
for (let k = 0; k < 2; k++) {
  const layer = floor(H(c, 1 + k) * 3);
  const speed = (1.3 - 0.35 * layer) * (0.6 + 0.8 * H(c, 3 + k));
  const len = 0.5 + 1.3 * H(c, 5 + k);
  const ph = t * speed + H(c, 7 + k) * range;
  const head = top + 0.2 - (ph - floor(ph / range) * range);
  const dist = v - head; // the trail hangs above its falling head
  if (dist < -dv * 0.5 || dist >= len) continue;
  const fade = dist < dv ? 1 : (1 - dist / len) ** 1.5 * (0.35 + 0.65 * H(c, floor(v / dv) + floor(t * 6)));
  l = max(l, fade * (1 - 0.3 * layer));
}
return l > 0.03 ? l : NaN;`,
    span: 4,
    description: "Streams of glowing glyphs raining down in layered columns.",
  },
  {
    id: "glyph-pour",
    name: "Glyph Pour ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// glyphs pour from the pointer, fall in a wobbling stream and splash on the floor
const H = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
const du = 4 / zoom / cols, dv = du * aspect;
const fl = -0.5 * rows * dv + dv; // the floor: top of the bottom row
if (v < fl) {
  // a pool that thins out away from the impact
  const pool = exp(-abs(u - mx) * 1.6);
  return pool > 0.08 ? 0.3 + 0.6 * pool : NaN;
}
const fallH = my - fl; // drop from the pointer to the floor
const s = my - v; // distance fallen
let l = NaN;
if (s > -0.05 && s < fallH) {
  const w = 0.05 + 0.04 * (s / max(0.1, fallH)); // the stream widens as it falls
  const x = u - mx - 0.04 * sin(s * 6 - t * 5);
  if (abs(x) < w) {
    // glyph drops racing down the stream
    const drop = H(floor(x / du + 0.5), floor((v + t * 3) / dv));
    l = 0.45 + 0.5 * drop;
  }
}
// splash: droplets thrown up in arcs from the impact point
for (let k = 0; k < 10; k++) {
  const ph = t * 1.3 + k / 10, p = ph - floor(ph);
  const dir = (H(k, floor(ph)) - 0.5) * 2;
  const px = mx + dir * 0.9 * p, py = fl + 0.5 * (1 - (2 * p - 1) ** 2) * (0.5 + abs(dir));
  if (hypot(u - px, (v - py) * 0.6) < 0.035) l = max(l || 0, 0.9 * (1 - p) + 0.1);
}
return l;`,
    span: 4,
    description: "A stream of glyphs that pours from the pointer and splashes on the floor.",
  },
  // --- headline text effects: sims that write explicit glyphs per cell -------
  {
    id: "glyph-lottery",
    name: "Glyph Lottery ⟲",
    kind: "sim",
    category: "Shaders",
    code: `// headline letters spin like slot reels and lock in, left to right — click to spin again
// planar(cols, rows, aspect, out, pointer, glyphs): out = luminance, glyphs = char codes
const TEXT = "ASCII\\nSURF"; // edit me — "\\n" starts a new line
const REEL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@*+";
let clock = 0, start = 0, wasDown = false;
return {
  step(dt) {
    clock += dt;
    const m = env.mouse;
    if ((m.down && !wasDown) || clock - start > 9) start = clock;
    wasDown = m.down;
  },
  planar(cols, rows, aspect, out, pointer, glyphs) {
    const tm = env.textMask(TEXT, cols, rows, aspect);
    const t = clock - start;
    for (let i = 0; i < cols * rows; i++) {
      const k = tm.index[i];
      if (k < 0) continue; // out is pre-filled with -1 (empty)
      const lock = 0.8 + k * 0.22; // each letter locks a beat after the last
      if (t < lock) {
        // a spinning reel: a fresh glyph every frame, slowing and brightening
        const spin = Math.floor(clock * (34 - 22 * (t / lock)) + (i % cols) * 0.37);
        glyphs[i] = REEL.charCodeAt(spin % REEL.length);
        out[i] = 0.3 + 0.35 * (t / lock);
      } else {
        glyphs[i] = tm.text.charCodeAt(k);
        out[i] = Math.min(1, 0.75 + 0.6 * Math.exp(-(t - lock) * 4)); // flash on lock
      }
    }
  },
};`,
    description: "Letters that spin like slot reels and lock into a headline — click to spin.",
  },
  {
    id: "cipher-reveal",
    name: "Cipher Reveal ⟲",
    kind: "sim",
    category: "Shaders",
    code: `// a headline decodes out of scrambled characters; moving the pointer over it re-scrambles
const TEXT = "DECODE\\nTHE SIGNAL"; // edit me
const NOISE = "!<>-_/[]{}=+*^?#%&$@0123456789";
let clock = 0, start = 0, wasDown = false, seed = 1, px = -1, py = -1;
let hold = new Float32Array(0); // per cell: scrambled until this clock time
const H = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7 + seed) * 43758.5453; return s - Math.floor(s); };
return {
  step(dt) {
    clock += dt;
    const m = env.mouse;
    if ((m.down && !wasDown) || clock - start > 10) { start = clock; seed += 1; }
    wasDown = m.down;
  },
  planar(cols, rows, aspect, out, pointer, glyphs) {
    const tm = env.textMask(TEXT, cols, rows, aspect);
    if (hold.length !== cols * rows) hold = new Float32Array(cols * rows);
    const t = clock - start;
    const mx = pointer.x * cols, my = pointer.y * rows;
    const moved = px >= 0 && Math.hypot(mx - px, my - py) > 0.2;
    px = mx; py = my;
    const tick = Math.floor(clock * 18);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c, k = tm.index[i];
        if (k < 0) continue;
        if (moved && Math.hypot(c - mx, (r - my) * aspect) < 5) hold[i] = clock + 0.6;
        // each cell resolves at its own moment, the wave sweeping left to right
        const at = 0.3 + (c / cols) * 2 + H(c, r) * 0.8;
        if (t < at || clock < hold[i]) {
          glyphs[i] = NOISE.charCodeAt(Math.floor(H(c + tick, r) * NOISE.length));
          out[i] = t < at - 0.5 ? 0.22 : 0.5;
        } else {
          glyphs[i] = tm.text.charCodeAt(k);
          out[i] = Math.min(1, 0.8 + 0.5 * Math.exp(-(t - at) * 5));
        }
      }
    }
  },
};`,
    description: "A headline that decodes out of scrambled characters — hover to scramble it.",
  },
  {
    id: "gravity-letters",
    name: "Gravity Letters ⟲",
    kind: "sim",
    category: "Shaders",
    code: `// a headline of glyph sand: drag across it (or swipe fast) to slice — cut pieces fall,
// shatter into sand on the floor, then pour back home
const TEXT = "GRAVITY"; // edit me
const SAND = ".,:;*";
let clock = 0, dtNow = 0, key = "", P = [], heights = null, px = -1, py = -1, settle = false;
return {
  step(dt) { clock += dt; dtNow = Math.min(dt, 0.05); },
  planar(cols, rows, aspect, out, pointer, glyphs) {
    const k = cols + "x" + rows + "x" + aspect + TEXT;
    if (k !== key) {
      key = k;
      const tm = env.textMask(TEXT, cols, rows, aspect);
      P = [];
      for (let i = 0; i < cols * rows; i++) {
        if (tm.index[i] < 0) continue;
        const x = i % cols, y = Math.floor(i / cols);
        P.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, mode: 0, at: 0, ch: tm.text.charCodeAt(tm.index[i]) });
      }
      heights = new Int16Array(cols);
    }
    if (settle) {
      // grains left the pile last frame: let the ones above them drop into the gaps
      settle = false;
      heights.fill(0);
      const pile = P.filter((p) => p.mode === 2).sort((a, b) => b.y - a.y);
      for (const p of pile) { const col = Math.round(p.x); p.y = rows - 1 - heights[col]++; }
    }
    const dt = dtNow, g = rows * 2.4; // gravity, cells/s²
    const mx = pointer.x * cols, my = pointer.y * rows;
    const swipe = px >= 0 ? Math.hypot(mx - px, my - py) : 0;
    const slicing = (pointer.down && swipe > 0.05) || swipe > 2.5;
    // distance to the pointer's path since last frame, so a fast stroke cuts its whole length
    const cut = (x, y) => {
      const dx = mx - px, dy = my - py, l2 = dx * dx + dy * dy || 1;
      const f = Math.max(0, Math.min(1, ((x - px) * dx + (y - py) * dy) / l2));
      return Math.hypot(x - px - f * dx, (y - py - f * dy) * aspect * 0.5);
    };
    for (const p of P) {
      if (p.mode === 0 && slicing && cut(p.x, p.y) < 1.8) {
        p.mode = 1; // cut loose
        p.vx = (Math.random() - 0.5) * cols * 0.12 + (mx - px) * 3;
        p.vy = -Math.random() * rows * 0.4;
      } else if (p.mode === 1) {
        p.vy += g * dt;
        p.x = Math.max(0, Math.min(cols - 1, p.x + p.vx * dt));
        p.y += p.vy * dt;
        const col = Math.round(p.x), top = rows - 1 - heights[col];
        if (p.y >= top) { p.y = top; p.mode = 2; p.at = clock; heights[col]++; } // shatter into the pile
      } else if (p.mode === 2 && clock - p.at > 2.5 + (p.hx % 7) * 0.08) {
        p.mode = 3; // pour back home
        heights[Math.round(p.x)]--;
        settle = true;
      } else if (p.mode === 3) {
        const f = Math.min(1, dt * 5);
        p.x += (p.hx - p.x) * f;
        p.y += (p.hy - p.y) * f;
        if (Math.hypot(p.x - p.hx, p.y - p.hy) < 0.3) { p.mode = 0; p.x = p.hx; p.y = p.hy; }
      }
      const c = Math.round(p.x), r = Math.round(p.y);
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const i = r * cols + c;
      glyphs[i] = p.mode === 0 || p.mode === 3 ? p.ch : SAND.charCodeAt((p.hx + p.hy) % SAND.length);
      out[i] = p.mode === 0 ? 0.9 : p.mode === 1 ? 0.7 : p.mode === 2 ? 0.45 : 0.6;
    }
    px = mx; py = my;
  },
};`,
    description: "A headline of glyph sand you can slice; cut pieces fall, shatter and pour back.",
  },
  {
    id: "typographic-wall",
    name: "Typographic Wall ⟲",
    kind: "sim",
    category: "Shaders",
    code: `// a wall of scrambling glyphs decodes scattered words, line by line, then starts over
const WORDS = ["ASCII", "SURF", "GLYPH", "SIGNAL", "TEXT", "WAVE", "NOISE", "CODE", "RENDER", "TYPE", "FIELD", "LIGHT"];
const NOISE = "abcdefghijklmnopqrstuvwxyz0123456789";
let clock = 0, key = "", word = new Uint16Array(0);
const H = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
return {
  step(dt) { clock += dt; },
  planar(cols, rows, aspect, out, pointer, glyphs) {
    const k = cols + "x" + rows;
    if (k !== key) {
      // scatter up to two words on every other line
      key = k;
      word = new Uint16Array(cols * rows);
      const half = Math.floor(cols / 2);
      for (let r = 1; r < rows - 1; r += 2) {
        for (let j = 0; j < 2; j++) {
          if (H(r, j) < 0.35) continue;
          const w = WORDS[Math.floor(H(r, j + 5) * WORDS.length)];
          if (w.length + 2 > half) continue;
          const c0 = j * half + 1 + Math.floor(H(r, j + 9) * (half - w.length - 2));
          for (let q = 0; q < w.length; q++) word[r * cols + c0 + q] = w.charCodeAt(q);
        }
      }
    }
    const cycle = rows * 0.18 + 3; // lines decode top to bottom, hold, then reset
    const tc = clock % cycle;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c, w = word[i];
        const at = r * 0.18 + H(c, r) * 0.3;
        if (w && tc > at) {
          glyphs[i] = w;
          out[i] = Math.min(1, 0.85 + 0.5 * Math.exp(-(tc - at) * 6));
        } else {
          // each wall cell re-rolls at its own pace
          const roll = Math.floor(clock * (1.5 + 6 * H(r, c)));
          glyphs[i] = NOISE.charCodeAt(Math.floor(H(c + roll, r) * NOISE.length));
          out[i] = w ? 0.35 : 0.12 + 0.1 * H(c * 3, r);
        }
      }
    }
  },
};`,
    description: "A wall of scrambling glyphs that decodes scattered words, line by line.",
  },
  {
    id: "text-banner",
    name: "Text Banner ⟲",
    kind: "sim",
    category: "Shaders",
    code: `// your words in big block letters, rippling like a flag — hover to make waves
// edit the text in the box above (or here); the bass lifts the wave when audio is on
const TEXT = "ASCII\\nSURF";
let clock = 0;
return {
  step(dt) { clock += dt; },
  planar(cols, rows, aspect, out, pointer, glyphs) {
    const tm = env.textMask(TEXT, cols, rows, aspect);
    const mx = pointer.x * cols;
    const kw = 6.283 / (cols * 0.45); // about two wavelengths across the screen
    const amp = rows * 0.03 * (1 + env.audio.bass);
    for (let c = 0; c < cols; c++) {
      // each column bobs on a travelling wave; the pointer swells it locally
      const near = exp(-(((c - mx) / (cols * 0.1)) ** 2));
      const off = round(amp * (1 + 0.6 * near) * sin(c * kw - clock * 2.5));
      for (let r = 0; r < rows; r++) {
        const sr = r - off;
        if (sr < 0 || sr >= rows) continue;
        const k = tm.index[sr * cols + c];
        if (k < 0) continue; // out is pre-filled with -1 (empty)
        const i = r * cols + c;
        glyphs[i] = tm.text.charCodeAt(k);
        // a shimmer band sweeps across; letters on a crest catch more light
        const shine = max(0, sin(c * 0.06 - clock * 1.7 + sr * 0.04)) ** 6;
        out[i] = min(1, 0.42 + 0.5 * shine + 0.12 * sin(c * kw - clock * 2.5));
      }
    }
  },
};`,
    description:
      "Your own text in big block letters, rippling like a flag — type it in the text box.",
  },
  {
    id: "audio-spectrum",
    name: "Spectrum ⟲",
    kind: "planar",
    category: "Shaders",
    code: `// audio spectrum — press U for the mic or drop an audio file on the viewport
// audio = { on, level, bass, mid, high, bands[16] }, all 0..1
const N = 16;
const x = (u / 4 + 0.5) * N; // u spans -2..2 at zoom 1
const i = floor(x), f = x - i;
// a halo that breathes with the overall loudness
const halo = abs(hypot(u, v * 1.4) - (0.55 + audio.level * 1.4)) < 0.025 ? 0.35 : NaN;
if (i < 0 || i >= N || f < 0.15 || f > 0.85) return halo;
// no input yet: an idle shimmer so the bars aren't flat
const e = audio.on ? audio.bands[i] : 0.18 + 0.14 * sin(t * 2.1 + i * 0.8);
const h = 0.04 + e * 1.3 * (1 + audio.bass * 0.5);
const d = abs(v);
return d > h ? halo : 0.3 + 0.7 * (1 - d / h) * (0.4 + 0.6 * e);`,
    span: 4,
    description: "Audio-reactive equalizer bars and a breathing halo — mic (U) or a dropped track.",
  },
];

export const CHARSETS: { name: string; chars: string }[] = [
  { name: "Classic", chars: ".,-~:;=!*#$@" },
  {
    name: "Dense",
    chars: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  },
  { name: "Blocks", chars: "░▒▓█" },
  { name: "Dots", chars: "·∙•●" },
  { name: "Binary", chars: "01" },
  { name: "Shade", chars: " .:-=+*#%@" },
  { name: "Math", chars: "·-+×÷=≠≈∞∑∫∂∇" },
];
