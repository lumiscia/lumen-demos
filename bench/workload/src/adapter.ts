export const tools = ["lumen", "remotion", "hyperframes"] as const;
export type Tool = (typeof tools)[number];

export interface Command {
  readonly binary: string;
  readonly args: readonly string[];
  readonly env?: NodeJS.ProcessEnv;
  readonly cwd?: string;
}

/**
 * How one renderer runs the workload. Everything but `render` happens outside timing, and every
 * method reads the project `prepare` built in `directory`.
 */
export interface Adapter {
  readonly tool: Tool;
  /** Builds the project the timed render reads: exported JSON, a bundle or generated HTML. */
  readonly prepare: (directory: string) => Promise<void>;
  /** The timed render: one fresh renderer process writing the 60-second MP4 to `output`. */
  readonly render: (directory: string, output: string) => Command;
  /** Renders one frame to a PNG, for checking that the three renderers line up. */
  readonly still: (directory: string, frame: number, output: string) => Promise<void>;
  /** Versions, binaries and browsers for the report; a change means the project is stale. */
  readonly describe: (directory: string) => Promise<Record<string, unknown>>;
}

/** The encoder target every adapter asks its renderer for. */
export const encoding = {
  codec: "libx264",
  crf: 18,
  preset: "medium",
  pixelFormat: "yuv420p",
  container: "mp4",
  audio: false,
} as const;
