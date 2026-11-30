export interface Project {
  readonly title: string;
  readonly frames: number;
}

/** One person's row: everything personal in the piece comes from here. */
export interface Recap {
  readonly handle: string;
  readonly year: number;
  readonly frames: number;
  readonly hours: number;
  readonly busiest: string;
  /** Their five most rendered projects, first place first. */
  readonly top: readonly [Project, Project, Project, Project, Project];
  /** A short line about first place. */
  readonly note: string;
}

export const RECAP: Recap = {
  handle: "@lumiscia",
  year: 2026,
  frames: 2_418_600,
  hours: 1_284,
  busiest: "August",
  top: [
    { title: "Low Tide", frames: 412_800 },
    { title: "Night Market", frames: 388_200 },
    { title: "Moth & Lamp", frames: 301_500 },
    { title: "Ferry Song", frames: 254_900 },
    { title: "Small Hours", frames: 197_300 },
  ],
  note: "212 renders, most of them after midnight",
};

/** The product's own words, the same on every row. */
export const COPY = {
  title: "your year in frames",
  frames: "frames",
  rendered: "rendered",
  hours: "hours exported",
  busiest: "busiest month",
  top: "your top projects",
} as const;
