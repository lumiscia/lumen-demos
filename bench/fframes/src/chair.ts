import { isDeepStrictEqual } from "node:util";
import { readFile, writeFile } from "node:fs/promises";

const textureTransform = "KHR_texture_transform";

interface TextureTransform {
  readonly offset?: readonly [number, number];
  readonly scale?: readonly [number, number];
  readonly rotation?: number;
  readonly texCoord?: number;
}

interface TextureInfo {
  readonly texCoord?: number;
  readonly extensions?: Record<string, TextureTransform>;
}

interface Material {
  readonly pbrMetallicRoughness?: {
    readonly baseColorTexture?: TextureInfo;
    readonly metallicRoughnessTexture?: TextureInfo;
  };
  readonly normalTexture?: TextureInfo;
  readonly occlusionTexture?: TextureInfo;
}

interface ChairDocument {
  extensionsRequired: string[];
  extensionsUsed: string[];
  readonly nodes: readonly { readonly name?: string; readonly mesh?: number }[];
  readonly materials: readonly Material[];
  readonly meshes: readonly {
    readonly primitives: readonly {
      readonly material: number;
      readonly attributes: Readonly<Record<string, number>>;
    }[];
  }[];
  readonly accessors: {
    readonly bufferView: number;
    readonly byteOffset?: number;
    readonly componentType: number;
    readonly type: string;
    readonly count: number;
    min?: number[];
    max?: number[];
  }[];
  readonly bufferViews: readonly {
    readonly buffer: number;
    readonly byteOffset?: number;
    readonly byteStride?: number;
  }[];
}

/** A normal map's UV repeat and offset over its mesh's baked TEXCOORD_0. */
export interface Tiling {
  readonly node: string;
  readonly repeat: readonly [number, number];
  readonly offset: readonly [number, number];
}

const transformOf = (info: TextureInfo | undefined): TextureTransform | undefined =>
  info && (info.extensions?.[textureTransform] ?? {});

function uvSet(info: TextureInfo): number {
  return transformOf(info)?.texCoord ?? info.texCoord ?? 0;
}

/**
 * fframes 1.4.4 samples every map through TEXCOORD_0 and ignores `KHR_texture_transform`. This
 * bakes each mesh's base colour transform (shared with its metal-rough map) into its TEXCOORD_0,
 * and returns how each normal map's own transform differs from it, which fframes can apply as a
 * texture repeat and offset. Occlusion maps keep reading TEXCOORD_0 instead of their own set.
 */
export async function bakeChair(path: string): Promise<Tiling[]> {
  const glb = await readFile(path);
  const jsonEnd = 20 + glb.readUInt32LE(12);
  if (
    glb.toString("ascii", 0, 4) !== "glTF" ||
    glb.readUInt32LE(4) !== 2 ||
    glb.toString("ascii", 16, 20) !== "JSON" ||
    glb.toString("ascii", jsonEnd + 4, jsonEnd + 8) !== "BIN\0"
  ) {
    throw new Error("Expected the shared SheenChair asset as a binary glTF 2.0 file.");
  }
  const document = JSON.parse(glb.toString("utf8", 20, jsonEnd)) as ChairDocument;
  const bin = glb.subarray(jsonEnd + 8);
  const tilings: Tiling[] = [];
  const baked = new Set<number>();
  for (const node of document.nodes) {
    const mesh = node.mesh === undefined ? undefined : document.meshes[node.mesh];
    if (!mesh) continue;
    const [primitive, ...others] = mesh.primitives;
    const material = primitive && document.materials[primitive.material];
    if (!primitive || !material || others.length) {
      throw new Error(`Expected one primitive with a material on ${node.name}.`);
    }
    const pbr = material.pbrMetallicRoughness;
    const maps = [pbr?.baseColorTexture, pbr?.metallicRoughnessTexture].filter((map) => !!map);
    const base = transformOf(maps[0]);
    if (!base) continue;
    if (maps.some((map) => uvSet(map) !== 0 || !isDeepStrictEqual(transformOf(map), base))) {
      throw new Error(`Expected one TEXCOORD_0 transform for the colour maps of ${node.name}.`);
    }

    const normal = material.normalTexture;
    const own = transformOf(normal);
    if (normal && own && !isDeepStrictEqual(own, base)) {
      if (uvSet(normal) !== 0 || base.rotation || own.rotation || !node.name) {
        throw new Error(`The normal map of ${node.name} needs its own UV set or rotation.`);
      }
      const [bx, by] = base.scale ?? [1, 1];
      const [nx, ny] = own.scale ?? [1, 1];
      const [ox, oy] = base.offset ?? [0, 0];
      const [px, py] = own.offset ?? [0, 0];
      const repeat = [nx / bx, ny / by] as const;
      tilings.push({ node: node.name, repeat, offset: [px - ox * repeat[0], py - oy * repeat[1]] });
    }

    const index = primitive.attributes["TEXCOORD_0"];
    const accessor = index === undefined ? undefined : document.accessors[index];
    const view = accessor && document.bufferViews[accessor.bufferView];
    if (
      index === undefined ||
      !accessor ||
      !view ||
      baked.has(index) ||
      view.buffer !== 0 ||
      accessor.componentType !== 5126 ||
      accessor.type !== "VEC2"
    ) {
      throw new Error(`Expected a float TEXCOORD_0 of its own on ${node.name}.`);
    }
    baked.add(index);
    const [x, y] = base.offset ?? [0, 0];
    const [sx, sy] = base.scale ?? [1, 1];
    const cos = Math.cos(base.rotation ?? 0);
    const sin = Math.sin(base.rotation ?? 0);
    const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
    for (let vertex = 0; vertex < accessor.count; vertex++) {
      const offset = start + vertex * (view.byteStride ?? 8);
      const u = bin.readFloatLE(offset) * sx;
      const v = bin.readFloatLE(offset + 4) * sy;
      bin.writeFloatLE(x + cos * u + sin * v, offset);
      bin.writeFloatLE(y - sin * u + cos * v, offset + 4);
    }
    delete accessor.min;
    delete accessor.max;
  }

  const drop = (names: string[]) => names.filter((name) => name !== textureTransform);
  document.extensionsRequired = drop(document.extensionsRequired);
  document.extensionsUsed = drop(document.extensionsUsed);
  const json = Buffer.from(JSON.stringify(document));
  const paddedLength = Math.ceil(json.length / 4) * 4;
  const header = Buffer.from(glb.subarray(0, 20));
  header.writeUInt32LE(header.length + paddedLength + 8 + bin.length, 8);
  header.writeUInt32LE(paddedLength, 12);
  await writeFile(
    path,
    Buffer.concat([
      header,
      json,
      Buffer.alloc(paddedLength - json.length, 0x20),
      glb.subarray(jsonEnd),
    ]),
  );
  return tilings;
}
