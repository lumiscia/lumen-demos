import { useLayoutEffect, useRef, type CSSProperties } from "react";
import * as THREE from "three";
import { framesPerBeat } from "../timing.js";

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.Camera;
  /** Poses the scene at a film beat. */
  update: (beat: number) => void;
  dispose?: () => void;
}

/** Lumen's `motion_blur` sub-frames: the middles of equal parts of a shutter centred on the frame. */
export function shutterOffsets(samples: number, shutter: number) {
  const half = shutter / 360 / 2;
  return Array.from({ length: samples }, (_, i) => ((2 * i + 1) / samples - 1) * half);
}

const quadVertex = `varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const quadFragment = `uniform sampler2D map;
uniform float weight;
varying vec2 vUv;
void main() { gl_FragColor = texture2D(map, vUv) * weight; }`;

/** Averages premultiplied renders of a scene at sub-frame offsets, as Lumen's `motion_blur` does. */
class Accumulator {
  private readonly sample: THREE.WebGLRenderTarget;
  private readonly sum: THREE.WebGLRenderTarget;
  private readonly material = new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, weight: { value: 1 } },
    vertexShader: quadVertex,
    fragmentShader: quadFragment,
    depthTest: false,
    depthWrite: false,
  });
  private readonly quad = new THREE.Scene();
  private readonly geometry = new THREE.PlaneGeometry(2, 2);
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor(width: number, height: number) {
    // Only the running sum needs extra precision. Each exposure contains unlit 8-bit artwork.
    this.sample = new THREE.WebGLRenderTarget(width, height, {
      samples: 4,
      resolveDepthBuffer: false,
    });
    this.sum = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      depthBuffer: false,
    });
    this.quad.add(new THREE.Mesh(this.geometry, this.material));
  }

  render(renderer: THREE.WebGLRenderer, stage: Stage, beats: readonly number[]) {
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(this.sum);
    renderer.clear();
    this.material.blending = THREE.CustomBlending;
    this.material.blendSrc = THREE.OneFactor;
    this.material.blendDst = THREE.OneFactor;
    this.material.uniforms.map!.value = this.sample.texture;
    this.material.uniforms.weight!.value = 1 / beats.length;
    for (const beat of beats) {
      stage.update(beat);
      renderer.setRenderTarget(this.sample);
      renderer.clear();
      renderer.render(stage.scene, stage.camera);
      renderer.setRenderTarget(this.sum);
      renderer.render(this.quad, this.camera);
    }
    renderer.setRenderTarget(null);
    renderer.clear();
    this.material.blending = THREE.NoBlending;
    this.material.uniforms.map!.value = this.sum.texture;
    this.material.uniforms.weight!.value = 1;
    renderer.render(this.quad, this.camera);
  }

  dispose() {
    this.sample.dispose();
    this.sum.dispose();
    this.geometry.dispose();
    this.material.dispose();
  }
}

/**
 * A three.js scene drawn into a frame-sized layer. With more than one offset it renders each
 * sub-frame and averages them; with one it draws straight to the canvas.
 */
export function Photo({
  create,
  beat,
  offsets = [0],
  width = 1920,
  height = 1440,
  style,
}: {
  create: (renderer: THREE.WebGLRenderer) => Stage;
  beat: number;
  /** Sub-frame offsets in frames; see `shutterOffsets`. */
  offsets?: readonly number[];
  width?: number;
  height?: number;
  style?: CSSProperties;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const motionBlur = offsets.length > 1;
  const state = useRef<{
    renderer: THREE.WebGLRenderer;
    stage: Stage;
    accumulator: Accumulator | null;
  }>(null);
  useLayoutEffect(() => {
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas.current!,
      alpha: true,
      premultipliedAlpha: true,
      // During motion blur the sample target already antialiases the geometry.
      antialias: !motionBlur,
      depth: !motionBlur,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height, false);
    renderer.autoClear = false;
    state.current = {
      renderer,
      stage: create(renderer),
      accumulator: motionBlur ? new Accumulator(width, height) : null,
    };
    return () => {
      state.current?.stage.dispose?.();
      state.current?.accumulator?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      state.current = null;
    };
  }, [width, height, motionBlur, create]);
  useLayoutEffect(() => {
    const current = state.current;
    if (!current) return;
    const { renderer, stage, accumulator } = current;
    if (accumulator) {
      accumulator.render(
        renderer,
        stage,
        offsets.map((offset) => beat + offset / framesPerBeat),
      );
    } else {
      stage.update(beat + offsets[0]! / framesPerBeat);
      renderer.setRenderTarget(null);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(stage.scene, stage.camera);
    }
  });
  return (
    <canvas
      ref={canvas}
      width={width}
      height={height}
      style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1440, ...style }}
    />
  );
}
