import { readFile, writeFile } from "node:fs/promises";

const textureTransform = "KHR_texture_transform";

interface TextureTransform {
  readonly offset?: readonly [number, number];
  readonly scale?: readonly [number, number];
  readonly rotation?: number;
  readonly texCoord?: number;
}

interface TextureInfo {
  readonly extensions?: Record<string, TextureTransform>;
}

interface ChairDocument {
  extensionsRequired: string[];
  extensionsUsed: string[];
  readonly materials: readonly {
    readonly pbrMetallicRoughness?: {
      readonly baseColorTexture?: TextureInfo;
      readonly metallicRoughnessTexture?: TextureInfo;
    };
    readonly normalTexture?: TextureInfo;
    readonly occlusionTexture?: TextureInfo;
  }[];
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

/** fframes reads TEXCOORD_0 for every map. Bake the chair's base-color transform into that set. */
export async function bakeChair(path: string): Promise<void> {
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
  const baked = new Set<number>();
  for (const mesh of document.meshes) {
    for (const { material, attributes } of mesh.primitives) {
      const transform =
        document.materials[material]?.pbrMetallicRoughness?.baseColorTexture?.extensions?.[
          textureTransform
        ];
      if (!transform) continue;
      const index = attributes["TEXCOORD_0"];
      const accessor = index === undefined ? undefined : document.accessors[index];
      const view = accessor && document.bufferViews[accessor.bufferView];
      if (
        !accessor ||
        !view ||
        index === undefined ||
        baked.has(index) ||
        (transform.texCoord ?? 0) !== 0 ||
        view.buffer !== 0 ||
        accessor.componentType !== 5126 ||
        accessor.type !== "VEC2"
      ) {
        throw new Error("Expected separate float TEXCOORD_0 accessors in SheenChair.");
      }
      baked.add(index);
      const [x, y] = transform.offset ?? [0, 0];
      const [sx, sy] = transform.scale ?? [1, 1];
      const cos = Math.cos(transform.rotation ?? 0);
      const sin = Math.sin(transform.rotation ?? 0);
      const base = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
      for (let vertex = 0; vertex < accessor.count; vertex++) {
        const offset = base + vertex * (view.byteStride ?? 8);
        const u = bin.readFloatLE(offset) * sx;
        const v = bin.readFloatLE(offset + 4) * sy;
        bin.writeFloatLE(x + cos * u - sin * v, offset);
        bin.writeFloatLE(y + sin * u + cos * v, offset + 4);
      }
      delete accessor.min;
      delete accessor.max;
    }
  }

  document.extensionsRequired = document.extensionsRequired.filter(
    (name) => name !== textureTransform,
  );
  document.extensionsUsed = document.extensionsUsed.filter((name) => name !== textureTransform);
  for (const material of document.materials) {
    const textures = [
      material.pbrMetallicRoughness?.baseColorTexture,
      material.pbrMetallicRoughness?.metallicRoughnessTexture,
      material.normalTexture,
      material.occlusionTexture,
    ];
    for (const texture of textures) {
      if (texture?.extensions) delete texture.extensions[textureTransform];
    }
  }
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
}
