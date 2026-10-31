import { palette } from "../../../shared/design/palette.js";
import { appear, disappear, expression, move, sum } from "../clock.js";
import { artwork } from "../frame/artwork.js";
import { Drawing, heading, label, pulse } from "../graph/drawing.js";
import { graphNode } from "../graph/node.js";

export function connections(draw: Drawing): void {
  draw.background();
  heading(draw, "Pull it apart.", "Follow the connections.");
  const graph = new Drawing(draw.composition);
  graph.line(
    [
      [440, 493],
      [620, 493],
      [620, 649],
      [800, 649],
    ],
    palette.orange,
    5,
    appear(1, 2.5),
  );
  graph.line(
    [
      [440, 803],
      [620, 803],
      [620, 649],
      [800, 649],
    ],
    palette.ink,
    3,
    appear(1.2, 2.7),
  );
  graph.line(
    [
      [1120, 649],
      [1250, 649],
      [1250, 519],
      [1350, 519],
    ],
    palette.ink,
    3,
    appear(1.8, 3),
  );
  pulse(graph, expression("440 + mod(time * 240, 180)"), 486);
  pulse(graph, 613, expression("493 + mod(time * 240, 156)"));
  pulse(graph, expression("620 + mod(time * 240, 180)"), 642);
  pulse(graph, expression("1120 + mod(time * 240, 130)"), 642);
  graph.shape({
    width: move(0, 120, 0.4, 1, "out_expo"),
    height: 14,
    position: [250, 427],
    fill_paint: palette.ink,
  });
  graph.shape({
    width: move(0, 120, 0.6, 1.2, "out_expo"),
    height: 14,
    position: [250, 737],
    fill_paint: palette.ink,
  });
  artwork(
    graph,
    {
      x: move(220, 120, 0.7, 1.5, "out_cubic"),
      y: move(400, 250, 0.7, 1.5, "out_back"),
      scale: move(0.03, 0.3, 0.7, 1.4, "out_expo"),
    },
    { words: false, paper: false, imprint: false, opacity: appear(0.7, 0.9) },
  );
  artwork(
    graph,
    {
      x: move(250, 128, 1, 1.8, "out_cubic"),
      y: move(720, 605, 1, 1.8, "out_cubic"),
      scale: move(0.03, 0.29, 1, 1.8, "out_expo"),
    },
    { square: false, paper: false, imprint: false, opacity: appear(1, 1.2) },
  );
  graphNode(graph, { x: 120, y: 440, scale: 1 }, "shape", palette.orange);
  graphNode(graph, { x: 120, y: 750, scale: 1 }, "text", palette.ink);
  graphNode(graph, { x: 800, y: 596, scale: 1 }, "raster_multimerge", palette.orange);
  artwork(
    graph,
    {
      x: move(1120, 1350, 2.1, 3, "out_cubic"),
      y: move(620, 400, 2.1, 3, "out_cubic"),
      scale: move(0.04, 0.44, 2.1, 3, "out_expo"),
    },
    { opacity: appear(2.1, 2.3) },
  );
  label(graph, "media_output", 1390, 697, palette.ink, appear(2.8, 3.2));
  label(graph, "sources", 120, 944, palette.muted);
  draw.place(graph, {
    x: sum(
      move(530, 0, 0, 2.6),
      expression("-5 * time"),
      move(0, -450, 3.6, 4.5),
      move(0, 450, 5, 5.8),
      move(0, -1200, 6.5, 7.4),
      move(0, -4100, 8.1, 10.6),
    ),
    y: sum(
      move(180, 0, 0, 2.6),
      move(0, -210, 3.6, 4.5),
      move(0, 210, 5, 5.8),
      move(0, -550, 6.5, 7.4),
      move(0, -2300, 8.1, 10.6),
    ),
    scale: sum(
      move(0.65, 1, 0, 2.6),
      move(0, 0.45, 3.6, 4.5),
      move(0, -0.45, 5, 5.8),
      move(0, 1.2, 6.5, 7.4),
      move(0, 4, 8.1, 10.6),
    ),
  });
  label(draw, "connections", 850, 962, palette.muted, disappear(8, 9));
}
