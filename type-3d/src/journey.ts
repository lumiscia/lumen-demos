import type { Path } from "./components/camera.js";
import { add } from "./lib/space.js";
import type { Room } from "./rooms/room.js";

/** The camera's pace against its average: settled into a room, and through a way out. */
const SETTLED = 0.65;
const THROUGH = 1.35;

/**
 * The camera's poses through every room. It is slowest where each room settles and fastest through
 * the way out, on the crossing. The next pass begins as far past the last way out as the pose
 * before it stands short of it.
 */
export function journey(rooms: readonly Room[]): Path {
  const poses = rooms.flatMap((room) => room.poses);
  const [first, before, last] = [poses[0], poses[poses.length - 2], poses[poses.length - 1]];
  if (!first || !before || !last) throw new Error("The rooms need at least two poses.");
  let count = 0;
  const pins = rooms.flatMap((room) => {
    const start = count;
    count += room.poses.length;
    return [
      { pose: start + 1, at: room.settle, pace: SETTLED },
      { pose: count - 1, at: room.crossing, pace: THROUGH },
    ];
  });
  const ahead = add(last.eye, add(last.eye, before.eye, -1));
  return { poses, pins, shift: add(ahead, first.eye, -1) };
}
