import { background, colors, overlays, pip } from "@lumen-demos/bench-workload/sections/video";
import type { Run } from "@lumen-demos/bench-workload/sections/video";
import type { SectionSource } from "../source.js";
import { disc, num, rect, str, svg, text, track } from "../source.js";

const run = ({ file, start, frames, from, rate }: Run) =>
  `    footage::Run { file: ${str(file)}, start: ${start}, frames: ${frames}, from: ${num(from)}, rate: ${num(rate)} },`;

/**
 * Each run is an fframes `Clip` (see `footage.rs`). The background runs stack in order, each
 * fading in over the one before; the panel shows whichever of its runs covers the frame.
 */
export function videoSource(): SectionSource {
  const { runs, crossfade } = background;
  const { scrim, bar, title, disc: marker } = overlays;
  const { enter, x, y, width, height, radius } = pip;
  return {
    items: `const BACKGROUND: [footage::Run; ${runs.length}] = [
${runs.map(run).join("\n")}
];
const PIP: [footage::Run; ${pip.runs.length}] = [
${pip.runs.map(run).join("\n")}
];
${track("DISC_X", marker.x)}`,
    frame: `{
            let fade_in = |shot: usize| match shot {
                0 => 1.0,
                _ => BACKGROUND.get(shot).map_or(0.0, |run| progress(index, run.start, ${crossfade})),
            };
            let footage = BACKGROUND.iter().enumerate()
                .filter_map(|(shot, run)| {
                    let image = run.image(&frame, ctx, None)?;
                    Some(svgr!(<g opacity={fade_in(shot)}><image href={image.href()} width="1920" height="1080" preserveAspectRatio="xMidYMid slice"/></g>))
                })
                .collect::<Svgr>();
            let titles: [f64; ${runs.length}] = std::array::from_fn(|shot| fade_in(shot) * (1.0 - fade_in(shot + 1)));
            let x = ${num(enter.fromX)} + ${num(x - enter.fromX)} * out_cubic(progress(index, ${enter.start}, ${enter.frames}));
            let panel = PIP.iter().find_map(|run| run.image(&frame, ctx, Some(${width}))).map(|image| svgr!(
                <image href={image.href()} x={x} y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" clip-path="url(#panel)"/>
            ));
            let bar_width = ${num(bar.width)} * out_cubic(progress(index, ${bar.start}, ${bar.frames}));
            let marker_x = sample(DISC_X, index as f64);
            ${svg(`
              <defs><clipPath id="panel"><rect x={x} y="${y}" width="${width}" height="${height}" rx="${radius}"/></clipPath></defs>
              ${rect(0, 0, 1920, 1080, colors.ink)}
              {footage}
              <g opacity="${scrim.opacity}">${rect(scrim.x, scrim.y, scrim.width, scrim.height, scrim.color)}</g>
              {panel}
              <rect x="${bar.x}" y="${bar.y}" width={bar_width} height="${bar.height}" fill=${str(bar.color)}/>
              ${disc("marker_x", num(marker.y), marker.size, marker.color)}
              ${runs.map((shot, index) => `<g opacity={titles[${index}]}>${text({ ...title, content: shot.title }, title.color)}</g>`).join("\n              ")}
            `)}
        }`,
  };
}
