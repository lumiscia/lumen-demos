import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { defineAssets } from "@lumiscia/lumen-shared";

import { glb, type Primitive } from "../lib/glb.js";
import type { Face, Mesh } from "../lib/mesh.js";
import { materialId, type Material } from "../theme.js";
import { island } from "./island.js";
import { islet } from "./props.js";

/**
 * Which picture of a model a render takes. `key` is unlit, each corner coloured with its
 * material's id over `KEY_STEPS` in red and its two numbers in green and blue, so a shader can
 * tell every pixel's surface. `light` is plain white under the scene's lights, so its brightness
 * is the light that falls there.
 */
export type Pass = "key" | "light";

/** The key pass's red channel holds a material's id over this. */
export const KEY_STEPS = 16;

const MODELS = ["island", "islet"] as const;
export type Model = (typeof MODELS)[number];
const MESHES: Readonly<Record<Model, () => Mesh>> = { island, islet };

/** Surfaces drawn from both sides, as a sheet of falling water is. */
const DOUBLE_SIDED: ReadonlySet<Material> = new Set(["fall"]);

const PACKAGE = new URL("../../", import.meta.url);
const FOLDER = "output/models";

/** A model's file for `pass`, relative to the package, which is the render's media root. */
const modelFile = (model: Model, pass: Pass) => `${FOLDER}/${model}-${pass}.glb` as const;

export const models = defineAssets({
  "output/models/island-key.glb": "model",
  "output/models/island-light.glb": "model",
  "output/models/islet-key.glb": "model",
  "output/models/islet-light.glb": "model",
});

/** The declared asset of a model's file for `pass`. */
export const modelAsset = (model: Model, pass: Pass) => models[modelFile(model, pass)];

const keyColours = (face: Face): number[] =>
  face.uv.flatMap(([u, v]) => [materialId(face.material) / KEY_STEPS, u, v]);

function primitive(faces: readonly Face[], pass: Pass, doubleSided: boolean): Primitive {
  return {
    positions: faces.flatMap((face) => face.corners.flat()),
    ...(pass === "key" ? { colours: faces.flatMap(keyColours) } : {}),
    doubleSided,
  };
}

/** `mesh` as `pass` draws it, its single- and double-sided faces apart. */
function model(mesh: Mesh, pass: Pass): Uint8Array {
  const primitives = [false, true].flatMap((doubleSided) => {
    const faces = mesh.faces.filter((face) => DOUBLE_SIDED.has(face.material) === doubleSided);
    return faces.length === 0 ? [] : [primitive(faces, pass, doubleSided)];
  });
  return glb(primitives, { unlit: pass === "key" });
}

/** Writes every model in both passes, so the render always draws the current geometry. */
export function writeModels(): void {
  mkdirSync(fileURLToPath(new URL(FOLDER, PACKAGE)), { recursive: true });
  for (const name of MODELS) {
    const mesh = MESHES[name]();
    for (const pass of ["key", "light"] as const)
      writeFileSync(fileURLToPath(new URL(modelFile(name, pass), PACKAGE)), model(mesh, pass));
  }
}
