import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  cameraPosition,
  lightDirection,
  primitivePose,
  primitives,
  scene,
} from "@lumen-demos/bench-workload/sections/3d";
import type { Primitive, Vec3 } from "@lumen-demos/bench-workload/sections/3d";
import type { SceneAssets } from "./assets.js";

const radians = Math.PI / 180;
const { key, fill, ambient } = scene.lights;
/** Where a directional light stands for three.js: back along its direction from the origin. */
const lightPosition = (rotation: Vec3): Vec3 => {
  const [x, y, z] = lightDirection(rotation);
  return [-x * 10, -y * 10, -z * 10];
};
const shadowRadius = key.shadowSoftness / ((2 * key.shadowExtent) / key.shadowMapSize);

function Geometry({ shape }: Pick<Primitive, "shape">) {
  switch (shape) {
    case "box":
      return <boxGeometry args={[1, 1, 1]} />;
    case "sphere":
      return <sphereGeometry args={[0.5, 64, 32]} />;
    case "cylinder":
      return <cylinderGeometry args={[0.5, 0.5, 1, 64]} />;
    case "torus":
      return <torusGeometry args={[0.375, 0.125, 32, 96]} />;
  }
}

function Shape({ primitive, seconds }: { primitive: Primitive; seconds: number }) {
  const pose = primitivePose(primitive, seconds);
  return (
    <group
      position={pose.position}
      rotation={[pose.rotation[0] * radians, pose.rotation[1] * radians, 0, "YXZ"]}
      scale={pose.scale}
      visible={pose.scale > 0}
    >
      <mesh rotation-x={primitive.shape === "torus" ? Math.PI / 2 : 0} castShadow receiveShadow>
        <Geometry shape={primitive.shape} />
        <meshStandardMaterial
          color={primitive.color}
          roughness={scene.material.roughness}
          metalness={scene.material.metallic}
        />
      </mesh>
    </group>
  );
}

function Camera({ seconds }: { seconds: number }) {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    camera.position.set(...cameraPosition(seconds));
    camera.lookAt(...scene.camera.target);
  }, [camera, seconds]);
  return null;
}

/** The shadowing key light, the fill and the ambient light. */
function Lights() {
  return (
    <>
      <directionalLight
        position={lightPosition(key.rotation)}
        intensity={key.intensity}
        castShadow
        shadow-mapSize={[key.shadowMapSize, key.shadowMapSize]}
        shadow-camera-left={-key.shadowExtent}
        shadow-camera-right={key.shadowExtent}
        shadow-camera-top={key.shadowExtent}
        shadow-camera-bottom={-key.shadowExtent}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-radius={shadowRadius}
      />
      <directionalLight position={lightPosition(fill.rotation)} intensity={fill.intensity} />
      <ambientLight intensity={ambient.intensity} />
    </>
  );
}

/** The chair, title, ground and primitives under the key, fill and ambient lights. */
export function Stage({ chair, title }: SceneAssets) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;
  return (
    <>
      <color attach="background" args={[scene.background]} />
      <Camera seconds={seconds} />
      <Lights />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[scene.ground.size, scene.ground.size]} />
        <meshStandardMaterial color={scene.ground.color} roughness={scene.ground.roughness} />
      </mesh>
      <primitive object={chair} />
      <mesh geometry={title} position={scene.text.position} castShadow receiveShadow>
        <meshStandardMaterial color={scene.text.color} roughness={scene.text.roughness} />
      </mesh>
      {primitives.map((primitive, index) => (
        <Shape key={index} primitive={primitive} seconds={seconds} />
      ))}
    </>
  );
}
