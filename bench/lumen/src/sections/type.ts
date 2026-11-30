import { expr, nodes as n, vec2 } from "@lumiscia/lumen-sdk";
import type { Expr } from "@lumiscia/lumen-sdk";
import {
  band,
  colors,
  columns,
  counter,
  expression,
  headline,
  scroll,
  spec,
  subtitle,
} from "@lumen-demos/bench-workload/sections/type";
import type { Term, TextBlock, TextStyle } from "@lumen-demos/bench-workload/sections/type";
import { backdrop, composition } from "../composition.js";

const number = (term: Term) => expr<number>(expression(term));

const styled = (style: TextStyle) => ({
  font_family: style.font,
  font_size: style.size,
  font_weight: style.weight,
  line_height: style.lineHeight,
  letter_spacing: style.letterSpacing,
  color: style.color,
});

/** A block with its paragraphs as lines of one node, wrapped by Lumen at the block's width. */
const text = (block: TextBlock, y: number | Expr<number> = block.y) =>
  n.text({
    ...styled(block.style),
    content: block.paragraphs.join("\n"),
    position: vec2(block.x, y),
    paragraph_spacing: block.paragraphSpacing,
    ...(block.width === undefined ? {} : { max_width: block.width }),
  });

const rectangle = (x: number, y: number, width: number, height: number, paint: `#${string}`) =>
  n.fill_2d({
    geometry: n.shape_2d({ geometry_kind: "rectangle", width, height, position: vec2(x, y) }),
    paint,
  });

/** Column blocks all move by the shared scroll offset. */
const scrolled = (block: TextBlock) =>
  text(block, expr<number>(`${block.y} + ${expression(scroll)}`));

export const create = () =>
  composition(spec).addOutput(
    n.raster_multimerge({
      layers: [
        backdrop(spec, colors.paper),
        ...columns.map(scrolled),
        n.render_2d({
          drawing: n.merge_2d({
            drawings: [
              rectangle(0, 0, spec.width, band.height, colors.paper),
              rectangle(band.rule.x, band.rule.y, band.rule.width, band.rule.height, colors.ink),
            ],
          }),
        }),
        text(subtitle),
        n.text({
          ...styled(counter.style),
          content: expr<string>(counter.expression),
          alignment_horizontal: "right",
          position: vec2(counter.right, counter.y),
        }),
        n.text({
          ...styled(headline.style),
          content: headline.text,
          position: vec2(headline.x, headline.y),
          // Matches the browsers, whose per-glyph inline blocks are shaped one by one.
          font_features: { kern: 0, liga: 0 },
          glyph_offset: vec2(0, number(headline.offsetY)),
          glyph_rotation: number(headline.rotation),
          glyph_opacity: number(headline.opacity),
        }),
      ],
    }),
  );
