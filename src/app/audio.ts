import { liveAudio } from "../engine/renderer";

/**
 * Audio-reactive input: the microphone or a dropped audio file feeds a Web
 * Audio analyser, and tickAudio() (called once per rendered frame) folds its
 * spectrum into the engine's shared liveAudio object.
 */

interface Active {
  ctx: AudioContext;
  analyser: AnalyserNode;
  bins: Uint8Array<ArrayBuffer>;
  stop: () => void;
}
let active: Active | null = null;

/** Smoothed toward `next`: fast attack, slow release, so beats punch and fade. */
const follow = (cur: number, next: number) => cur + (next - cur) * (next > cur ? 0.6 : 0.12);

/** Average of bins in [fromHz, toHz), normalized 0..1. */
function bandAvg(bins: Uint8Array, hzPerBin: number, fromHz: number, toHz: number): number {
  const a = Math.max(0, Math.floor(fromHz / hzPerBin));
  const b = Math.min(bins.length, Math.max(a + 1, Math.ceil(toHz / hzPerBin)));
  let sum = 0;
  for (let i = a; i < b; i++) sum += bins[i];
  return sum / ((b - a) * 255);
}

/** Fold the analyser's spectrum into liveAudio (no-op while audio is off). */
export function tickAudio(): void {
  if (!active) return;
  const { analyser, bins, ctx } = active;
  analyser.getByteFrequencyData(bins);
  const hz = ctx.sampleRate / 2 / bins.length;
  const a = liveAudio;
  a.bass = follow(a.bass, bandAvg(bins, hz, 20, 150));
  a.mid = follow(a.mid, bandAvg(bins, hz, 150, 2000));
  a.high = follow(a.high, bandAvg(bins, hz, 2000, 8000));
  a.level = follow(a.level, bandAvg(bins, hz, 20, 8000));
  // 16 log-spaced bands from 40 Hz to 10 kHz
  for (let i = 0; i < a.bands.length; i++) {
    const lo = 40 * Math.pow(250, i / a.bands.length);
    const hi = 40 * Math.pow(250, (i + 1) / a.bands.length);
    a.bands[i] = follow(a.bands[i], bandAvg(bins, hz, lo, hi));
  }
}

export function audioOn(): boolean {
  return active !== null;
}

export function stopAudio(): void {
  active?.stop();
  active = null;
  liveAudio.on = false;
  liveAudio.level = liveAudio.bass = liveAudio.mid = liveAudio.high = 0;
  liveAudio.bands.fill(0);
}

function attach(ctx: AudioContext, src: AudioNode, stop: () => void, audible: boolean) {
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.5;
  src.connect(analyser);
  // a file should be heard; the mic must never loop back to the speakers
  if (audible) analyser.connect(ctx.destination);
  stopAudio();
  active = {
    ctx,
    analyser,
    bins: new Uint8Array(analyser.frequencyBinCount),
    stop: () => {
      stop();
      void ctx.close();
    },
  };
  liveAudio.on = true;
}

/** Listen to the default microphone. */
export async function startMic(): Promise<void> {
  if (!navigator.mediaDevices?.getUserMedia)
    throw new Error("no microphone API here (needs https or localhost)");
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  const stopTracks = () => stream.getTracks().forEach((t) => t.stop());
  let ctx: AudioContext | null = null;
  try {
    ctx = new AudioContext();
    void ctx.resume(); // a drop may not count as a user gesture
    attach(ctx, ctx.createMediaStreamSource(stream), stopTracks, false);
  } catch (e) {
    // the graph failed after permission was granted: don't leave the mic open
    stopTracks();
    void ctx?.close();
    throw e;
  }
}

/** Play an audio file on a loop and react to it. */
export async function startAudioFile(file: File): Promise<void> {
  const url = URL.createObjectURL(file);
  const el = new Audio();
  el.loop = true;
  const cleanup = () => {
    el.pause();
    el.removeAttribute("src");
    el.load();
    URL.revokeObjectURL(url);
  };
  const ctx = new AudioContext();
  void ctx.resume(); // a drop may not count as a user gesture
  try {
    el.src = url;
    const src = ctx.createMediaElementSource(el);
    await el.play();
    attach(ctx, src, cleanup, true);
  } catch {
    cleanup();
    void ctx.close();
    throw new Error("not a playable audio file");
  }
}
