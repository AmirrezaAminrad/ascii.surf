import { describe, expect, it } from "vitest";
import { lerpParams, lerpSettings, viewSig } from "./view";
import type { ViewSettings } from "./types";
import { THEMES } from "./themes";

// The idle-frame skip in AsciiView redraws ONLY when this signature changes
// (for static geometry). Every field that can alter a drawn frame must be
// reflected here — these tests pin that guarantee.
const SETTINGS: ViewSettings = {
  fontSize: 13,
  charset: " .:-=+*#%@",
  light: [0.4, 0.6, -1],
  zoom: 1,
  speed: 1,
  autoRotate: true,
  samples: 160,
  samplesV: 0,
  theme: THEMES[0],
  spin: [0.6, 1.0, 0.25],
  paused: false,
  timeScale: 1,
  projection: "perspective",
  fov: 2.4,
  camDist: 5,
  ambient: 0.12,
  diffuse: 0.88,
  specular: 0,
  shininess: 24,
  pointSize: 1,
  jitter: 0,
  persistence: 0,
  fog: 0,
  dither: 0,
  edges: 0,
  debug: false,
  demoDwell: 8,
  gridOverlay: false,
  pngScale: 1,
  pngTransparent: false,
  colorMode: "ramp",
  audioPulse: 0.5,
};

const ANGLES: [number, number, number] = [0.6, 0.4, 0];
const sig = (
  s: ViewSettings = SETTINGS,
  a: [number, number, number] = ANGLES,
  cols = 134,
  rows = 53,
) => viewSig(cols, rows, a, s);

describe("viewSig (idle-skip frame signature)", () => {
  it("is stable for identical inputs", () => {
    expect(sig()).toBe(sig());
  });

  it("changes when a drawn-frame input changes", () => {
    const mutations: Array<(s: ViewSettings) => void> = [
      (s) => {
        s.zoom = 1.1;
      },
      (s) => {
        s.fov = 2.5;
      },
      (s) => {
        s.camDist = 4.5;
      },
      (s) => {
        s.projection = "ortho";
      },
      (s) => {
        s.light = [0.5, 0.6, -1];
      },
      (s) => {
        s.ambient = 0.2;
      },
      (s) => {
        s.diffuse = 0.9;
      },
      (s) => {
        s.specular = 0.5;
      },
      (s) => {
        s.shininess = 8;
      },
      (s) => {
        s.pointSize = 2;
      },
      (s) => {
        s.jitter = 0.5;
      },
      (s) => {
        s.persistence = 0.5;
      },
      (s) => {
        s.fog = 0.3;
      },
      (s) => {
        s.dither = 0.5;
      },
      (s) => {
        s.edges = 0.5;
      },
      (s) => {
        s.samples = 128;
      },
      (s) => {
        s.samplesV = 100;
      },
      (s) => {
        s.charset = " .oO@";
      },
      (s) => {
        s.theme = THEMES[1];
      },
      (s) => {
        s.colorMode = "rainbow";
      },
    ];
    for (const mutate of mutations) {
      const s = { ...SETTINGS };
      mutate(s);
      expect(sig(s), `signature must react to ${String(mutate)}`).not.toBe(sig());
    }
  });

  it("changes when angles or grid size change", () => {
    expect(sig(SETTINGS, [0.7, 0.4, 0])).not.toBe(sig());
    expect(sig(SETTINGS, ANGLES, 120, 53)).not.toBe(sig());
    expect(sig(SETTINGS, ANGLES, 134, 40)).not.toBe(sig());
  });

  it("ignores fields that cannot alter a frame", () => {
    const s = { ...SETTINGS, debug: !SETTINGS.debug, speed: 2, paused: !SETTINGS.paused };
    // time-advance inputs (speed/paused) only matter for non-static geometry,
    // which the separate static-geometry gate covers
    expect(sig(s)).toBe(sig());
  });
});

describe("lerpSettings / lerpParams (scene morph)", () => {
  const b: ViewSettings = {
    ...SETTINGS,
    zoom: 3,
    fontSize: 20,
    samples: 201,
    charset: "01",
    light: [1, 1, 1],
    theme: { ...THEMES[1] },
  };
  const a: ViewSettings = { ...SETTINGS, zoom: 1, samples: 100, theme: { ...THEMES[0] } };

  it("returns each end's own values at t = 0 and 1", () => {
    expect(lerpSettings(a, b, 0).theme).toBe(a.theme);
    expect(lerpSettings(a, b, 1).theme).toBe(b.theme);
    expect(lerpSettings(a, b, 1).zoom).toBe(3);
  });

  it("blends numbers and colors, rounds ints, snaps discrete fields at the midpoint", () => {
    const m = lerpSettings(a, b, 0.25);
    expect(m.zoom).toBeCloseTo(1.5);
    expect(m.samples).toBe(125);
    expect(m.fontSize).toBe(a.fontSize);
    expect(m.charset).toBe(a.charset);
    expect(lerpSettings(a, b, 0.75).charset).toBe("01");
    expect(m.light[0]).toBeCloseTo(0.4 + 0.6 * 0.25);
    expect(m.theme.bg).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("snaps theme colors it can't blend (alpha hex) instead of producing NaN", () => {
    const glowA = { ...a, theme: { ...a.theme, glow: "#00ff0088" } };
    expect(lerpSettings(glowA, b, 0.25).theme.glow).toBe("#00ff0088");
    expect(lerpSettings(glowA, b, 0.75).theme.glow).toBe(b.theme.glow);
  });

  it("blends shared params and rounds int ones", () => {
    const p = lerpParams({ r: 0, n: 2, only: 5 }, { r: 1, n: 5 }, 0.5, new Set(["n"]));
    expect(p.r).toBeCloseTo(0.5);
    expect(p.n).toBe(4); // 3.5 rounds up
    expect(p.only).toBeUndefined(); // t >= 0.5 snaps to b's key set
  });
});
