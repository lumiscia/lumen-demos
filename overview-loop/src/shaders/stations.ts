import { colourTable, rgb } from "../lib/wgsl.js";
import { LOOKS, shade, STATION_COLOURS, STATIONS } from "../theme.js";

/**
 * The stations by name, their colours, and the looks render prints. World node `j` is station
 * `station_of(j)` of pipeline `pipeline_of(j)`; pipeline 0 is the one the loop follows.
 */
export const stationsWgsl = /* wgsl */ `
const STATIONS: i32 = ${STATIONS.length};
${STATIONS.map((station, i) => `const ${station.toUpperCase()}: i32 = ${i};`).join("\n")}

${colourTable(
  "STATION",
  STATIONS.map((station) => rgb(STATION_COLOURS[station])),
)}
${colourTable(
  "SHADE",
  STATIONS.map((station) => rgb(shade(STATION_COLOURS[station]))),
)}

const LOOKS: f32 = ${LOOKS.length}.0;
${colourTable(
  "LOOK_GROUND",
  LOOKS.map((look) => rgb(look.ground)),
)}
${colourTable(
  "LOOK_SHAPES",
  LOOKS.map((look) => rgb(look.shapes)),
)}

fn station_of(j: i32) -> i32 {
  return ((j % STATIONS) + STATIONS) % STATIONS;
}

fn pipeline_of(j: i32) -> f32 {
  return floor(f32(j) / f32(STATIONS));
}
`;
