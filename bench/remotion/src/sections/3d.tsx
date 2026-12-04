import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { scene } from "@lumen-demos/bench-workload/sections/3d";
import { useSceneAssets } from "./3d/assets.js";
import { Stage } from "./3d/stage.js";

export function ThreeD() {
  const { width, height } = useVideoConfig();
  const assets = useSceneAssets();
  return (
    <AbsoluteFill style={{ backgroundColor: scene.background }}>
      {assets && (
        <ThreeCanvas
          width={width}
          height={height}
          dpr={1}
          flat
          shadows="percentage"
          camera={{ fov: scene.camera.fov, near: scene.camera.near, far: scene.camera.far }}
        >
          <Stage {...assets} />
        </ThreeCanvas>
      )}
    </AbsoluteFill>
  );
}
