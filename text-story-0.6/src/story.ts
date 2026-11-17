export type Sender = "them" | "me";

export interface Message {
  readonly from: Sender;
  readonly text: string;
  /** The beat the bubble arrives on: it is halfway grown here. */
  readonly beat: number;
  /** Beats the typing indicator shows before it, for incoming messages. */
  readonly typing?: number;
}

export interface Story {
  readonly contact: string;
  readonly initial: string;
  /** The timestamp the thread opens under. */
  readonly day: string;
  readonly time: string;
  readonly messages: readonly Message[];
}

export const STORY: Story = {
  contact: "Mara",
  initial: "M",
  day: "Today",
  time: "8:14 AM",
  messages: [
    { from: "them", text: "how are my plants doing??", beat: 0.25 },
    { from: "me", text: "thriving! I water them every morning", beat: 1.5 },
    { from: "them", text: "every morning?", beat: 3.5, typing: 1 },
    { from: "me", text: "yep. the tall one even grew an inch", beat: 5 },
    { from: "me", text: "you're welcome", beat: 6 },
    { from: "them", text: "they're plastic", beat: 9.5, typing: 2.5 },
  ],
};

/** The word the ground prints in giant type, one for each palette in turn. */
export const WORDS = ["THRIVING", "GROWING", "PLASTIC"] as const;
