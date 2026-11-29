export type Sender = "them" | "me";

export interface Message {
  readonly from: Sender;
  /** The words, or none for the clip. */
  readonly text?: string;
  /** The frame the bubble pops in on, in the first pass of the loop. */
  readonly at: number;
  /** The frame its typing indicator shows from, for incoming messages. */
  readonly typing?: number;
}

/** One pass of the thread. The loop scrolls it once, and the next pass follows straight on. */
export const STORY: readonly Message[] = [
  { from: "me", text: "can you make us a tiny video?", at: 18 },
  { from: "them", text: "how tiny?", at: 86, typing: 52 },
  { from: "me", text: "8 seconds. and it has to loop", at: 150 },
  { from: "them", at: 252, typing: 190 },
  { from: "me", text: "ok but where does it start?", at: 330 },
  { from: "them", text: "it doesn't", at: 414, typing: 372 },
];
