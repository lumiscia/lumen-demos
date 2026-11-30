/** Unindexed triangles drawn with one material: three corners each, `xyz` after `xyz`. */
export interface Primitive {
  readonly positions: readonly number[];
  /** A linear RGB colour at each corner, multiplying the material's white. */
  readonly colours?: readonly number[];
  readonly doubleSided: boolean;
}

export interface GlbOptions {
  /** Shows each surface's colour as it is, ignoring lights. */
  readonly unlit: boolean;
}

interface Accessor {
  readonly bufferView: number;
  readonly componentType: typeof FLOAT;
  readonly type: "VEC3";
  readonly count: number;
  readonly min?: readonly number[];
  readonly max?: readonly number[];
}

interface BufferView {
  readonly buffer: 0;
  readonly byteOffset: number;
  readonly byteLength: number;
}

const FLOAT = 5126;
const UNLIT = "KHR_materials_unlit";

/**
 * A binary glTF of one mesh made of `primitives`, each with a white material of its own. Without
 * normals, every triangle is lit flat.
 */
export function glb(primitives: readonly Primitive[], { unlit }: GlbOptions): Uint8Array {
  const views: BufferView[] = [];
  const accessors: Accessor[] = [];
  const chunks: Uint8Array[] = [];
  let length = 0;
  const vec3s = (data: readonly number[], bounds: boolean): number => {
    const bytes = new Uint8Array(Float32Array.from(data).buffer);
    views.push({ buffer: 0, byteOffset: length, byteLength: bytes.length });
    chunks.push(bytes);
    length += bytes.length;
    const axis = (k: number) => data.filter((_, i) => i % 3 === k);
    accessors.push({
      bufferView: views.length - 1,
      componentType: FLOAT,
      type: "VEC3",
      count: data.length / 3,
      ...(bounds
        ? {
            min: [0, 1, 2].map((k) => Math.min(...axis(k))),
            max: [0, 1, 2].map((k) => Math.max(...axis(k))),
          }
        : {}),
    });
    return accessors.length - 1;
  };
  const meshPrimitives = primitives.map((primitive, material) => ({
    attributes: {
      POSITION: vec3s(primitive.positions, true),
      ...(primitive.colours === undefined ? {} : { COLOR_0: vec3s(primitive.colours, false) }),
    },
    material,
  }));
  const materials = primitives.map((primitive) => ({
    doubleSided: primitive.doubleSided,
    pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 },
    ...(unlit ? { extensions: { [UNLIT]: {} } } : {}),
  }));
  const json = {
    asset: { version: "2.0", generator: "diorama" },
    ...(unlit ? { extensionsUsed: [UNLIT] } : {}),
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: meshPrimitives }],
    materials,
    accessors,
    bufferViews: views,
    buffers: [{ byteLength: length }],
  };
  return pack(json, chunks, length);
}

/** The GLB container: a header, the JSON chunk padded with spaces, then the binary chunk. */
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
