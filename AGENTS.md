# Lumen Demos

TypeScript compositions, native video renders, and reproducible rendering benchmarks for Lumen.

## General guidelines

- Do not edit AGENTS.md or CLAUDE.md unless explicitly asked.
- Keep all composition authoring and generation in TypeScript. Do not add Python generators.
- Do not add tests or test infrastructure. Verify with focused type checks, lint, and real rendered frames.
- Keep modules small and organized by demo, scene, and responsibility. Avoid monolithic composition files.
- Motion should flow continuously through scene changes. Avoid long static title holds.
- Avoid unnecessary explanatory callouts, tips, badges, and UI decoration.
- Preserve other contributors' edits and clean up processes you start.

## Tooling

- Use pnpm. Run pnpm install when dependencies change.
- Each composition is a root-level package whose src/main.ts builds its film with @lumiscia/lumen-sdk and renders it with @lumiscia/lumen-cli. fonts/ holds the bundled fonts and bench/ the benchmark.
- pnpm check, pnpm lint, and pnpm format:check check TypeScript and source quality.
- In a composition directory, pnpm render writes output/render.mp4 and pnpm render --frame <n> writes output/frame-<n>.png. From the root, use pnpm --filter ./<demo> render.
- pnpm bench prepare, stills and run drive the Lumen, Remotion and HyperFrames benchmark.
- Use just ready before publishing substantial changes.
- Keep generated images, video, benchmark results, and composition JSON under each package's output/.

## Code style

- Prefer simple, typed functions and explicit public types.
- Compositions import the builder from @lumiscia/lumen-sdk.
- Keep helpers inside each composition; there is no shared helper package. Give each film its own pacing and visual treatment.
- Pin Lumen package versions together. Fix upstream issues upstream rather than writing local binding stubs.
- Use Conventional Commits. Do not rely on pre-commit hooks.

## Glossary

- Composition: the serializable Lumen node graph and its timeline.
- Native render: local GPU rendering through the `lumen` CLI from `@lumiscia/lumen-cli`, which has FFmpeg linked in.
- Cold/warm: benchmark cache and process states explicitly recorded by the harness.
