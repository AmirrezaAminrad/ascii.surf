import { useCallback, useRef, useState } from "react";
import { hexToRgb, rampForExport } from "../engine/exports";
import { IMAGE_ID, sourceColors } from "../engine/image";
import { packFrames, playerHtml, type CapturedFrame } from "../engine/player";
import type { ViewSettings } from "../types";
import { downloadBlob } from "../utils";

const FPS = 15;
const MAX_CELL_FRAMES = 6e6; // ≈ a few MB of HTML after gzip — beyond that, fewer frames

async function gzipBase64(text: string): Promise<string> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/**
 * "Embed" export: capture the live frames for the record length (real time,
 * 15 fps) with the colors they were drawn in, and save one self-contained
 * .html that loops them — drop it on any site or into an <iframe>.
 */
export function useEmbed({
  frameRef,
  lumRef,
  curRef,
  recDur,
  showFlash,
}: {
  frameRef: React.MutableRefObject<string[]>;
  lumRef: React.MutableRefObject<Float32Array>;
  curRef: React.MutableRefObject<{ entryId: string; settings: ViewSettings }>;
  recDur: number;
  showFlash: (msg: string) => void;
}) {
  const [embedBusy, setEmbedBusy] = useState(false);
  const busy = useRef(false);

  const startEmbed = useCallback(async () => {
    if (busy.current) return;
    if (typeof CompressionStream === "undefined") {
      showFlash("embed export needs a newer browser (CompressionStream)");
      return;
    }
    const first = frameRef.current;
    if (first.length === 0) return;
    busy.current = true;
    setEmbedBusy(true);
    try {
      const cells = first.length * first[0].length;
      const total = Math.max(
        1,
        Math.min(Math.round(recDur * FPS), Math.floor(MAX_CELL_FRAMES / Math.max(1, cells))),
      );
      showFlash(`capturing ${(total / FPS).toFixed(1)}s for the embed…`);
      const frames: CapturedFrame[] = [];
      const delay = 1000 / FPS;
      const t0 = performance.now();
      for (let i = 0; i < total; i++) {
        const wait = t0 + i * delay - performance.now();
        if (wait > 0) await new Promise((r) => setTimeout(r, wait));
        const chars = frameRef.current;
        const lum = lumRef.current;
        if (chars.length !== first.length || chars[0]?.length !== first[0].length) break; // resized: keep what we have
        const { settings: s, entryId } = curRef.current;
        const cols = chars[0].length,
          n = cols * chars.length;
        const src =
          s.colorMode === "source" && entryId === IMAGE_ID
            ? sourceColors(cols, chars.length)
            : null;
        const ramp = rampForExport(
          { ...s.theme, colorMode: s.colorMode },
          performance.now() / 1000,
        );
        const fg = hexToRgb(s.theme.fg);
        const rgb = new Uint8ClampedArray(n * 3);
        for (let k = 0; k < n; k++) {
          const c = src
            ? [src[k * 3], src[k * 3 + 1], src[k * 3 + 2]]
            : ramp
              ? ramp[Math.max(0, Math.min(31, Math.round((lum[k] ?? 0) * 31)))]
              : fg;
          rgb.set(c, k * 3);
        }
        frames.push({ chars: chars.slice(), rgb });
      }
      const { settings: s, entryId } = curRef.current;
      const data = packFrames(frames, FPS, s.theme.bg);
      const html = playerHtml(await gzipBase64(JSON.stringify(data)), s.theme.bg, entryId);
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const name = `ascii-surf-${entryId}-player.html`;
      downloadBlob(name, blob);
      showFlash(`saved ${name} — ${frames.length} frames, ${(blob.size / 1024).toFixed(0)} kB`);
    } catch {
      showFlash("embed export failed");
    } finally {
      busy.current = false;
      setEmbedBusy(false);
    }
  }, [frameRef, lumRef, curRef, recDur, showFlash]);

  return { embedBusy, startEmbed };
}
