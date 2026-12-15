import { mkdirSync, writeFileSync } from "node:fs";
import { score } from "./sound.js";

mkdirSync("output", { recursive: true });
writeFileSync("output/soundtrack.wav", score());
