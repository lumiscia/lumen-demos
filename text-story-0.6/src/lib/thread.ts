import type { Message, Sender } from "../story.js";
import { at } from "../timing.js";
import { isZero, measured, minus, plus, px, type Length } from "./length.js";

/** Vertical sizes in pixels the thread is stacked with. */
export interface Spacing {
  /** Above the timestamp. */
  readonly top: number;
  readonly stamp: number;
  readonly afterStamp: number;
  /** Between bubbles from one sender. */
  readonly group: number;
  /** Where the sender changes. */
  readonly sender: number;
  /** The delivered label, with the gap above it, and the gap below it. */
  readonly delivered: number;
  readonly afterDelivered: number;
  readonly typing: number;
  /** A bubble's padding above and below its text, together. */
  readonly padding: number;
  readonly bottom: number;
}

export type Key = "stamp" | `bubble:${number}` | `typing:${number}` | `delivered:${number}`;

interface Item {
  readonly key: Key;
  readonly height: Length;
  readonly sender?: Sender;
}

/** The thread laid out as it stands from frame `at`, with the top of every item in it. */
export interface State {
  readonly at: number;
  readonly tops: ReadonlyMap<Key, Length>;
  readonly height: Length;
}

/** Where an item sits when it first shows, and how far it moves at each later layout. */
export interface Track {
  readonly base: Length;
  readonly shifts: readonly { readonly at: number; readonly by: Length }[];
}

export const arrival = (message: Message): number => at(message.beat);

export const typingFrom = (message: Message): number | undefined =>
  message.typing === undefined ? undefined : at(message.beat - message.typing);

/** The frame the next message from the same sender arrives, if it follows straight after. */
export function grouped(messages: readonly Message[], i: number): number | undefined {
  const next = messages[i + 1];
  const message = messages[i];
  return next !== undefined && next.from === message?.from ? arrival(next) : undefined;
}

/** The frame the next outgoing message after `i` arrives, which takes the delivered label. */
export function superseded(messages: readonly Message[], i: number): number | undefined {
  const next = messages.slice(i + 1).find((message) => message.from === "me");
  return next === undefined ? undefined : arrival(next);
}

function items(messages: readonly Message[], spacing: Spacing, frame: number): Item[] {
  const list: Item[] = [{ key: "stamp", height: px(spacing.stamp) }];
  const arrived = (message: Message) => arrival(message) <= frame;
  const lastMe = messages.reduce(
    (last, message, i) => (arrived(message) && message.from === "me" ? i : last),
    -1,
  );
  messages.forEach((message, i) => {
    if (!arrived(message)) return;
    list.push({
      key: `bubble:${i}`,
      height: plus(px(spacing.padding), measured(i)),
      sender: message.from,
    });
    if (i === lastMe) list.push({ key: `delivered:${i}`, height: px(spacing.delivered) });
  });
  messages.forEach((message, i) => {
    const from = typingFrom(message);
    if (from !== undefined && from <= frame && frame < arrival(message)) {
      list.push({ key: `typing:${i}`, height: px(spacing.typing), sender: message.from });
    }
  });
  return list;
}

function gap(previous: Item, item: Item, spacing: Spacing): number {
  if (previous.key === "stamp") return spacing.afterStamp;
  if (item.key.startsWith("delivered")) return 0;
  if (previous.key.startsWith("delivered")) return spacing.afterDelivered;
  if (previous.sender === undefined || item.sender === undefined) return spacing.sender;
  return previous.sender === item.sender ? spacing.group : spacing.sender;
}

/** The thread's layout before anything arrives and after each change, in order. */
export function states(messages: readonly Message[], spacing: Spacing): State[] {
  const changes = messages.flatMap((message) => {
    const from = typingFrom(message);
    return from === undefined ? [arrival(message)] : [from, arrival(message)];
  });
  const frames = [-Infinity, ...[...new Set(changes)].sort((a, b) => a - b)];
  return frames.map((frame) => {
    const tops = new Map<Key, Length>();
    let y = px(spacing.top);
    let previous: Item | undefined;
    for (const item of items(messages, spacing, frame)) {
      if (previous !== undefined) y = plus(y, px(gap(previous, item, spacing)));
      tops.set(item.key, y);
      y = plus(y, item.height);
      previous = item;
    }
    return { at: frame, tops, height: plus(y, px(spacing.bottom)) };
  });
}

/** Each item's place over the whole piece: it keeps its last place once it leaves the thread. */
export function tracks(list: readonly State[]): Map<Key, Track> {
  const found = new Map<Key, { base: Length; last: Length; shifts: Track["shifts"][number][] }>();
  for (const state of list) {
    for (const [key, top] of state.tops) {
      const track = found.get(key);
      if (track === undefined) {
        found.set(key, { base: top, last: top, shifts: [] });
        continue;
      }
      const by = minus(top, track.last);
      if (!isZero(by)) track.shifts.push({ at: state.at, by });
      track.last = top;
    }
  }
  return new Map([...found].map(([key, { base, shifts }]) => [key, { base, shifts }]));
}
