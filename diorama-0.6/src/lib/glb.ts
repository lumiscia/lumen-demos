import type { Face, Mesh } from "./mesh.js";

/**
 * Which picture of the mesh a model gives. `key` is unlit, each corner coloured with its
 * material id over 16 in red and its two numbers in green and blue, so a shader can tell every
 * pixel's surface. `light` is plain white under the scene's lights, so its brightness is the light
 * that falls there.
 */
export type Pass = "key" | "light";

/** Materials drawn from both sides, as a sheet of falling water is. */
export interface GlbOptions {
  readonly doubleSided: ReadonlySet<number>;
}

const FLOAT = 5126;

/** A binary glTF of `mesh` as `pass` draws it: unindexed triangles without normals, so lit flat. */
export function glb(mesh: Mesh, pass: Pass, options: GlbOptions): Uint8Array {
  const views: { buffer: 0; byteOffset: number; byteLength: number }[] = [];
  const accessors: object[] = [];
  const chunks: Uint8Array[] = [];
  let length = 0;
  const attribute = (data: readonly number[], bounds: boolean): number => {
    const bytes = new Uint8Array(Float32Array.from(data).buffer);
    views.push({ buffer: 0, byteOffset: length, byteLength: bytes.length });
    chunks.push(bytes);
    length += bytes.length;
    const row: Record<string, unknown> = {
      bufferView: views.length - 1,
      componentType: FLOAT,
      type: "VEC3",
      count: data.length / 3,
    };
    if (bounds) {
      const axis = (k: number) => data.filter((_, i) => i % 3 === k);
      row.min = [0, 1, 2].map((k) => Math.min(...axis(k)));
      row.max = [0, 1, 2].map((k) => Math.max(...axis(k)));
    }
    return accessors.push(row) - 1;
  };
  const sides = [false, true];
  const primitives = sides.flatMap((both, material) => {
    const faces = mesh.faces.filter((f) => options.doubleSided.has(f.material) === both);
    if (faces.length === 0) return [];
    const positions = faces.flatMap((f) => f.v.flat());
    const attributes: Record<string, number> = { POSITION: attribute(positions, true) };
    if (pass === "key") attributes.COLOR_0 = attribute(faces.flatMap(keyColours), false);
    return [{ attributes, material }];
  });
  const materials = sides.map((both) => ({
    doubleSided: both,
    pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 },
    ...(pass === "key" ? { extensions: { KHR_materials_unlit: {} } } : {}),
  }));
  const json = {
    asset: { version: "2.0", generator: "diorama-0.6" },
    ...(pass === "key" ? { extensionsUsed: ["KHR_materials_unlit"] } : {}),
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives }],
    materials,
    accessors,
    bufferViews: views,
    buffers: [{ byteLength: length }],
  };
  return pack(json, chunks, length);
}

const keyColours = (f: Face): number[] => f.uv.flatMap(([u, v]) => [f.material / 16, u, v]);

function pack(json: object, chunks: readonly Uint8Array[], length: number): Uint8Array {
  const text = new TextEncoder().encode(JSON.stringify(json));
  const jsonLength = Math.ceil(text.length / 4) * 4;
  const binLength = Math.ceil(length / 4) * 4;
  const out = new Uint8Array(12 + 8 + jsonLength + 8 + binLength);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, out.length, true);
  view.setUint32(12, jsonLength, true);
  view.setUint32(16, 0x4e4f534a, true);
  out.fill(0x20, 20, 20 + jsonLength);
  out.set(text, 20);
  const bin = 20 + jsonLength;
  view.setUint32(bin, binLength, true);
  view.setUint32(bin + 4, 0x004e4942, true);
  let at = bin + 8;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.length;
  }
  return out;
}
