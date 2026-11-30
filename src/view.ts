/**
 * Shared view math: zoom bounds, the home orbit, and the idle-skip frame
 * signature. Pure data and functions — consumed by the canvas view component
 * and the terminal CLI alike, so both frame loops skip work identically.
 */
import type { ViewSettings } from "./types";
import { hexToRgb } from "./engine/exports";
import type { Params, Vec3 } from "./engine/types";

export const ZOOM_MIN = 0.2;
export const ZOOM_MAX = 4;
export const clampZoom = (z: number) => Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
export const HOME_ANGLES: [number, number, number] = [0.6, 0.4, 0];

/**
 * Everything outside the geometry that shapes a frame: grid size, angles, camera,
 * light/shading, raster options, charset and theme. When this matches the previous
 * frame AND the geometry is static (RenderResult.static), the output is identical,
 * so the whole render+draw pipeline can be skipped.
 */
export function viewSig(
  cols: number,
  rows: number,
  a: [number, number, number],
  s: ViewSettings,
): string {
  return (
    cols +
    "x" +
    rows +
    "|" +
    a[0] +
    "," +
    a[1] +
    "," +
    a[2] +
    "|" +
    s.zoom +
    "," +
    s.fov +
    "," +
    s.camDist +
    "," +
    s.projection +
    "|" +
    s.light[0] +
    "," +
    s.light[1] +
    "," +
    s.light[2] +
    "|" +
    s.ambient +
    "," +
    s.diffuse +
    "," +
    s.specular +
    "," +
    s.shininess +
    "," +
    s.pointSize +
    "," +
    s.jitter +
    "," +
    s.persistence +
    "," +
    s.fog +
    "," +
    s.dither +
    "," +
    s.edges +
    "," +
    s.samples +
    "," +
    s.samplesV +
    "|" +
    s.charset +
    "|" +
    s.theme.name +
    "," +
    s.theme.bg +
    "," +
    s.theme.fg +
    "," +
    s.theme.glow +
    "," +
    s.theme.mode +
    "|" +
    s.colorMode
  );
}

// --- scene morph: tween between two saved view states ------------------------

const PLAIN_HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const hex = (a: string, b: string, t: number) => {
  // alpha hex, rgb(), names: hexToRgb can't blend them — snap at the midpoint
  if (!PLAIN_HEX.test(a) || !PLAIN_HEX.test(b)) return t < 0.5 ? a : b;
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const c = (x: number, y: number) =>
    Math.round(x + (y - x) * t)
      .toString(16)
      .padStart(2, "0");
  return "#" + c(ar, br) + c(ag, bg) + c(ab, bb);
};

// fontSize re-flows the grid and samplesV 0 means "follow samples": both snap
const SNAP = new Set<keyof ViewSettings>(["fontSize", "samplesV", "pngScale", "demoDwell"]);
const ROUND = new Set<keyof ViewSettings>(["samples", "pointSize"]);

/**
 * Settings `t` of the way from a to b: numbers, vectors and theme colors
 * blend; everything discrete (charset, color mode, projection, switches)
 * snaps at the midpoint. t = 0 / 1 return a / b's own theme object.
 */
export function lerpSettings(a: ViewSettings, b: ViewSettings, t: number): ViewSettings {
  const near = t < 0.5 ? a : b;
  const out: ViewSettings = { ...near };
  const rec = out as unknown as Record<string, unknown>;
  for (const k of Object.keys(out) as (keyof ViewSettings)[]) {
    const x = a[k],
      y = b[k];
    if (typeof x !== "number" || typeof y !== "number" || SNAP.has(k)) continue;
    const v = x + (y - x) * t;
    rec[k] = ROUND.has(k) ? Math.round(v) : v;
  }
  out.light = [0, 1, 2].map((i) => a.light[i] + (b.light[i] - a.light[i]) * t) as Vec3;
  out.spin = [0, 1, 2].map((i) => a.spin[i] + (b.spin[i] - a.spin[i]) * t) as Vec3;
  if (t > 0 && t < 1 && a.theme !== b.theme)
    out.theme = {
      ...near.theme,
      bg: hex(a.theme.bg, b.theme.bg, t),
      fg: hex(a.theme.fg, b.theme.fg, t),
      glow: hex(a.theme.glow, b.theme.glow, t),
    };
  return out;
}

/** Blend two param sets of the same shape (keys missing on one side snap; `ints` round). */
export function lerpParams(a: Params, b: Params, t: number, ints?: Set<string>): Params {
  const out: Params = { ...(t < 0.5 ? a : b) };
  for (const k of Object.keys(out)) {
    if (!(k in a && k in b)) continue;
    const v = a[k] + (b[k] - a[k]) * t;
    out[k] = ints?.has(k) ? Math.round(v) : v;
  }
  return out;
}
