/**
 * ascii.surf documentation capture harness.
 *
 * Served by the Vite dev server (http://localhost:31337/tools/capture/) so it
 * can import the real engine and the real BootRain component. Driven from
 * browser automation; PNG/GIF output is POSTed to the collector
 * (tools/capture/collect.mjs, :31339) which writes into docs/media/.
 *
 * window.__capture:
 *   shot(opts)        one themed still frame -> <out>.png
 *   record(opts)      a shape rotating/animating    -> <out>.gif + <out>.review.png
 *   boot(opts)        mount the real BootRain and record it -> boot.gif
 *   themesGrid(opts)  torus in all 12 themes       -> themes-grid.png
 *   sheet(opts)       labelled side-by-side stills -> <out>.png
 *   shapes()          registry ids (sanity check)
 *
 * shot/record also take image: "<name>" (a built-in SVG picture through the
 * real image importer), audio: "beat" (a synthetic 120 bpm signal written to
 * liveAudio — no mic in automation) and, for record, morph: { scenes, leg }.
 *
 * The draw path mirrors src/components/AsciiView.tsx (ramp palette, run-length
 * batching, mono flat rows, source colors) so captures look exactly like the app.
 */
import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { renderFrame, compileSurface, liveAudio } from "../../src/engine/renderer";
import { imageShape, sourceColors } from "../../src/engine/image";
import { loadImageGrid } from "../../src/app/imageSource";
import { lerpParams, lerpSettings } from "../../src/view";
import { findEntry, entryId } from "../../src/engine/registry";
import { defaultParams } from "../../src/engine/types";
import { CHARSETS } from "../../src/engine/presets";
import {
  buildRampRgb,
  buildRainbowRgb,
  buildPlasmaRgb,
  hexToRgb,
  PAL_STEPS,
} from "../../src/engine/exports";
import { THEMES } from "../../src/themes";
import { clampZoom, HOME_ANGLES } from "../../src/view";

const COLLECTOR = "http://localhost:31339";
const statusEl = document.getElementById("status");

function status(msg) {
  if (statusEl) statusEl.textContent = msg;
  console.log(`[capture] ${msg}`);
}

async function save(name, blob) {
  const res = await fetch(`${COLLECTOR}/save?name=${encodeURIComponent(name)}`, {
    method: "POST",
    body: blob,
  });
  if (!res.ok) throw new Error(`collector refused ${name}: ${res.status}`);
  const info = await res.json();
  status(`saved ${name} (${(info.bytes / 1024).toFixed(0)} kB)`);
  return info;
}

const FONT_STACK = 'ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace';

// --- settings ----------------------------------------------------------------

function baseSettings(over = {}) {
  return {
    fontSize: 11,
    charset: CHARSETS[0].chars,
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
    demoDwell: 8,
    gridOverlay: false,
    colorMode: "ramp",
    ...over,
  };
}

function resolveTheme(name) {
  const t = THEMES.find((x) => x.name.toLowerCase() === String(name).toLowerCase());
  if (!t) throw new Error(`no theme "${name}"`);
  return t;
}

function resolveCharset(token) {
  const c = CHARSETS.find((x) => x.name.toLowerCase() === String(token).toLowerCase());
  return c ? c.chars : token;
}

function makeRenderable(shapeId, paramOverrides = {}) {
  const entry = findEntry(shapeId);
  if (!entry) throw new Error(`no shape "${shapeId}"`);
  if (entry.tag === "native") {
    const params = defaultParams(entry.shape.params);
    return { tag: "native", shape: entry.shape, params: { ...params, ...paramOverrides } };
  }
  let fn = null;
  try {
    fn = compileSurface(entry.def);
  } catch {
    // compile error: keep fn null so the frame renders as an error surface
  }
  return { tag: "code", def: entry.def, fn };
}

// A drawn picture (no third-party photo needed): sunset over layered hills and sea.
const PICTURES = {
  sunset: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a3aa8"/><stop offset="0.4" stop-color="#e0559a"/>
      <stop offset="0.75" stop-color="#ff9a4a"/><stop offset="1" stop-color="#ffe08a"/>
    </linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#fffbe0"/><stop offset="0.6" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff9a3d"/></radialGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff9a52"/><stop offset="1" stop-color="#160f3a"/>
    </linearGradient>
  </defs>
  <rect width="800" height="380" fill="url(#sky)"/>
  <circle cx="400" cy="215" r="105" fill="url(#sun)"/>
  <path d="M0 320 L120 260 L230 310 L340 250 L470 320 L600 255 L700 295 L800 265 L800 380 L0 380Z" fill="#3a1d5c"/>
  <path d="M0 350 L150 305 L280 350 L420 315 L560 355 L690 320 L800 345 L800 380 L0 380Z" fill="#1c0f33"/>
  <rect y="380" width="800" height="180" fill="url(#sea)"/>
  <g fill="#ffe7a0" opacity="0.85">
    <rect x="330" y="395" width="140" height="6" rx="3"/><rect x="350" y="420" width="100" height="5" rx="2.5"/>
    <rect x="365" y="445" width="70" height="4" rx="2"/><rect x="378" y="470" width="44" height="3" rx="1.5"/>
  </g>
</svg>`,
};

/** The real importer path: picture → File → loadImageGrid → imageShape. */
async function imageRenderable(name, paramOverrides = {}) {
  const svg = PICTURES[name];
  if (!svg) throw new Error(`no picture "${name}"`);
  const { grid } = await loadImageGrid(new File([svg], `${name}.svg`, { type: "image/svg+xml" }));
  const shape = imageShape(name, grid);
  return { tag: "native", shape, params: { ...defaultParams(shape.params), ...paramOverrides } };
}

/** Synthetic 120 bpm signal: a bass kick every 0.5 s, mids and highs wobbling on top. */
function fakeAudio(t) {
  const kick = Math.exp(-((t * 2) % 1) * 6);
  liveAudio.on = true;
  for (let i = 0; i < 16; i++) {
    const f = i / 15;
    const wob = 0.5 + 0.5 * Math.sin(t * (2.3 + i * 0.7) + i * 1.9);
    liveAudio.bands[i] = Math.min(
      1,
      kick * (1 - f) * 0.9 + wob * (0.15 + 0.45 * f) * (0.6 + 0.4 * kick),
    );
  }
  const avg = (a, b) => liveAudio.bands.slice(a, b).reduce((x, y) => x + y, 0) / (b - a);
  liveAudio.bass = avg(0, 3);
  liveAudio.mid = avg(3, 10);
  liveAudio.high = avg(10, 16);
  liveAudio.level = avg(0, 16);
}

function resetAudio() {
  Object.assign(liveAudio, { on: false, level: 0, bass: 0, mid: 0, high: 0 });
  liveAudio.bands.fill(0);
}

// --- drawing (mirrors AsciiView's paint path) --------------------------------

function makeStage(width, height, fontSize) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const font = `${fontSize}px ${FONT_STACK}`;
  ctx.font = font;
  const cw = ctx.measureText("M").width;
  const ch = fontSize * 1.15;
  const cols = Math.max(8, Math.floor(width / cw));
  const rows = Math.max(4, Math.floor(height / ch));
  return {
    canvas,
    ctx,
    font,
    cw,
    ch,
    cols,
    rows,
    width,
    height,
    ox: (width - cols * cw) / 2,
    oy: (height - rows * ch) / 2,
  };
}

function hasInk(line) {
  for (let i = 0; i < line.length; i++) if (line[i] !== " ") return true;
  return false;
}

function drawPalette(theme, colorMode, phase) {
  const rgb = ([r, g, b]) => `rgb(${r},${g},${b})`;
  if (colorMode === "plasma") return buildPlasmaRgb(theme.fg, phase).map(rgb);
  if (colorMode === "rainbow") return buildRainbowRgb().map(rgb);
  return buildRampRgb(theme.bg, theme.fg, theme.glow).map(rgb);
}

function drawFrame(stage, res, theme, colorMode, phase) {
  const { ctx, cols, rows, ox, oy, width: W, height: H, ch, cw } = stage;
  ctx.textBaseline = "top";
  const src = colorMode === "source" ? sourceColors(cols, rows) : null;
  if (src) {
    // the picture's own colors, batched in runs of the same 5-bit color like the app
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);
    const q = (o) => ((src[o] >> 3) << 10) | ((src[o + 1] >> 3) << 5) | (src[o + 2] >> 3);
    for (let row = 0; row < rows; row++) {
      const line = res.chars[row];
      if (!line) continue;
      let c = 0;
      while (c < cols) {
        if (line[c] === " ") {
          c++;
          continue;
        }
        const o = (row * cols + c) * 3;
        let end = c + 1;
        while (end < cols && line[end] !== " " && q((row * cols + end) * 3) === q(o)) end++;
        ctx.fillStyle = `rgb(${src[o]},${src[o + 1]},${src[o + 2]})`;
        ctx.fillText(c + 1 === end ? line[c] : line.slice(c, end), ox + c * cw, oy + row * ch);
        c = end;
      }
    }
    return;
  }
  if (theme.mode === "mono" && (colorMode === "ramp" || colorMode === "source")) {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = theme.fg;
    for (let row = 0; row < rows; row++) {
      const line = res.chars[row];
      if (!line || !hasInk(line)) continue;
      ctx.fillText(line, ox, oy + row * ch);
    }
    return;
  }
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);
  const palette = drawPalette(theme, colorMode, phase);
  const maxIdx = PAL_STEPS - 1;
  for (let row = 0; row < rows; row++) {
    const line = res.chars[row];
    if (!line) continue;
    const base = row * cols;
    let c = 0;
    while (c < cols) {
      if (line[c] === " ") {
        c++;
        continue;
      }
      const li = res.lum[base + c];
      const idx = Math.max(0, Math.min(maxIdx, Math.round(li * maxIdx)));
      let end = c + 1;
      while (end < cols && line[end] !== " ") {
        const lj = res.lum[base + end];
        const jdx = Math.max(0, Math.min(maxIdx, Math.round(lj * maxIdx)));
        if (jdx !== idx) break;
        end++;
      }
      ctx.fillStyle = palette[idx];
      ctx.fillText(c + 1 === end ? line[c] : line.slice(c, end), ox + c * cw, oy + row * ch);
      c = end;
    }
  }
}

function renderOpts(stage, s, angles, time, dt) {
  return {
    cols: stage.cols,
    rows: stage.rows,
    angleX: angles[0],
    angleY: angles[1],
    angleZ: angles[2],
    zoom: clampZoom(s.zoom),
    light: s.light,
    charset: s.charset,
    samplesU: s.samples,
    samplesV: s.samplesV > 0 ? s.samplesV : s.samples,
    aspect: stage.ch / stage.cw,
    time,
    dt,
    projection: s.projection,
    fov: s.fov,
    camDist: s.camDist,
    ambient: s.ambient,
    diffuse: s.diffuse,
    specular: s.specular,
    shininess: s.shininess,
    pointSize: s.pointSize,
    jitter: s.jitter,
    persistence: s.persistence,
    fog: s.fog,
    dither: s.dither,
    edges: s.edges,
    mouse: { x: 0.5, y: 0.5, down: false },
  };
}

function gifPalette(theme, colorMode, phase) {
  if (colorMode === "plasma") return [hexToRgb(theme.bg), ...buildPlasmaRgb(theme.fg, phase)];
  if (colorMode === "rainbow") return [hexToRgb(theme.bg), ...buildRainbowRgb()];
  if (theme.mode === "mono") return [hexToRgb(theme.bg), hexToRgb(theme.fg)];
  return [hexToRgb(theme.bg), ...buildRampRgb(theme.bg, theme.fg, theme.glow)];
}

// --- public API ---------------------------------------------------------------

/** Render one still onto a fresh stage (shared by shot and sheet). */
async function still(opts) {
  const {
    shape,
    image,
    theme: themeName,
    colorMode = "ramp",
    charset = "Classic",
    angles = [...HOME_ANGLES],
    zoom = 1,
    width = 640,
    height = 480,
    fontSize = 11,
    time = 1.0,
    warmup = 0,
    set = {},
    params = {},
  } = opts;
  const theme = resolveTheme(themeName);
  const s = baseSettings({
    theme,
    charset: resolveCharset(charset),
    colorMode,
    zoom,
    fontSize: set.fontSize ?? fontSize,
    ...set,
  });
  const stage = makeStage(width, height, s.fontSize);
  const r = image ? await imageRenderable(image, params) : makeRenderable(shape, params);
  for (let i = 0; i < Math.round(warmup * 15); i++)
    renderFrame(r, renderOpts(stage, s, angles, i / 15, 1 / 15));
  const res = renderFrame(r, renderOpts(stage, s, angles, warmup + time, 1 / 15));
  drawFrame(stage, res, theme, colorMode, time);
  return { stage, theme };
}

/** One still frame: { shape | image, theme, colorMode?, charset?, angles?, zoom?, width?, height?, fontSize?, time?, out, set?, params? } */
async function shot(opts) {
  const { stage } = await still(opts);
  const blob = await new Promise((resolve2) => stage.canvas.toBlob(resolve2, "image/png"));
  return save(opts.out, blob);
}

/** Labelled stills side by side: { panels: [{ label, ...shot opts }], cellW?, cellH?, out } */
async function sheet(opts) {
  const { panels, cellW = 420, cellH = 320, out } = opts;
  const pad = 2;
  const comp = document.createElement("canvas");
  comp.width = cellW * panels.length + pad * (panels.length + 1);
  comp.height = cellH + pad * 2;
  const ctx = comp.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, comp.width, comp.height);
  for (let i = 0; i < panels.length; i++) {
    const { label, ...p } = panels[i];
    const { stage, theme } = await still({ ...p, width: cellW, height: cellH });
    const x = pad + i * (cellW + pad);
    ctx.drawImage(stage.canvas, x, pad);
    ctx.font = `11px ${FONT_STACK}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = theme.fg;
    ctx.globalAlpha = 0.85;
    ctx.fillText(label.toUpperCase(), x + 10, pad + cellH - 10);
    ctx.globalAlpha = 1;
  }
  const blob = await new Promise((resolve2) => comp.toBlob(resolve2, "image/png"));
  return save(out, blob);
}

/**
 * Animated capture: { shape, theme, colorMode?, charset?, angles?, spin?,
 * duration?, fps?, warmup?, width?, height?, zoom?, out, set?, params? }.
 * Frames advance dt=1/fps each step (stateful sims animate; angles integrate
 * spin) — not wall-clock, so the GIF is exactly duration*fps frames.
 */
async function record(opts) {
  const {
    shape,
    image,
    audio,
    morph,
    theme: themeName,
    colorMode = "ramp",
    charset = "Classic",
    angles = [...HOME_ANGLES],
    spin = [0, 0.785, 0],
    duration = 8,
    fps = 15,
    warmup = 0,
    width = 560,
    height = 420,
    zoom = 1,
    out,
    set = {},
    params = {},
  } = opts;
  const theme = resolveTheme(themeName);
  const s = baseSettings({
    theme,
    charset: resolveCharset(charset),
    colorMode,
    zoom,
    ...set,
  });
  const stage = makeStage(width, height, s.fontSize);
  const r = image ? await imageRenderable(image, params) : makeRenderable(shape, params);
  const a = [...angles];
  // morph: scenes of the same shape, each { theme?, set?, params? }; rest then tween like useMorph
  const scenes = morph?.scenes.map((sc) => ({
    s: { ...s, ...(sc.theme ? { theme: resolveTheme(sc.theme) } : {}), ...sc.set },
    p: { ...r.params, ...sc.params },
  }));
  const at = (t) => {
    if (!scenes) return { s, theme };
    const leg = morph.leg ?? 3;
    const k = Math.floor(t / leg) % scenes.length;
    const x = (t % leg) / leg;
    const w = x < 0.35 ? 0 : ((y) => y * y * (3 - 2 * y))((x - 0.35) / 0.65);
    const A = scenes[k],
      B = scenes[(k + 1) % scenes.length];
    if (r.params) r.params = lerpParams(A.p, B.p, w);
    const ms = lerpSettings(A.s, B.s, w);
    return { s: ms, theme: ms.theme };
  };
  // colors that change per frame (picture, morphing theme) get a per-frame palette
  const adaptive = colorMode === "source" || !!morph;

  try {
    for (let i = 0; i < Math.round(warmup * fps); i++) {
      if (audio) fakeAudio(i / fps);
      renderFrame(r, renderOpts(stage, s, a, i / fps, 1 / fps));
    }

    const total = Math.round(duration * fps);
    const delay = Math.round(1000 / fps);
    const reviewIdx = Math.floor(total * 0.45);
    const enc = GIFEncoder();
    let reviewPromise = null;
    let fixedPalette = null;

    for (let i = 0; i < total; i++) {
      const t = warmup + i / fps;
      a[0] += spin[0] / fps;
      a[1] += spin[1] / fps;
      a[2] += spin[2] / fps;
      if (audio) fakeAudio(t);
      const cur = at(i / fps);
      const opt = renderOpts(stage, cur.s, a, t, 1 / fps);
      // the app's audio pulse: the bass kicks the zoom
      if (audio) opt.zoom = cur.s.zoom * (1 + (cur.s.audioPulse ?? 0.5) * liveAudio.bass * 0.4);
      const res = renderFrame(r, opt);
      const phase = colorMode === "plasma" ? t : 0;
      drawFrame(stage, res, cur.theme, colorMode, phase);
      if (adaptive) {
        const { data } = stage.ctx.getImageData(0, 0, width, height);
        const pal = quantize(data, 256);
        enc.writeFrame(applyPalette(data, pal), width, height, {
          palette: pal,
          delay,
          first: i === 0,
        });
      } else if (i === 0 || colorMode === "plasma") {
        if (i === 0 && colorMode !== "plasma") fixedPalette = gifPalette(theme, colorMode, 0);
        const pal = colorMode === "plasma" ? gifPalette(theme, colorMode, t) : fixedPalette;
        const { data } = stage.ctx.getImageData(0, 0, width, height);
        enc.writeFrame(applyPalette(data, pal), width, height, {
          palette: pal,
          delay,
          first: i === 0,
        });
      } else {
        const { data } = stage.ctx.getImageData(0, 0, width, height);
        enc.writeFrame(applyPalette(data, fixedPalette), width, height, { delay });
      }
      if (i === reviewIdx) {
        reviewPromise = new Promise((resolve2) => stage.canvas.toBlob(resolve2, "image/png"));
      }
    }
    enc.finish();
    if (reviewPromise) await save(`${out}.review.png`, await reviewPromise);
    const blob = new Blob([enc.bytes()], { type: "image/gif" });
    return save(`${out}.gif`, blob);
  } finally {
    if (audio) resetAudio();
  }
}

/** Record the real BootRain component: { width?, height?, fps?, duration?, out? } */
async function boot(opts = {}) {
  const { width = 800, height = 500, fps = 15, duration = 1.3, out = "boot.gif" } = opts;
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { default: BootRain } = await import("../../src/components/BootRain.tsx");
  const host = document.getElementById("boot-host");
  const root = createRoot(host);
  root.render(React.createElement(BootRain));
  await new Promise((r) => setTimeout(r, 80));
  const src = host.querySelector("canvas");
  if (!src) throw new Error("BootRain canvas not found");

  const cap = document.createElement("canvas");
  cap.width = width;
  cap.height = height;
  const ctx = cap.getContext("2d", { willReadFrequently: true });

  // seed the global palette from one live frame (rain colors are constant)
  ctx.drawImage(src, 0, 0, width, height);
  const seed = ctx.getImageData(0, 0, width, height);
  const palette = quantize(seed.data, 32);

  const total = Math.max(4, Math.round(duration * fps));
  const enc = GIFEncoder();
  const delay = Math.round(1000 / fps);
  for (let i = 0; i < total; i++) {
    ctx.drawImage(src, 0, 0, width, height);
    // composite the caption (the real one is DOM text over the canvas)
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = `10px ${FONT_STACK}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "3.5px";
    const label = "ascii.surf · booting";
    const tw = ctx.measureText(label).width;
    const cx = width / 2 - 4;
    const cy = height - 24;
    ctx.fillStyle = "rgba(0,255,65,0.7)";
    ctx.fillText(label, cx, cy);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.fillStyle = "#00ff41";
    ctx.fillRect(cx + tw / 2 + 4, cy - 9, 6, 10);
    ctx.textAlign = "start";
    const { data } = ctx.getImageData(0, 0, width, height);
    enc.writeFrame(applyPalette(data, palette), width, height, {
      palette,
      delay,
      first: i === 0,
    });
    await new Promise((r) => setTimeout(r, delay));
  }
  enc.finish();
  root.unmount();
  const blob = new Blob([enc.bytes()], { type: "image/gif" });
  return save(out, blob);
}

/** Torus in all 12 themes as a 4x3 contact sheet: { shape?, angles?, out? } */
async function themesGrid(opts = {}) {
  const {
    shape = "torus",
    angles = [0.9, 0.4, 0],
    zoom = 1.08,
    out = "themes-grid.png",
    cellW = 480,
    cellH = 300,
    fontSize = 10,
  } = opts;
  const per = [];
  for (const theme of THEMES) {
    const stage = makeStage(cellW, cellH, fontSize);
    const s = baseSettings({ theme, zoom });
    const r = makeRenderable(shape);
    const res = renderFrame(r, renderOpts(stage, s, angles, 1.2, 0));
    drawFrame(stage, res, theme, "ramp", 0);
    per.push({ stage, theme });
  }
  const pad = 2;
  const W = cellW * 4 + pad * 5;
  const H = cellH * 3 + pad * 5;
  const comp = document.createElement("canvas");
  comp.width = W;
  comp.height = H;
  const ctx = comp.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  per.forEach(({ stage, theme }, i) => {
    const x = pad + (i % 4) * (cellW + pad);
    const y = pad + Math.floor(i / 4) * (cellH + pad);
    ctx.drawImage(stage.canvas, x, y);
    ctx.font = `11px ${FONT_STACK}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = theme.fg;
    ctx.globalAlpha = 0.85;
    ctx.fillText(theme.name.toUpperCase(), x + 10, y + cellH - 10);
    ctx.globalAlpha = 1;
  });
  const blob = await new Promise((resolve2) => comp.toBlob(resolve2, "image/png"));
  return save(out, blob);
}

/** Batch runner for automation: window.__capture.run(jobs) processes
 * sequentially in the page (evaluate() has a 3s cap) and reports progress via
 * window.__capture.state(). jobs: [{ kind: "record"|"shot"|"boot"|"grid", ...opts }] */
const runner = {
  busy: false,
  done: [],
  failed: [],
  current: null,
  async run(jobs) {
    if (runner.busy) throw new Error("runner already busy");
    runner.busy = true;
    runner.done = [];
    runner.failed = [];
    try {
      for (const job of jobs) {
        const { kind, ...opts } = job;
        runner.current = `${kind}:${opts.out ?? opts.shape ?? ""}`;
        status(`run ${runner.done.length + 1}/${jobs.length} ${runner.current}`);
        try {
          if (kind === "record") await record(opts);
          else if (kind === "shot") await shot(opts);
          else if (kind === "boot") await boot(opts);
          else if (kind === "grid") await themesGrid(opts);
          else if (kind === "sheet") await sheet(opts);
          else throw new Error(`unknown kind ${kind}`);
          runner.done.push(runner.current);
        } catch (err) {
          runner.failed.push(`${runner.current}: ${err?.message ?? err}`);
          console.error(err);
        }
      }
    } finally {
      runner.busy = false;
      runner.current = null;
      status(`run finished: ${runner.done.length} ok, ${runner.failed.length} failed`);
    }
  },
  state() {
    return { ...runner };
  },
};

function shapes() {
  const ids = [
    "torus",
    "trefoil",
    "klein",
    "dini",
    "tesseract",
    "menger",
    "lorenz",
    "heart",
    "gyroid",
    "mobius",
    "sierpinski",
    "supershape",
    "torusknot",
    "shader-tunnel",
  ];
  return (
    THEMES.map((t) => t.name).join(",") +
    " | " +
    ids.map((id) => (findEntry(id) ? entryId(findEntry(id)) : `MISSING:${id}`)).join(",")
  );
}

window.__capture = {
  shot,
  record,
  boot,
  themesGrid,
  sheet,
  shapes,
  run: runner.run,
  state: runner.state,
  status,
};
status("harness ready");
