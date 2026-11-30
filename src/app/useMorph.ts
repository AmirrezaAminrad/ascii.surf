import { useCallback, useEffect, useRef, useState } from "react";
import type { Scene, StoredStateV2 } from "../state";
import { IMAGE_ID } from "../engine/image";
import { MESH_ID } from "../engine/mesh";
import { findEntry } from "../engine/registry";
import type { Params, SurfaceDef } from "../engine/types";
import type { ViewSettings } from "../types";
import { lerpParams, lerpSettings } from "../view";
import type { HistSnap } from "./useHistory";

const smooth = (x: number) => x * x * (3 - 2 * x);
const HOLD = 0.35; // fraction of each leg spent resting on a scene before tweening on

/**
 * Scene morph: loop through saved scenes (the picked ones, or all), resting
 * on each and then tweening view, light, theme and — for the same shape —
 * parameters into the next. A different shape swaps at the tween's midpoint,
 * under the view's dissolve. Playback writes the atoms directly (no undo
 * flood); stopping journals the final state once. Camera orbit angles aren't
 * part of a scene, so auto-rotate keeps running across the loop.
 */
export function useMorph({
  scenes,
  resolveScene,
  curRef,
  stopDemo,
  showFlash,
  pushSnap,
  atoms,
}: {
  scenes: Scene[];
  resolveScene: (st: StoredStateV2) => HistSnap | null;
  curRef: React.MutableRefObject<HistSnap>;
  stopDemo: () => void;
  showFlash: (msg: string) => void;
  pushSnap: (snap: HistSnap, key: string, winMs?: number) => void;
  atoms: {
    setEntryId: (v: string) => void;
    setDef: (v: SurfaceDef) => void;
    setCode: (v: string) => void;
    setSettings: (v: ViewSettings) => void;
    setParamValues: (v: Record<string, Params>) => void;
  };
}) {
  const [morphing, setMorphing] = useState(false);
  const [morphSec, setMorphSec] = useState(4);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const raf = useRef(0);
  const secRef = useRef(morphSec);
  secRef.current = morphSec;
  const atomsRef = useRef(atoms);
  atomsRef.current = atoms;

  const stopMorph = useCallback(() => {
    if (!raf.current) return;
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    setMorphing(false);
    pushSnap({ ...curRef.current }, "");
  }, [curRef, pushSnap]);

  const startMorph = () => {
    // picks of since-deleted scenes don't count
    const chosen = scenes.filter((s) => picked.has(s.name));
    const pool = chosen.length >= 2 ? chosen : scenes;
    // newest-first in the list; play oldest → newest. In-memory sources can't be replayed.
    const legs = pool
      .filter((s) => s.state?.entryId !== IMAGE_ID && s.state?.entryId !== MESH_ID)
      .reverse()
      .map((s) => resolveScene(s.state))
      .filter((x): x is HistSnap => x !== null);
    if (legs.length < 2) {
      showFlash("save at least 2 scenes (not image / mesh ones) to morph between");
      return;
    }
    stopDemo();
    const t0 = performance.now();
    let lastApply = 0;
    let shownId = "";
    let synced = false; // curRef has caught up with shownId (React commits a frame or so later)
    const tick = (now: number) => {
      raf.current = requestAnimationFrame(tick);
      // the user picked another shape mid-loop: hand control back to them
      if (curRef.current.entryId === shownId) synced = true;
      else if (synced) {
        stopMorph();
        return;
      }
      if (now - lastApply < 33) return; // ~30 Hz is smooth enough and keeps React calm
      lastApply = now;
      const seg = (now - t0) / 1000 / Math.max(0.5, secRef.current);
      const i = Math.floor(seg) % legs.length;
      const f = seg - Math.floor(seg);
      const g = smooth(Math.max(0, (f - HOLD) / (1 - HOLD)));
      const A = legs[i],
        B = legs[(i + 1) % legs.length];
      const near = g < 0.5 ? A : B;
      const at = atomsRef.current;
      at.setSettings(lerpSettings(A.settings, B.settings, g));
      let pv = near.paramValues;
      const e = findEntry(A.entryId);
      if (A.entryId === B.entryId && e?.tag === "native") {
        const id = e.shape.id;
        const ints = new Set(e.shape.params.filter((p) => p.int).map((p) => p.key));
        pv = { ...pv, [id]: lerpParams(A.paramValues[id] ?? {}, B.paramValues[id] ?? {}, g, ints) };
      }
      at.setParamValues(pv);
      if (
        near.entryId !== shownId ||
        (near.entryId === "custom" && curRef.current.code !== near.code)
      ) {
        if (near.entryId !== shownId) synced = false;
        shownId = near.entryId;
        at.setEntryId(near.entryId);
        at.setDef(near.def);
        at.setCode(near.code);
      }
    };
    raf.current = requestAnimationFrame(tick);
    setMorphing(true);
    showFlash(`morphing ${legs.length} scenes · ${morphSec}s each — V / E records it`);
  };

  const toggleMorph = () => (raf.current ? stopMorph() : startMorph());

  const togglePick = (name: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return { morphing, morphSec, setMorphSec, picked, togglePick, toggleMorph, stopMorph };
}
