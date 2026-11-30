import { describe, expect, it } from "vitest";
import { applyEdges, applyGlyphs, charsFromLum, ditherLum, renderFrame } from "./renderer";
import { textMask } from "./textmask";
import { imageShape } from "./image";

const A = ".,-~:;=!*#$@";

function grid(cols: number, rows: number, fill: (c: number, r: number) => number): Float32Array {
  const lum = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) lum[r * cols + c] = fill(c, r);
  return lum;
}

describe("ditherLum", () => {
  it("quantizes to the requested bands, keeps empty cells and never mutates its input", () => {
    const lum = grid(16, 8, (c) => (c === 0 ? -1 : c / 15));
    const copy = lum.slice();
    const out = ditherLum(lum, 16, 8, 1); // 1-bit
    expect(lum).toEqual(copy);
    for (let i = 0; i < out.length; i++) {
      if (lum[i] < 0) expect(out[i]).toBe(-1);
      else expect([0, 1]).toContain(out[i]);
    }
    // a mid-gray field breaks into a pattern of both levels
    const mid = ditherLum(
      grid(8, 8, () => 0.5),
      8,
      8,
      1,
    );
    const ones = Array.from(mid).filter((v) => v === 1).length;
    expect(ones).toBeGreaterThan(16);
    expect(ones).toBeLessThan(48);
  });
});

describe("applyEdges", () => {
  const cols = 12,
    rows = 6;
  const draw = (lum: Float32Array, s = 1) =>
    applyEdges(charsFromLum(lum, cols, rows, A), lum, cols, rows, 1, s);

  it("is a no-op at strength 0", () => {
    const lum = grid(cols, rows, (c) => (c < 6 ? 0 : 1));
    const base = charsFromLum(lum, cols, rows, A);
    expect(applyEdges(base, lum, cols, rows, 1, 0)).toBe(base);
  });

  it("draws | along a vertical edge and - along a horizontal one", () => {
    expect(draw(grid(cols, rows, (c) => (c < 6 ? 0 : 1))).join("")).toContain("|");
    const h = draw(grid(cols, rows, (_c, r) => (r < 3 ? 0 : 1))).join("");
    expect(h).toContain("-");
    expect(h).not.toContain("|");
  });

  it("draws / and \\ on the two diagonals (screen y points down)", () => {
    expect(draw(grid(cols, rows, (c, r) => (c + r > 8 ? 1 : 0))).join("")).toContain("/");
    expect(draw(grid(cols, rows, (c, r) => (c - r > 3 ? 1 : 0))).join("")).toContain("\\");
  });

  it("keeps empty cells empty", () => {
    const lum = grid(cols, rows, (c) => (c < 6 ? -1 : 1));
    for (const line of draw(lum)) expect(line.slice(0, 6)).toBe("      ");
  });
});

describe("planar supersampling", () => {
  it("keeps a thin strand over an empty (NaN) background visible", () => {
    // a vertical line narrower than a cell: some of each cell's 4 sub-samples miss it
    const def = {
      id: "thin",
      name: "thin",
      kind: "planar" as const,
      code: "return abs(u - 0.013) < 0.02 ? 1 : NaN;",
      span: 4,
      description: "",
    };
    const res = renderFrame(
      { tag: "code", def, fn: null },
      {
        cols: 40,
        rows: 10,
        angleX: 0,
        angleY: 0,
        angleZ: 0,
        zoom: 1,
        light: [0, 0, 1],
        charset: A,
        samplesU: 10,
        samplesV: 10,
        aspect: 2,
        time: 0,
      },
    );
    // the strand never covers all 4 sub-samples of a cell, so a NaN-poisoned max drew nothing
    expect(res.points).toBeGreaterThan(0);
    for (const line of res.chars) expect(line.trim()).toMatch(/^@{1,2}$/);
  });

  it("coerces boolean returns like the old Math.max did (false = lit dark, not empty)", () => {
    const def = {
      id: "bool",
      name: "bool",
      kind: "planar" as const,
      code: "return u >= 0 && 0.8;",
      span: 4,
      description: "",
    };
    const res = renderFrame(
      { tag: "code", def, fn: null },
      {
        cols: 8,
        rows: 2,
        angleX: 0,
        angleY: 0,
        angleZ: 0,
        zoom: 1,
        light: [0, 0, 1],
        charset: A,
        samplesU: 10,
        samplesV: 10,
        aspect: 2,
        time: 0,
      },
    );
    expect(Array.from(res.lum).every((l) => l >= 0)).toBe(true);
  });
});

describe("imageShape", () => {
  it("maps the source grid through contrast / invert and keeps transparency empty", () => {
    const src = new Float32Array([0, 0.5, 1, -1]);
    const shape = imageShape("test", () => src);
    const out = new Float32Array(4);
    const p = { contrast: 1, brightness: 0, gamma: 1, invert: 0 };
    shape.planar!(p, 0, 4, 1, 2, out);
    expect(Array.from(out)).toEqual([0, 0.5, 1, -1]);
    shape.planar!({ ...p, invert: 1 }, 0, 4, 1, 2, out);
    expect(Array.from(out)).toEqual([1, 0.5, 0, -1]);
    shape.planar!({ ...p, contrast: 3 }, 0, 4, 1, 2, out);
    expect(out[0]).toBe(0);
    expect(out[2]).toBe(1);
  });
});

describe("explicit glyphs", () => {
  it("applyGlyphs overrides only non-zero cells and reuses untouched rows", () => {
    const chars = ["....", "...."];
    const g = new Uint16Array(8);
    g[5] = "A".charCodeAt(0);
    const out = applyGlyphs(chars, g, 4, 2);
    expect(out).toEqual(["....", ".A.."]);
    expect(out[0]).toBe(chars[0]);
    expect(applyGlyphs(chars, new Uint16Array(8), 4, 2)).toBe(chars);
  });

  it("textMask lays a word out in block letters indexed by letter", () => {
    const m = textMask("HI", 40, 20, 2);
    const idx = Array.from(m.index);
    expect(idx.filter((k) => k === 0).length).toBeGreaterThan(10); // H is many cells
    expect(idx.filter((k) => k === 1).length).toBeGreaterThan(5); // so is I
    expect(idx.filter((k) => k > 1).length).toBe(0);
    // a grid too small for block letters falls back to one cell per letter
    expect(Array.from(textMask("HI", 4, 3, 2).index).filter((k) => k >= 0)).toEqual([0, 1]);
    // uppercasing keeps one char per input char, so indices still line up ("ß" → "SS" would not)
    expect(textMask("straße", 60, 20, 2).text).toBe("STRAßE");
    // astral chars become "?" + gap, so no lone surrogate reaches a glyph cell
    expect(textMask("a\u{1F30A}b", 60, 20, 2).text).toBe("A? B");
  });

  it("a sim's glyph writes reach the frame's chars", () => {
    const def = {
      id: "glyph-sim",
      name: "glyph sim",
      kind: "sim" as const,
      description: "",
      code: `return {
  step() {},
  planar(cols, rows, aspect, out, pointer, glyphs) {
    out[0] = 1; glyphs[0] = 90; // "Z"
    out[1] = 1;                 // ramp glyph
  },
};`,
    };
    const res = renderFrame(
      { tag: "code", def, fn: null },
      {
        cols: 4,
        rows: 1,
        angleX: 0,
        angleY: 0,
        angleZ: 0,
        zoom: 1,
        light: [0, 0, 1],
        charset: A,
        samplesU: 4,
        samplesV: 4,
        aspect: 2,
        time: 0,
      },
    );
    expect(res.chars[0]).toBe("Z@  ");
  });
});
