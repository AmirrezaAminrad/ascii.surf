/**
 * Embeddable player: captured frames packed into one self-contained HTML file
 * that plays the animation on a canvas — no engine, no network. The payload is
 * JSON, gzipped and base64'd by the app (CompressionStream); the page inflates
 * it with DecompressionStream. Pure string building here, so it is testable.
 */

export interface CapturedFrame {
  chars: string[]; // rows, each `cols` long
  rgb: Uint8ClampedArray; // cols × rows × 3, the color each cell was drawn in
}

export interface PlayerData {
  cols: number;
  rows: number;
  fps: number;
  bg: string;
  pal: string[]; // "rrggbb"
  w: 1 | 2; // chars per cell color index
  f: { t: string; c: string }[]; // rows joined by "\n", color indices
}

export const IDX_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

const hex2 = (v: number) => v.toString(16).padStart(2, "0");

/** Dedupe cell colors into one palette; above 4096 colors, quantize to 4 bits per channel. */
export function packFrames(frames: CapturedFrame[], fps: number, bg: string): PlayerData {
  const rows = frames[0]?.chars.length ?? 0;
  const cols = frames[0]?.chars[0]?.length ?? 0;
  const n = cols * rows;
  const build = (mask: number) => {
    const map = new Map<number, number>();
    const idx = frames.map((fr) => {
      const out = new Uint16Array(n);
      for (let i = 0; i < n; i++) {
        const o = i * 3;
        const key =
          ((fr.rgb[o] & mask) << 16) | ((fr.rgb[o + 1] & mask) << 8) | (fr.rgb[o + 2] & mask);
        let k = map.get(key);
        if (k === undefined) map.set(key, (k = map.size));
        out[i] = k;
      }
      return out;
    });
    return { map, idx };
  };
  let { map, idx } = build(0xff);
  if (map.size > 4096) ({ map, idx } = build(0xf0));
  const w: 1 | 2 = map.size <= 64 ? 1 : 2;
  const A = IDX_ALPHABET;
  const pal = [...map.keys()].map((k) => hex2(k >> 16) + hex2((k >> 8) & 255) + hex2(k & 255));
  const f = frames.map((fr, j) => {
    let c = "";
    for (let i = 0; i < n; i++) {
      const k = idx[j][i];
      c += w === 1 ? A[k] : A[k >> 6] + A[k & 63];
    }
    return { t: fr.chars.join("\n"), c };
  });
  return { cols, rows, fps, bg: /^#[0-9a-f]{3,8}$/i.test(bg) ? bg : "#000000", pal, w, f };
}

/** The player page around a base64 gzip payload (base64 never contains `<`, so it's script-safe). */
export function playerHtml(b64: string, bg: string, title: string): string {
  const safeBg = /^#[0-9a-f]{3,8}$/i.test(bg) ? bg : "#000000";
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safeTitle} · ascii.surf</title>
<style>html,body{margin:0;height:100%;background:${safeBg}}canvas{display:block;width:100%;height:100%;object-fit:contain}</style>
</head><body><canvas aria-label="${safeTitle} — animated ASCII"></canvas>
<script id="d" type="application/octet-stream">${b64}</script>
<script>
(async () => {
  const raw = Uint8Array.from(atob(document.getElementById("d").textContent.trim()), (c) => c.charCodeAt(0));
  const D = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).json();
  const A = "${IDX_ALPHABET}", V = {};
  for (let k = 0; k < 64; k++) V[A[k]] = k;
  const at = D.w === 1 ? (s, j) => V[s[j]] : (s, j) => V[s[2 * j]] * 64 + V[s[2 * j + 1]];
  const pal = D.pal.map((h) => "#" + h);
  const cv = document.querySelector("canvas"), x = cv.getContext("2d");
  const fs = 14, font = fs + "px ui-monospace,'Cascadia Mono',Menlo,Consolas,monospace";
  x.font = font;
  const cw = x.measureText("M").width, ch = fs * 1.15, dpr = window.devicePixelRatio || 1;
  cv.width = Math.ceil(D.cols * cw * dpr);
  cv.height = Math.ceil(D.rows * ch * dpr);
  let i = 0;
  const draw = () => {
    const f = D.f[i];
    i = (i + 1) % D.f.length;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.fillStyle = D.bg;
    x.fillRect(0, 0, D.cols * cw, D.rows * ch);
    x.font = font;
    x.textBaseline = "top";
    const lines = f.t.split("\\n");
    for (let r = 0; r < lines.length; r++) {
      const line = lines[r];
      let c = 0;
      while (c < line.length) {
        if (line[c] === " ") { c++; continue; }
        const k = at(f.c, r * D.cols + c);
        let e = c + 1;
        while (e < line.length && line[e] !== " " && at(f.c, r * D.cols + e) === k) e++;
        x.fillStyle = pal[k];
        x.fillText(line.slice(c, e), c * cw, r * ch);
        c = e;
      }
    }
  };
  draw();
  setInterval(draw, 1000 / D.fps);
})();
</script></body></html>
`;
}
