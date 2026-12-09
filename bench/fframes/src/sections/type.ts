import {
  band,
  colors,
  columns,
  counter,
  headline,
  scroll,
  subtitle,
} from "@lumen-demos/bench-workload/sections/type";
import { num, rect, rust, str, svg, text } from "../source.js";

export function typeSource(): string {
  return `{
    let scroll = ${rust(scroll)};
    let column_text = [${columns
      .map(
        ({ x, y, width, paragraphs, paragraphSpacing, style }) =>
          `block(&mut frame, ctx, ${x}, ${y}, ${width ?? 0}, ${paragraphSpacing}, ${style.lineHeight}, ${num(style.letterSpacing)},
        FontQuery { family: ${str(style.font)}, weight: ${style.weight}, size: ${style.size}, ..Default::default() },
        ${str(style.color)}, &[${paragraphs.map(str).join(", ")}])`,
      )
      .join(",\n")}].into_iter().collect::<Svgr>();
    let mut x = ${num(headline.x)};
    let glyphs = ${str(headline.text)}.char_indices().enumerate().map(|(glyph, (offset, ch))| {
      let value = &${str(headline.text)}[offset..offset + ch.len_utf8()];
      let glyph = glyph as f64;
      let y = ${num(headline.y + headline.style.size * 0.94)} + ${rust(headline.offsetY)};
      let rotation = ${rust(headline.rotation)};
      let opacity = ${rust(headline.opacity)};
      let turn = format!("rotate({rotation} {x} {y})");
      let result = if ch.is_whitespace() { Svgr::empty() } else {
        svgr!(<text x={x} y={y} transform={turn} opacity={opacity} font-family=${str(headline.style.font)} font-size="${headline.style.size}" fill=${str(headline.style.color)}>{value}</text>)
      };
      x += frame.text_width(ctx, FontQuery { family: ${str(headline.style.font)}, size: ${headline.style.size}, weight: 400, ..Default::default() }, value)
        .expect("headline font must be staged") as f64;
      result
    }).collect::<Svgr>();
    let counter = format!("{:07}", 37 * index * index + 911 * index);
    ${svg(`
      ${rect(0, 0, 1920, 1080, colors.paper)}
      <g transform={format!("translate(0 {scroll})")}>{column_text}</g>
      ${rect(0, 0, 1920, band.height, colors.paper)}
      ${rect(band.rule.x, band.rule.y, band.rule.width, band.rule.height, colors.ink)}
      ${text({ ...subtitle.style, x: subtitle.x, y: subtitle.y, content: subtitle.paragraphs[0]! }, subtitle.style.color)}
      <text x="${counter.right}" y="${counter.y + counter.style.size * 0.95}" text-anchor="end" font-family=${str(counter.style.font)} font-weight="${counter.style.weight}" font-size="${counter.style.size}" fill=${str(counter.style.color)}>{counter}</text>
      {glyphs}
    `)}
  }`;
}
