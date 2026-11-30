import { linearWgsl } from "../lib/colour.js";
import { CLIP_SKY, FAR_HILL, INK, LIGHT, NEAR_HILL, RED, WHITE } from "../theme.js";

/** The film's colours as linear WGSL constants. */
export const PALETTE_WGSL = /* wgsl */ `
const INK: vec3<f32> = ${linearWgsl(INK)};
const WHITE: vec3<f32> = ${linearWgsl(WHITE)};
const LIGHT: vec3<f32> = ${linearWgsl(LIGHT)};
const RED: vec3<f32> = ${linearWgsl(RED)};
const SKY: vec3<f32> = ${linearWgsl(CLIP_SKY)};
const FAR_HILL: vec3<f32> = ${linearWgsl(FAR_HILL)};
const NEAR_HILL: vec3<f32> = ${linearWgsl(NEAR_HILL)};
`;
