import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  band,
  colors,
  columns,
  compile,
  counter,
  headline,
  scroll,
  spec,
  subtitle,
  textCss,
} from "@lumen-demos/bench-workload/sections/type";
import type { TextBlock } from "@lumen-demos/bench-workload/sections/type";
import { Fonts } from "../fonts.js";

const scrollAt = compile(scroll);
const glyph = {
  offsetY: compile(headline.offsetY),
  rotation: compile(headline.rotation),
  opacity: compile(headline.opacity),
};
const characters = [...headline.text];

/** A block whose paragraphs the browser wraps at the block's width. */
function Block({ block }: { block: TextBlock }) {
  const last = block.paragraphs.length - 1;
  return (
    <div
      style={{
        position: "absolute",
        left: block.x,
        top: block.y,
        ...(block.width === undefined ? { whiteSpace: "pre" } : { width: block.width }),
        ...textCss(block.style),
      }}
    >
      {block.paragraphs.map((paragraph, index) => (
        <p
          key={index}
          style={{ margin: 0, marginBottom: index < last ? block.paragraphSpacing : 0 }}
        >
          {paragraph}
        </p>
      ))}
    </div>
  );
}

export function Type() {
  const frame = useCurrentFrame();
  const time = frame / spec.fps;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: colors.paper }}>
      <Fonts />
      <div
        style={{ position: "absolute", inset: 0, transform: `translateY(${scrollAt({ time })}px)` }}
      >
        {columns.map((block) => (
          <Block key={block.id} block={block} />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: spec.width,
          height: band.height,
          backgroundColor: colors.paper,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: band.rule.x,
          top: band.rule.y,
          width: band.rule.width,
          height: band.rule.height,
          backgroundColor: colors.ink,
        }}
      />
      <Block block={subtitle} />
      <div
        style={{
          position: "absolute",
          right: spec.width - counter.right,
          top: counter.y,
          whiteSpace: "pre",
          ...textCss(counter.style),
        }}
      >
        {counter.text(frame)}
      </div>
      <div
        style={{
          position: "absolute",
          left: headline.x,
          top: headline.y,
          whiteSpace: "pre",
          fontKerning: "none",
          fontVariantLigatures: "none",
          ...textCss(headline.style),
        }}
      >
        {characters.map((character, index) => {
          const bindings = { time, glyph: index };
          return (
            <span
              key={index}
              style={{
                display: "inline-block",
                transform: `translateY(${glyph.offsetY(bindings)}px) rotate(${glyph.rotation(bindings)}deg)`,
                opacity: glyph.opacity(bindings),
              }}
            >
              {character}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}
