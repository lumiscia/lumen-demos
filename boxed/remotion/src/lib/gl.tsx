import { useLayoutEffect, useRef, type CSSProperties } from "react";

// Fragment shaders ported from the Lumen package's WGSL compute shaders. `pixel` is the integer
// pixel from the top left, as `id.xy` is there.
const vertex = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

export interface ShaderSource {
  uniforms: readonly string[];
  body: string;
}

const header = (uniforms: readonly string[]) => `#version 300 es
precision highp float;
uniform vec2 resolution;
${uniforms.map((name) => `uniform float ${name};`).join("\n")}
out vec4 fragColor;
`;

/** Draws one fragment shader into its own WebGL2 canvas. */
export class ShaderPass {
  readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext;
  private readonly locations = new Map<string, WebGLUniformLocation | null>();

  constructor(
    source: ShaderSource,
    width: number,
    height: number,
    canvas = document.createElement("canvas"),
  ) {
    this.canvas = canvas;
    canvas.width = width;
    canvas.height = height;
    const gl = canvas.getContext("webgl2", {
      // One oversized triangle covers every pixel, with no edges or depth tests.
      antialias: false,
      depth: false,
      preserveDrawingBuffer: true,
      premultipliedAlpha: true,
    });
    if (!gl) throw new Error("WebGL2 is unavailable");
    this.gl = gl;
    const compile = (type: number, text: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) ?? "shader failed to compile");
      }
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, header(source.uniforms) + source.body));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "shader failed to link");
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    for (const name of ["resolution", ...source.uniforms]) {
      this.locations.set(name, gl.getUniformLocation(program, name));
    }
  }

  render(values: Record<string, number>) {
    const { gl, canvas } = this;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(this.locations.get("resolution")!, canvas.width, canvas.height);
    for (const [name, value] of Object.entries(values)) {
      gl.uniform1f(this.locations.get(name) ?? null, value);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return canvas;
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

/** A shader drawn as a frame-sized layer. */
export function Shader({
  source,
  values,
  width = 1920,
  height = 1440,
  style,
}: {
  source: ShaderSource;
  values: Record<string, number>;
  width?: number;
  height?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pass = useRef<ShaderPass>(null);
  useLayoutEffect(() => {
    pass.current = new ShaderPass(source, width, height, ref.current!);
    return () => {
      pass.current?.dispose();
      pass.current = null;
    };
  }, [source, width, height]);
  const key = JSON.stringify(values);
  useLayoutEffect(() => {
    pass.current?.render(JSON.parse(key) as Record<string, number>);
  }, [key, source, width, height]);
  return (
    <canvas
      ref={ref}
      style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1440, ...style }}
    />
  );
}
