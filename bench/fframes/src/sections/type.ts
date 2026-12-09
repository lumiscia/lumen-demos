import {
  band,
  colors,
  columns,
  counter,
  headline,
  scroll,
  spec,
  subtitle,
} from "@lumen-demos/bench-workload/sections/type";
import type { TextBlock, TextStyle } from "@lumen-demos/bench-workload/sections/type";
import type { SectionSource } from "../source.js";
import { baseline, num, rect, rust, str, svg, text } from "../source.js";

const style = (style: TextStyle) => `Style {
        family: ${str(style.font)},
        size: ${num(style.size)},
        weight: ${style.weight},
        line_height: ${num(style.lineHeight)},
        letter_spacing: ${num(style.letterSpacing)},
        baseline: ${num(baseline(style.font, style.size, style.lineHeight))},
        fill: ${str(style.color)},
    }`;

const block = (block: TextBlock) => `Block {
    style: ${style(block.style)},
    x: ${num(block.x)},
    y: ${num(block.y)},
    width: ${block.width === undefined ? "None" : `Some(${num(block.width)})`},
    paragraph_spacing: ${num(block.paragraphSpacing)},
    paragraphs: &[
${block.paragraphs.map((paragraph) => `        ${str(paragraph)},`).join("\n")}
    ],
}`;

/**
 * The columns are wrapped and the headline's glyphs measured once, before the first frame. Each
 * frame sets every column line, the posed headline glyphs and the counter as SVG text.
 */
export function typeSource(): SectionSource {
  const { style: head } = headline;
  const middle = headline.y + head.lineHeight / 2;
  const glyphBaseline = headline.y + baseline(head.font, head.size, head.lineHeight);
  return {
    items: `use text::{Block, Style};
const COLUMNS: &[Block] = &[
${columns.map((entry) => block(entry)).join(",\n")}
];
const HEADLINE: Style = ${style(head)};
const COUNTER: [&str; ${spec.frames}] = [
${Array.from({ length: spec.frames }, (_, frame) => `    ${str(counter.text(frame))},`).join("\n")}
];`,
    state: {
      text: `{
            let measure = text::Measure::new(&root.join("assets"));
            text::Layout {
                lines: COLUMNS.iter().flat_map(|block| measure.lines(block)).collect(),
                glyphs: measure.glyphs(&HEADLINE, ${str(headline.text)}, ${num(headline.x)}),
            }
        }`,
    },
    frame: `{
            let layout = self.text.as_ref().expect("the type layout is built before rendering");
            let scroll = ${rust(scroll)};
            let lines = layout.lines.iter().map(text::Line::svgr).collect::<Svgr>();
            let glyphs = layout.glyphs.iter().enumerate()
                .filter(|(_, g)| !g.text.trim().is_empty())
                .map(|(glyph, g)| {
                    let glyph = glyph as f64;
                    let offset = ${rust(headline.offsetY)};
                    let rotation = ${rust(headline.rotation)};
                    let opacity = ${rust(headline.opacity)};
                    let turn = format!("rotate({rotation} {} {})", g.x + g.advance / 2.0, ${num(middle)} + offset);
                    svgr!(<text x={g.x} y={${num(glyphBaseline)} + offset} transform={turn} opacity={opacity} font-family=${str(head.font)} font-size="${head.size}" font-weight="${head.weight}" fill=${str(head.color)}>{g.text}</text>)
                })
                .collect::<Svgr>();
            let counter = COUNTER[index];
            ${svg(`
              ${rect(0, 0, 1920, 1080, colors.paper)}
              <g transform={format!("translate(0 {scroll})")}>{lines}</g>
              ${rect(0, 0, 1920, band.height, colors.paper)}
              ${rect(band.rule.x, band.rule.y, band.rule.width, band.rule.height, colors.ink)}
              ${text({ ...subtitle.style, x: subtitle.x, y: subtitle.y, content: subtitle.paragraphs[0]! }, subtitle.style.color)}
              <text x="${counter.right}" y="${num(counter.y + baseline(counter.style.font, counter.style.size, counter.style.lineHeight))}" text-anchor="end" font-family=${str(counter.style.font)} font-weight="${counter.style.weight}" font-size="${counter.style.size}" fill=${str(counter.style.color)}>{counter}</text>
              {glyphs}
            `)}
        }`,
  };
}
