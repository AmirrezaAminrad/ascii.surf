import { sourceRgb, type LumGrid } from "../engine/image";

/** Guard against decoding something absurd into a tab (the cell grid never needs more). */
const MAX_BYTES = 50 * 1024 * 1024;
const MAX_PIXELS = 100e6;

/** A playing video / camera source: its element (for pause sync) and its teardown. */
export interface LiveSource {
  grid: LumGrid;
  w: number;
  h: number;
  video: HTMLVideoElement;
  stop: () => void;
}

/**
 * Resample `src` to the cell grid, contain-fit and centered, writing luminance
 * (returned) and per-cell rgb (into sourceRgb). Static sources are cached per
 * (cols, rows, aspect) — one drawImage per resize; live ones redraw every call.
 */
function sampler(
  src: CanvasImageSource,
  size: () => [number, number],
  live: boolean,
  mirror = false,
): LumGrid {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("canvas 2D unavailable");
  let key = "";
  let cache = new Float32Array(0);
  let rgb = new Uint8ClampedArray(0);
  return (cols, rows, aspect) => {
    const k = cols + "x" + rows + "x" + aspect;
    if (!live && k === key) {
      // another source may have written sourceRgb since: restore ours
      if (sourceRgb.data !== rgb) Object.assign(sourceRgb, { data: rgb, cols, rows });
      return cache;
    }
    const [w, h] = size();
    if (canvas.width !== cols || canvas.height !== rows) {
      canvas.width = cols;
      canvas.height = rows;
    }
    ctx.setTransform(mirror ? -1 : 1, 0, 0, 1, mirror ? cols : 0, 0); // selfie view for the camera
    ctx.clearRect(0, 0, cols, rows);
    ctx.imageSmoothingQuality = "high";
    if (w > 0 && h > 0) {
      // fit in "cell-width" units: the grid is cols wide and rows·aspect tall
      const s = Math.min(cols / w, (rows * aspect) / h);
      const dw = w * s,
        dh = (h * s) / aspect;
      ctx.drawImage(src, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
    }
    const d = ctx.getImageData(0, 0, cols, rows).data;
    const n = cols * rows;
    if (cache.length !== n) {
      cache = new Float32Array(n);
      rgb = new Uint8ClampedArray(n * 3);
    }
    for (let i = 0; i < n; i++) {
      const o = i * 4;
      rgb[i * 3] = d[o];
      rgb[i * 3 + 1] = d[o + 1];
      rgb[i * 3 + 2] = d[o + 2];
      cache[i] = d[o + 3] < 26 ? -1 : (0.2126 * d[o] + 0.7152 * d[o + 1] + 0.0722 * d[o + 2]) / 255;
    }
    Object.assign(sourceRgb, { data: rgb, cols, rows });
    key = k;
    return cache;
  };
}

/**
 * Decode an image file (PNG, JPEG, GIF's first frame, WebP, SVG, …) and return a
 * LumGrid that resamples it to the current cell grid.
 */
export async function loadImageGrid(file: File): Promise<{ grid: LumGrid; w: number; h: number }> {
  if (file.size > MAX_BYTES) throw new Error("image is larger than 50 MB");
  const url = URL.createObjectURL(file);
  const img = new Image();
  try {
    // load (not decode): dimensions arrive before the pixels are decoded, so a
    // small file with huge dimensions is refused before it can exhaust memory
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject();
      img.src = url;
    });
  } catch {
    throw new Error("not a readable image");
  } finally {
    URL.revokeObjectURL(url);
  }
  if (img.naturalWidth * img.naturalHeight > MAX_PIXELS)
    throw new Error(`image is ${img.naturalWidth}×${img.naturalHeight} — over 100 megapixels`);
  const w = img.naturalWidth || 512,
    h = img.naturalHeight || 512; // SVGs without intrinsic size
  return { grid: sampler(img, () => [w, h], false), w, h };
}

function liveVideo(): HTMLVideoElement {
  const v = document.createElement("video");
  v.muted = true; // muted autoplay is allowed without a gesture
  v.playsInline = true;
  return v;
}

/** Play a video file on a loop as a live source (the object URL lives until stop()). */
export async function openVideoFile(file: File): Promise<LiveSource> {
  const url = URL.createObjectURL(file);
  const video = liveVideo();
  video.loop = true;
  const stop = () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  };
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error("not a playable video"));
      video.src = url;
    });
    await video.play();
  } catch (e) {
    stop();
    throw e instanceof Error ? e : new Error("video failed to play");
  }
  return {
    grid: sampler(video, () => [video.videoWidth, video.videoHeight], true),
    w: video.videoWidth,
    h: video.videoHeight,
    video,
    stop,
  };
}

/** Open the default camera as a live, mirrored source. */
export async function openWebcam(): Promise<LiveSource> {
  if (!navigator.mediaDevices?.getUserMedia)
    throw new Error("no camera API here (needs https or localhost)");
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false,
  });
  const video = liveVideo();
  const stop = () => {
    stream.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
  };
  try {
    video.srcObject = stream;
    await video.play();
  } catch (e) {
    stop();
    throw e;
  }
  return {
    grid: sampler(video, () => [video.videoWidth, video.videoHeight], true, true),
    w: video.videoWidth,
    h: video.videoHeight,
    video,
    stop,
  };
}
