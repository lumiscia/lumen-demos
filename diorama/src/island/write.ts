/**
 * Writes the island's models into `models/`. Run from the package after changing the geometry:
 * `pnpm exec tsx src/island/write.ts`.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { glb, type Pass } from "../lib/glb.js";
import type { Mesh } from "../lib/mesh.js";
import { id } from "../theme.js";
import { island } from "./island.js";
import { modelPath, type Model } from "./models.js";
import { islet } from "./props.js";

const root = new URL("../../", import.meta.url);
const meshes: Record<Model, Mesh> = { island: island(), islet: islet() };
const doubleSided = new Set([id("fall")]);

mkdirSync(fileURLToPath(new URL("models/", root)), { recursive: true });
for (const [model, mesh] of Object.entries(meshes) as [Model, Mesh][])
  for (const pass of ["key", "light"] as const satisfies readonly Pass[]) {
    const path = fileURLToPath(new URL(modelPath(model, pass), root));
    writeFileSync(path, glb(mesh, pass, { doubleSided }));
    console.log(`${path}: ${mesh.faces.length} faces`);
  }
