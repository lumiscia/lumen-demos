import type { Composition } from "@lumiscia/lumen-shared";

export interface DemoDefinition {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly durationSeconds: number;
  readonly fps: number;
  readonly width: number;
  readonly height: number;
  readonly posterFrame: number;
  readonly create: () => Composition;
}
