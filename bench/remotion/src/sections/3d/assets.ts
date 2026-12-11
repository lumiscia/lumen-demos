import { parse } from "opentype.js";
import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import type { BufferGeometry, Object3D } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { fontAssets } from "@lumen-demos/bench-workload";
import { scene } from "@lumen-demos/bench-workload/sections/3d";
import { titleGeometry } from "./text.js";

export interface SceneAssets {
  readonly chair: Object3D;
  readonly title: BufferGeometry;
}

async function load(): Promise<SceneAssets> {
  const font = fontAssets.find((asset) => asset.family === scene.text.font);
  if (!font) throw new Error(`No bundled font ${scene.text.font}.`);
  const [gltf, fontData] = await Promise.all([
    new GLTFLoader().loadAsync(staticFile(`media/${scene.chair.file}`)),
    fetch(staticFile(`fonts/${font.file}`)).then((response) => response.arrayBuffer()),
  ]);
  gltf.scene.traverse((object) => {
    object.castShadow = true;
    object.receiveShadow = true;
  });
  return { chair: gltf.scene, title: titleGeometry(parse(fontData), scene.text) };
}

/** The chair and the title's geometry; holds the render until both are ready. */
export function useSceneAssets(): SceneAssets | null {
  const [handle] = useState(() => delayRender("Load the chair model and the title font"));
  const [assets, setAssets] = useState<SceneAssets | null>(null);
  useEffect(() => {
    load()
      .then((loaded) => {
        setAssets(loaded);
        continueRender(handle);
      })
      .catch((error: unknown) => cancelRender(error));
  }, [handle]);
  return assets;
}
