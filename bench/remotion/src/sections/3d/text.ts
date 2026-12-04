import type { Font } from "opentype.js";
import { ExtrudeGeometry, ShapePath } from "three";
import { scene } from "@lumen-demos/bench-workload/sections/3d";

type Title = typeof scene.text;

/**
 * The title's glyph outlines, kerned by opentype.js, extruded and bevelled inside its outline and
 * depth, centred horizontally and in depth with its baseline at y = 0.
 */
export function titleGeometry(font: Font, title: Title): ExtrudeGeometry {
  const outline = new ShapePath();
  for (const command of font.getPath(title.content, 0, 0, title.size).commands) {
    if (command.type === "M") outline.moveTo(command.x, -command.y);
    else if (command.type === "L") outline.lineTo(command.x, -command.y);
    else if (command.type === "Q")
      outline.quadraticCurveTo(command.x1, -command.y1, command.x, -command.y);
    else if (command.type === "C")
      outline.bezierCurveTo(
        command.x1,
        -command.y1,
        command.x2,
        -command.y2,
        command.x,
        -command.y,
      );
  }
  const core = title.depth - 2 * title.bevel;
  const geometry = new ExtrudeGeometry(outline.toShapes(), {
    depth: core,
    curveSegments: 12,
    bevelEnabled: true,
    bevelThickness: title.bevel,
    bevelSize: title.bevel,
    bevelOffset: -title.bevel,
    bevelSegments: title.bevelSegments,
  });
  geometry.translate(-font.getAdvanceWidth(title.content, title.size) / 2, 0, -core / 2);
  return geometry;
}
