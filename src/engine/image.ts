/**
 * Image import: any picture (or a live video / webcam frame) as a character
 * grid. The browser side (app/imageSource.ts) decodes and resamples the source
 * to the cell grid; this module stays DOM-free so the engine still typechecks
 * for the CLI.
 */
import type { Shape } from "./types";

/** The runtime-imported image's shape id — a virtual entry, never persisted. */
export const IMAGE_ID = "custom-image";

/** Luminance 0..1 per cell for a cols × rows grid (-1 = transparent / outside the picture). */
export type LumGrid = (cols: number, rows: number, aspect: number) => Float32Array;

/**
 * The active source's per-cell colors (rgb triplets, cols × rows × 3), written
 * by the sampler alongside the luminance — the "source" color mode reads it.
 */
export const sourceRgb = { data: new Uint8ClampedArray(0), cols: 0, rows: 0 };

/** The source colors when they match this grid, else null (no source sampled yet / resized). */
export function sourceColors(cols: number, rows: number): Uint8ClampedArray | null {
  return sourceRgb.cols === cols && sourceRgb.rows === rows && sourceRgb.data.length > 0
    ? sourceRgb.data
    : null;
}

export function imageShape(name: string, grid: LumGrid, live = false): Shape {
  return {
    id: IMAGE_ID,
    name,
    category: "Shaders",
    description: live
      ? "Live source — every cell samples the current video frame."
      : "Imported image — every cell samples the picture's brightness.",
    animated: live, // a live source changes every frame: never idle-skip it
    params: [
      { key: "contrast", label: "contrast", min: 0.2, max: 3, step: 0.05, def: 1.2 },
      { key: "brightness", label: "brightness", min: -0.5, max: 0.5, step: 0.01, def: 0 },
      { key: "gamma", label: "gamma", min: 0.3, max: 3, step: 0.05, def: 1 },
      { key: "invert", label: "invert", min: 0, max: 1, step: 1, def: 0, int: true },
    ],
    planar(p, _t, cols, rows, aspect, out) {
      const src = grid(cols, rows, aspect);
      const g = 1 / Math.max(0.05, p.gamma);
      for (let i = 0; i < cols * rows; i++) {
        const l = src[i];
        if (!(l >= 0)) {
          out[i] = -1;
          continue;
        }
        let v = (Math.pow(l, g) - 0.5) * p.contrast + 0.5 + p.brightness;
        if (p.invert >= 0.5) v = 1 - v;
        out[i] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    },
  };
}
