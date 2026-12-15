import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { image, type ImageName } from "../../lib/assets.js";
import { baselineOffset } from "../../lib/fonts.js";
import { ShaderPass } from "../../lib/gl.js";
import { clamp, mod, range } from "../../lib/math.js";
import { sunsetSky, water } from "../../shaders/index.js";

// The 2D sprites game from the editor, drawn at its native 336 × 256 so it upscales to hard
// pixels. Eight pixels of overscan surround the 320 × 240 CRT.
export const arcadeWidth = 336;
export const arcadeHeight = 256;

const jumpBeats = 2;
const crest = jumpBeats / 2;
const peak = 98;
const scrollSpeed = 120;
const curvature = 70.8;

const swim = (beat: number) => ({ age: mod(beat, jumpBeats), x: beat * 5.04 + 115.7 });

function hills(layer: number) {
  const ridge = range(121).map((i) => {
    const x = i * 4;
    const y =
      142 + 8 * layer + 10 * Math.sin(x / 16 + layer) + 3 * Math.sin(x / 5.45) + Math.sin(x * 0.7);
    return `L${x} ${Math.round(y)}`;
  });
  return new Path2D(`M0 175 ${ridge.join(" ")} L480 175 Z`);
}
const ridges = [
  [hills(0), 10.8, "#751c91"],
  [hills(1), 20.4, "#571279"],
  [hills(2), 30, "#39085d"],
] as const;

const ink = "#110638";
const frond = new Path2D("M0 0 Q18 -16 41 6 L29 1 L31 5 L21 0 L22 4 L13 0 L8 3 Z");
const island = new Path2D("M-77 0 Q-46 -8 -33 -10 Q-5 -22 24 -12 L58 -6 L74 0 Z");
const trunk = new Path2D("M-4 -9 Q-3 -52 15 -77 L18 -76 Q3 -48 4 -9 Z");

function palm(ctx: CanvasRenderingContext2D, x: number, y: number, sx: number, sy: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.fillStyle = ink;
  ctx.fill(island);
  ctx.fill(trunk);
  for (const side of [-1, 1]) {
    [-24, 9, 39].forEach((angle, i) => {
      ctx.save();
      ctx.translate(16, -75);
      ctx.rotate((side * angle * Math.PI) / 180);
      ctx.scale(side * (1.12 - i * 0.1), 1);
      ctx.fill(frond);
      ctx.restore();
    });
  }
  ctx.restore();
}

function sprite(
  ctx: CanvasRenderingContext2D,
  name: ImageName,
  x: number,
  y: number,
  sx = 1,
  sy = sx,
  rotate = 0,
) {
  const art = image(name);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y);
  ctx.rotate((rotate * Math.PI) / 180);
  ctx.scale(sx, sy);
  ctx.drawImage(art, -art.width / 2, -art.height / 2);
  ctx.restore();
}

function hudLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
) {
  ctx.font = "900 21px 'Geist Mono'";
  ctx.letterSpacing = "1.3px";
  ctx.textAlign = "left";
  ctx.lineJoin = "miter";
  const base = y + baselineOffset("Geist Mono", 21);
  ctx.strokeStyle = "#261053";
  ctx.lineWidth = 2.5;
  ctx.strokeText(text, x + 1, base + 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.8;
  ctx.strokeText(text, x, base);
  ctx.fillStyle = color;
  ctx.fillText(text, x, base);
}

interface Passes {
  sky: ShaderPass;
  water: ShaderPass;
  dolphin: HTMLCanvasElement;
}

function draw(ctx: CanvasRenderingContext2D, passes: Passes, beat: number) {
  const sun = { beat, sunX: beat * 9.36 + 142 };
  const { age, x } = swim(beat);
  ctx.clearRect(0, 0, arcadeWidth, arcadeHeight);
  ctx.drawImage(passes.sky.render(sun), 0, 0);
  for (const [ridge, speed, color] of ridges) {
    ctx.save();
    ctx.translate(-beat * speed, 0);
    ctx.fillStyle = color;
    ctx.fill(ridge);
    ctx.restore();
  }
  ctx.drawImage(passes.water.render(sun), 0, 0);
  palm(ctx, beat * -57.6 + 257, 168, 1, 1);
  palm(ctx, beat * -80.4 + 63, 169, -0.86, 0.88);
  palm(ctx, beat * -80.4 + 604, 169, -1.15, 1.04);

  // Each ring scrolls in to cross the dolphin at the top of a jump, then bursts.
  for (const index of [0, 1, 2]) {
    const elapsed = beat - (index * jumpBeats + crest);
    const center = x - elapsed * scrollSpeed;
    if (elapsed < 0) {
      sprite(ctx, "ring", center, peak, 1 / (Math.cos(beat * 6) * 0.36 + 1.12), 1);
    } else if (elapsed > 0 && elapsed < 0.69) {
      sprite(ctx, "spark", center, peak, clamp(elapsed * 2.52, 0.01, 1.7));
    }
  }
  const shrink = clamp(1 - age, 0, 1);
  ctx.fillStyle = "#b8ffff";
  for (const drop of range(11)) {
    const px = x + (Math.cos(drop * 2.45) * 94 - 65) * age;
    const py = (age * 276 - 98 - Math.sin(drop * 3.3) * 82) * age + 170;
    ctx.fillRect(px - 2 * shrink, py - 2 * shrink, 4 * shrink, 4 * shrink);
  }

  // The dolphin fades below the waterline through a gradient mask.
  const t = age - crest;
  const layer = passes.dolphin.getContext("2d")!;
  layer.globalCompositeOperation = "source-over";
  layer.clearRect(0, 0, arcadeWidth, arcadeHeight);
  const slope = t * ((2 * curvature) / scrollSpeed);
  sprite(
    layer,
    "dolphin",
    x,
    t * t * curvature + peak,
    2.64,
    2.64,
    (Math.atan2(slope, 1) * 180) / Math.PI,
  );
  const mask = layer.createLinearGradient(0, 166, 0, 179);
  mask.addColorStop(0, "#ffffffff");
  mask.addColorStop(1, "#ffffff38");
  layer.globalCompositeOperation = "destination-in";
  layer.fillStyle = mask;
  layer.fillRect(0, 0, arcadeWidth, arcadeHeight);
  ctx.drawImage(passes.dolphin, 0, 0);

  // The coin bounces each time the ring count goes up.
  const count = Math.floor((beat + crest) / jumpBeats);
  const bounce = count > 0 ? 0.00034 ** mod(beat + crest, jumpBeats) * 4 : 0;
  hudLabel(ctx, "2D", 44, 40, "#ffda17");
  hudLabel(ctx, "SPRITES", 86, 40, "#ffffff");
  ctx.save();
  ctx.translate(237, 40);
  ctx.scale(bounce * 0.07 + 1, bounce * 0.07 + 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 7, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#ff9200";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  hudLabel(ctx, "x", 254, 40 - bounce, "#ffffff");
  hudLabel(ctx, `0${count}`, 268, 40 - bounce, "#ffda17");
}

/** The arcade at arcade-local `beat`, as a 336 × 256 canvas styled by the caller. */
export function Arcade({ beat, style }: { beat: number; style?: CSSProperties }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const passes = useRef<Passes>(null);
  useLayoutEffect(() => {
    const dolphin = document.createElement("canvas");
    dolphin.width = arcadeWidth;
    dolphin.height = arcadeHeight;
    passes.current = {
      sky: new ShaderPass(sunsetSky, arcadeWidth, arcadeHeight),
      water: new ShaderPass(water, arcadeWidth, arcadeHeight),
      dolphin,
    };
    return () => {
      passes.current?.sky.dispose();
      passes.current?.water.dispose();
      passes.current = null;
    };
  }, []);
  useLayoutEffect(() => {
    if (passes.current) draw(canvas.current!.getContext("2d")!, passes.current, beat);
  }, [beat]);
  return (
    <canvas
      ref={canvas}
      width={arcadeWidth}
      height={arcadeHeight}
      style={{ position: "absolute", left: 0, top: 0, imageRendering: "pixelated", ...style }}
    />
  );
}
