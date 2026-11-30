import { LAYOUT, PERIOD, STROKE, WORK } from "../layout.js";
import { f32, vec2 } from "../lib/wgsl.js";
import { H, W } from "../theme.js";

const radians = (degrees: number): number => (degrees * Math.PI) / 180;

/** The canvas, the world's layout, the work's sizes and the stroke widths, as WGSL constants. */
export const worldWgsl = /* wgsl */ `
const W: f32 = ${f32(W)};
const H: f32 = ${f32(H)};

const ZOOM: f32 = ${f32(LAYOUT.zoom)};
const SPACING: f32 = ${f32(LAYOUT.spacing)};
const PERIOD: f32 = ${f32(PERIOD)};
const NODE_HALF: vec2<f32> = ${vec2(LAYOUT.node[0] / 2, LAYOUT.node[1] / 2)};
const HEADER: f32 = ${f32(LAYOUT.header)};
const NODE_Y: f32 = ${f32(LAYOUT.nodeY)};
const LOOK_Y: f32 = ${f32(LAYOUT.lookY)};
const TRACK: f32 = ${f32(LAYOUT.track)};
const RULER_Y: f32 = ${f32(LAYOUT.rulerY)};
const GRID_STEP: f32 = ${f32(LAYOUT.grid)};
const FILE_EDGE: f32 = ${f32(LAYOUT.file)};
const TABLE: f32 = ${f32(LAYOUT.table)};
const BEAD_GAP: f32 = ${f32(LAYOUT.beadGap)};

const HEXAGON: f32 = ${f32(WORK.hexagon)};
const COPY: f32 = ${f32(WORK.copy)};
const RING: f32 = ${f32(WORK.ring)};
const CARD: vec2<f32> = ${vec2(WORK.card[0] / 2, WORK.card[1] / 2)};
const FRAME_SCALE: f32 = ${f32(WORK.frame)};
const TURN: f32 = ${f32(radians(WORK.turn))};
const STEP: f32 = ${f32(radians(WORK.step))};
// How far colour's roller travels either side of the card's centre.
const ROLLER_REACH: f32 = CARD.x + 34.0;

const GRID_W: f32 = ${f32(STROKE.grid)};
const OUTLINE: f32 = ${f32(STROKE.outline)};
const SHADOW: f32 = ${f32(STROKE.shadow)};
const WIRE: f32 = ${f32(STROKE.wire)};
const PORT: f32 = ${f32(STROKE.port)};
const PULSE_R: f32 = ${f32(STROKE.pulse)};
const INK_W: f32 = ${f32(STROKE.ink)};
const ARC_W: f32 = ${f32(STROKE.arc)};
const ROLLER_W: f32 = ${f32(STROKE.roller)};
const TICK: f32 = ${f32(STROKE.tick)};
const BEAD: f32 = ${f32(STROKE.bead)};
`;
