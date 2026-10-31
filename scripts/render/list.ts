import { listDemos } from "../shared/demos.js";

for (const demo of await listDemos()) {
  console.log(
    `${demo.id.padEnd(20)} ${demo.durationSeconds}s · ${demo.width}×${demo.height} · ${demo.fps}fps · ${demo.title}`,
  );
}
