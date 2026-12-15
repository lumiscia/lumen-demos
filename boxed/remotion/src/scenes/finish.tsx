import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cancelRender, continueRender, delayRender } from "remotion";
import { Glow } from "../lib/filters.js";
import { ShaderPass } from "../lib/gl.js";
import { aberrationAt, cutKick } from "../lib/optics.js";
import { crt } from "../shaders/crt.js";
import { arcadeStart, height, reelEnd, width } from "../timing.js";
import { SvgFinish } from "./svg-finish.js";

interface Props {
  beat: number;
  children: ReactNode;
}

function settings(beat: number) {
  const kick = cutKick(beat);
  const aberration = aberrationAt(kick);
  // Fit the outermost channel of the barrel lens to the corners of the frame.
  let fit = 1;
  for (let i = 0; i < 6; i++) fit = 1 / ((1 + aberration) * (1 + 0.034 * fit * fit));
  const dither = kick * 0.41 + (beat >= arcadeStart && beat < reelEnd ? 0.43 : 0.32);
  return { kick, aberration, dither, fit };
}

// The bundled Chrome versions use two revisions of HTML-in-Canvas.
function sourceTexture(canvas: HTMLCanvasElement, layer: HTMLElement) {
  const gl = canvas.getContext("webgl2")!;
  const target = gl.TEXTURE_2D;
  gl.bindTexture(target, gl.createTexture());
  gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  canvas.setAttribute("layoutsubtree", "");
  canvas.setAttribute("content", "drawable");
  layer.setAttribute("drawable", "");
  gl.texStorage2D(target, 1, gl.RGBA8, width, height);
  return () => gl.texElementSubImage2D(target, 0, 0, 0, layer);
}

function Screen({ beat, children }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const draw = useRef<((beat: number) => void) | null>(null);
  useLayoutEffect(() => {
    const screen = canvas.current!;
    const pass = new ShaderPass(crt, width, height, screen);
    const upload = sourceTexture(screen, layer.current!);
    draw.current = (at) => {
      upload();
      pass.render(settings(at));
    };
    return () => pass.dispose();
  }, []);

  useLayoutEffect(() => {
    const screen = canvas.current!;
    // Remotion may capture immediately after React commits. Wait for the children's paint.
    let pending: number | null = delayRender("Paint CRT");
    const release = () => {
      if (pending !== null) continueRender(pending);
      pending = null;
    };
    const paint = () => {
      try {
        draw.current!(beat);
        release();
      } catch (error) {
        cancelRender(error);
      }
    };
    screen.addEventListener("paint", paint);
    screen.requestPaint?.();
    return () => {
      screen.removeEventListener("paint", paint);
      release();
    };
  }, [beat]);
  return (
    <canvas width={width} height={height} ref={canvas}>
      <div
        ref={layer}
        style={{ width, height, position: "relative", background: "black", overflow: "hidden" }}
      >
        <Glow threshold={0.8} radius={23} intensity={0.29}>
          {children}
        </Glow>
      </div>
    </canvas>
  );
}

export function Finish(props: Props) {
  const supported =
    typeof WebGL2RenderingContext !== "undefined" &&
    "requestPaint" in HTMLCanvasElement.prototype &&
    "texElementSubImage2D" in WebGL2RenderingContext.prototype;
  return supported ? <Screen {...props} /> : <SvgFinish {...props} />;
}
