import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import {
  aqua,
  beat,
  bg,
  blue,
  box,
  cream,
  draw,
  fill,
  shotFrame,
  gold,
  grape,
  group,
  ink,
  kick,
  oval,
  path,
  pink,
  placed,
  sparkles,
  stack,
  stroke,
} from "./art.js";

function cassette() {
  const shine = path("M -118 -78 Q -76 -120 -32 -115");
  const eyes = [-1, 1].map((s) => {
    const pupil = group(
      fill(oval(0, 0, 148), ink),
      fill(oval(-29, -30, 49), cream),
      fill(oval(23, 24, 24), aqua),
    );
    const blink = e.clamp(e.abs(shotFrame.sub(24)).mul(0.51), 0.08, 1);
    return placed(
      group(
        fill(oval(0, 0, 312), ink),
        fill(oval(0, 0, 274), cream),
        n.instance_2d({
          drawing: fill(box(-16, -145, 32, 45, 6), ink),
          count: 8,
          rotation: e.instance.mul(45).add(shotFrame.mul(9)),
        }),
        placed(pupil, e.sin(beat.mul(3)).mul(21), 0, 0, 1, blink),
        stroke(shine, cream, 9),
      ),
      s * 302,
      -14,
    );
  });
  const smile = path("M-91 32 Q0 88 91 32 Q 80 153 0 153 Q -80 153 -91 32 Z");
  const foot = path("M-455 367 L-378 206 L378 206 L455 367 Z");
  return group(
    fill(box(-644, -364, 1288, 783, 70), ink),
    fill(box(-620, -341, 1240, 736, 57), grape),
    fill(box(-620, -366, 1240, 724, 57), pink),
    stroke(box(-620, -366, 1240, 724, 57), ink, 20),
    fill(box(-521, -279, 1042, 472, 38), cream),
    fill(box(-521, -179, 1042, 222), gold),
    fill(box(-521, -192, 1042, 41), aqua),
    fill(box(-521, -239, 1042, 33), blue),
    stroke(box(-521, -279, 1042, 472, 38), ink, 17),
    ...eyes,
    fill(smile, ink),
    fill(oval(0, 118, 97, 48), pink),
    fill(oval(-139, 70, 63, 35), pink),
    fill(oval(139, 70, 63, 35), pink),
    fill(foot, aqua),
    stroke(foot, ink, 18),
    fill(box(-177, 253, 354, 39, 17), ink),
    ...[-1, 1].flatMap((s) => [
      fill(oval(280 * s, 291, 66), ink),
      ...[-286, 286].flatMap((y) => [
        fill(oval(571 * s, y, 42), ink),
        fill(box(571 * s - 14, y - 4, 28, 8), cream),
      ]),
    ]),
  );
}

export function springs() {
  const enter = e.spring(shotFrame.div(24), 275, 13).oneMinus();
  const phase = e.fract(beat);
  const hop = e.sin(phase.mul(Math.PI));
  const squash = e.cos(phase.mul(2 * Math.PI)).mul(0.12);
  const y = hop.mul(-160).add(762).sub(enter.mul(940));
  const sx = squash.add(1).sub(enter.mul(0.18));
  const sy = squash.oneMinus().add(enter.mul(0.28));
  const note = group(
    fill(oval(-39, 48, 96, 75), ink),
    fill(box(-14, -117, 23, 168), ink),
    fill(path("M0 -117 Q92 -88 70 -11 Q31 -58 0 -45Z"), ink),
  );
  const notes = n.instance_2d({
    drawing: note,
    count: 12,
    position: e.vec2(
      e.random(22, e.instance).mul(1920),
      e.fract(e.random(44, e.instance).sub(shotFrame.mul(0.014))).mul(1580),
    ),
    rotation: e.sin(beat.add(e.instance)).mul(32),
  });
  return stack(
    bg("#ffb936"),
    draw(
      notes,
      sparkles(cream),
      placed(fill(oval(0, 0, 1190, 93), "#ed6822"), 960, 1160, 0, sx),
      placed(
        cassette(),
        e.sin(beat.mul(Math.PI)).mul(84).add(960),
        y,
        e.cos(beat.mul(Math.PI)).mul(11),
        sx,
        sy,
      ),
    ),
  );
}

const curve =
  "M-90 914 C310 290 614 333 935 704 C1364 1200 453 1281 667 652 C844 125 1463 122 1550 540 C1640 972 1084 977 1332 660 Q1606 343 2040 711";
const star = path(
  "M0 -214 Q13 -214 26 -179 L78 -74 L201 -54 Q228 -51 204 -26 L110 66 L130 178 Q133 211 101 194 L0 139 L-108 192 Q-138 203 -131 168 L-112 62 L-206 -28 Q-228 -51 -199 -56 L-78 -74 L-24 -185 Q-15 -214 0 -214Z",
);
const route = path(curve);

export function paths() {
  const u = shotFrame.mul(0.0235).add(0.041);
  const tail = e.max(0, u.sub(0.56));
  const rainbow = ([pink, "#ff8343", gold, aqua, blue, grape] as const).map((paint, i) =>
    placed(
      n.stroke_2d({
        geometry: route,
        width: 33,
        paint,
        trim_start: tail,
        trim_end: u,
      }),
      0,
      31 * i - 75,
    ),
  );
  const head = group(
    stroke(star, ink, 47),
    stroke(star, cream, 26),
    fill(star, gold),
    ...[-1, 1].flatMap((s) => [
      fill(oval(52 * s, 3, 26, 63), ink),
      fill(oval(85 * s, 44, 37, 21), pink),
    ]),
    stroke(path("M-35 43 Q0 89 35 43"), ink, 13),
  );
  return stack(
    bg("#24156d"),
    draw(
      sparkles(aqua, 105),
      sparkles(cream, 36),
      n.stroke_2d({
        geometry: route,
        width: 7,
        dash: [17, 27],
        paint: "#917fff",
        trim_start: u,
      }),
      ...rainbow,
      n.merge_2d({
        drawings: [head],
        position: e.path_point(curve, u),
        rotation: e.sin(beat.mul(4)).mul(26),
        scale: e.vec2(kick.mul(0.16).add(1), kick.mul(0.16).add(1)),
      }),
    ),
  );
}
