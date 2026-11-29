import type { Pass } from "../lib/glb.js";

/** The models the scene draws, by name, as the generator writes them under the package. */
export const MODELS = ["island", "islet"] as const;
export type Model = (typeof MODELS)[number];

/** A model's file for `pass`, relative to the package, which is the render's media root. */
export const modelPath = (model: Model, pass: Pass): string => `models/${model}-${pass}.glb`;
