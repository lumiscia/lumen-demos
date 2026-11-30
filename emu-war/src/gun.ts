import { add, circle, ellipse, loop, poly, pt, type Part, type Pt } from "./ink.js";
import { FINE, INK, LIMB, LINE, STEEL, STEEL_SHADE, WOOD, WOOD_SHADE } from "./theme.js";

/** The tripod head, and the bore of the gun above it, in figure units (feet on y = 0). */
const HEAD: Pt = [0, -278];
const BORE: Pt = [0, -300];

/** Where a gunner's hand goes: the pistol grip. */
export const GRIP: Pt = add(BORE, [-46, 34]);

/** A Lewis gun on a tripod, pointing right: a fat cooling shroud, a pan magazine on top, a wooden butt. */
export function lewisGun(): Part[] {
  const g = (points: readonly Pt[]) => points.map((p) => add(BORE, p));
  const shroud: Pt[] = [
    [30, -22],
    [188, -17],
    [188, 17],
    [30, 22],
  ];
  return [
    {
      d: (
        [
          [120, 0],
          [-96, 0],
          [-14, 18],
        ] as Pt[]
      )
        .map((foot) => `M ${pt(HEAD)} L ${pt(foot)}`)
        .join(" "),
      line: LIMB + 2,
    },
    {
      d: poly([
        add(HEAD, [-16, -12]),
        add(HEAD, [16, -12]),
        add(HEAD, [12, 10]),
        add(HEAD, [-12, 10]),
      ]),
      fill: STEEL,
      line: FINE,
    },
    {
      d: poly(
        g([
          [-40, -12],
          [-150, -8],
          [-158, 32],
          [-138, 36],
          [-40, 12],
        ]),
      ),
      fill: WOOD,
      line: LINE,
    },
    {
      d: poly(
        g([
          [-150, 18],
          [-158, 32],
          [-138, 36],
          [-60, 16],
        ]),
      ),
      fill: WOOD_SHADE,
    },
    {
      d: poly(
        g([
          [-52, 10],
          [-32, 10],
          [-40, 52],
          [-60, 50],
        ]),
      ),
      fill: WOOD,
      line: LINE,
    },
    { d: poly(g(shroud)), fill: STEEL },
    {
      d: poly(
        g([
          [30, 8],
          [188, 6],
          [188, 17],
          [30, 22],
        ]),
      ),
      fill: STEEL_SHADE,
    },
    { d: poly(g(shroud)), line: LINE },
    {
      d: `M ${pt(add(BORE, [42, -8]))} L ${pt(add(BORE, [180, -6]))} M ${pt(add(BORE, [42, 2]))} L ${pt(add(BORE, [180, 2]))}`,
      line: 3,
    },
    {
      d: poly(
        g([
          [188, -7],
          [234, -6],
          [234, 6],
          [188, 7],
        ]),
      ),
      fill: STEEL,
      line: FINE,
    },
    {
      d: poly(
        g([
          [222, -6],
          [226, -17],
          [231, -6],
        ]),
      ),
      fill: INK,
    },
    {
      d: poly(
        g([
          [-44, -16],
          [34, -16],
          [34, 14],
          [-44, 14],
        ]),
      ),
      fill: STEEL,
      line: LINE,
    },
    {
      d: loop(
        g([
          [-52, -17],
          [-54, -29],
          [-40, -37],
          [36, -37],
          [50, -29],
          [48, -17],
        ]),
      ),
      fill: STEEL_SHADE,
      line: LINE,
    },
    {
      d: [-34, -18, 18, 34]
        .map((x) => `M ${pt(add(BORE, [x, -33]))} L ${pt(add(BORE, [x, -20]))}`)
        .join(" "),
      line: 3,
    },
    { d: ellipse(add(BORE, [-2, -40]), 10, 4), fill: STEEL, line: FINE },
    { d: circle(add(BORE, [8, 20]), 5), fill: STEEL, line: FINE },
  ];
}
