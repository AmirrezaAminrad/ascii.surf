import { useState } from "react";
import {
  DEFAULT_SETTINGS,
  loadScenes,
  persistScenes,
  sanitizeParamValues,
  type Scene,
  type StoredStateV2,
} from "../state";
import { THEMES, type Theme } from "../themes";
import { MESH_ID } from "../engine/mesh";
import { IMAGE_ID } from "../engine/image";
import { entryId as entryIdOf, findEntry } from "../engine/registry";
import { PRESETS } from "../engine/presets";
import type { Params, SurfaceDef } from "../engine/types";
import type { ViewSettings } from "../types";
import type { HistSnap } from "./useHistory";
import { downloadBlob } from "../utils";

/**
 * Scenes: named snapshots of the full app state (shape + code + view + theme),
 * persisted locally and importable/exportable as .json.
 */
export function useScenes({
  curRef,
  allThemesList,
  activeName,
  stopDemo,
  showFlash,
  pushSnap,
  atoms,
}: {
  curRef: React.MutableRefObject<{
    entryId: string;
    def: SurfaceDef;
    code: string;
    paramValues: Record<string, Params>;
    settings: ViewSettings;
  }>;
  allThemesList: Theme[];
  activeName: string;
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
  const [scenes, setScenes] = useState<Scene[]>(loadScenes);
  const [sceneName, setSceneName] = useState("");

  const buildStoredState = (): StoredStateV2 => {
    const { settings: st, entryId: id, paramValues: pv, def: d, code: cd } = curRef.current;
    const state: StoredStateV2 = {
      v: 2,
      entryId: id,
      settings: { ...st, themeName: st.theme.name },
      paramValues: pv,
    };
    if (id === "custom" || id === MESH_ID || id === IMAGE_ID || findEntry(id)?.tag === "code") {
      state.def = d;
      state.code = cd;
    }
    return state;
  };

  const saveScene = () => {
    const name = (sceneName.trim() || activeName).slice(0, 40);
    setScenes((list) => {
      const next = [
        { name, ts: Date.now(), state: buildStoredState() },
        ...list.filter((x) => x.name !== name),
      ].slice(0, 24);
      persistScenes(next);
      return next;
    });
    setSceneName("");
    showFlash(`scene "${name}" saved`);
  };

  /** A scene's full state, resolved against the registry — or null if it's unreadable. */
  const resolveScene = (st: StoredStateV2): HistSnap | null => {
    if (!st || st.v !== 2 || !st.settings) return null;
    const theme = allThemesList.find((t) => t.name === st.settings.themeName) ?? THEMES[0];
    const settings = { ...DEFAULT_SETTINGS, ...st.settings, theme } as ViewSettings;
    const paramValues = sanitizeParamValues(st.paramValues);
    const entry = findEntry(st.entryId);
    if (entry && !(entry.tag === "native" && entry.shape.id === MESH_ID)) {
      const code = entry.tag === "code";
      return {
        entryId: entryIdOf(entry),
        def: code ? entry.def : curRef.current.def,
        code: code ? entry.def.code : curRef.current.code,
        paramValues,
        settings,
      };
    }
    if (st.def && typeof st.def.code === "string")
      return {
        entryId: "custom",
        def: st.def,
        code: st.code ?? st.def.code,
        paramValues,
        settings,
      };
    return {
      entryId: PRESETS[0].id,
      def: PRESETS[0],
      code: PRESETS[0].code,
      paramValues,
      settings,
    };
  };

  const loadScene = (sc: Scene) => {
    const st = sc.state;
    const snap = resolveScene(st);
    if (!snap) {
      showFlash("unsupported scene version");
      return;
    }
    stopDemo();
    atoms.setSettings(snap.settings);
    atoms.setParamValues(snap.paramValues);
    atoms.setEntryId(snap.entryId);
    atoms.setDef(snap.def);
    atoms.setCode(snap.code);
    pushSnap(snap, "");
    // imported images / meshes live only in memory — the scene fell back to its code def
    if (st.entryId === IMAGE_ID || st.entryId === MESH_ID)
      showFlash(
        `scene "${sc.name}" loaded — its imported ${st.entryId === IMAGE_ID ? "image" : "mesh"} isn't stored; re-import it`,
      );
    else showFlash(`scene "${sc.name}" loaded`);
  };

  const deleteScene = (name: string) => {
    setScenes((list) => {
      const next = list.filter((x) => x.name !== name);
      persistScenes(next);
      return next;
    });
  };

  const exportScene = (sc: Scene) => {
    try {
      const blob = new Blob([JSON.stringify(sc.state, null, 1)], { type: "application/json" });
      downloadBlob(`ascii-surf-scene-${sc.name.replace(/[^\w-]+/g, "_")}.json`, blob);
      showFlash(`scene "${sc.name}" exported ✓ (${(blob.size / 1024).toFixed(1)} kB)`);
    } catch {
      showFlash("scene export failed");
    }
  };

  const importSceneFile = async (file: File) => {
    try {
      const st = JSON.parse(await file.text()) as StoredStateV2;
      if (!st || st.v !== 2) throw new Error("not a v2 state file");
      loadScene({
        name: file.name.replace(/\.json$/i, "").slice(0, 40),
        ts: Date.now(),
        state: st,
      });
    } catch (e) {
      showFlash(`scene import failed: ${(e as Error)?.message ?? "bad file"}`);
    }
  };

  return {
    scenes,
    sceneName,
    setSceneName,
    buildStoredState,
    resolveScene,
    saveScene,
    loadScene,
    deleteScene,
    exportScene,
    importSceneFile,
  };
}
