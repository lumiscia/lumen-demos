# Lumen Demos

TypeScript compositions, local WASM previews, native video renders, and reproducible rendering benchmarks for Lumen.

## General guidelines

- Do not edit AGENTS.md or CLAUDE.md unless explicitly asked.
- Keep all composition authoring and generation in TypeScript. Do not add Python generators.
- Do not add tests or test infrastructure. Verify with focused type checks, lint, and real rendered frames.
- Keep modules small and organized by demo, scene, and responsibility. Avoid monolithic composition files.
- Use the same composition, fonts, dimensions, and frame clock in preview and export.
- Motion should flow continuously through scene changes. Avoid long static title holds.
- Avoid unnecessary explanatory callouts, tips, badges, and UI decoration.
- Preserve other contributors' edits and clean up processes you start.

## Tooling

- Use pnpm. Run pnpm install when dependencies change.
- pnpm dev runs the local gallery; check existing processes before starting it.
- pnpm check, pnpm lint, and pnpm format:check check TypeScript and source quality.
- pnpm render <demo> renders locally; append --frame <n> for a PNG.
- pnpm capture <demo> --frame <n> captures the real WASM canvas.
- Use just ready before publishing substantial changes.
- Keep generated images, video, benchmark results, and composition JSON under output/ or public/renders/.

## Code style

- Prefer simple, typed functions and explicit public types.
- Browser compositions import the dependency-free builder from @lumiscia/lumen-shared; Node render clients use @lumiscia/lumen-sdk.
- Reuse shared design primitives, but give each film its own pacing and visual treatment.
- Pin Lumen package versions together. Fix upstream issues upstream rather than writing local binding stubs.
- Use Conventional Commits. Do not rely on pre-commit hooks.

## Glossary

- Composition: the serializable Lumen node graph and its timeline.
- Native render: local wgpu rendering through lumen-local, encoded with FFmpeg.
- WASM preview: the browser rendering of the same composition using Lumen's published bindings.
- Cold/warm: benchmark cache and process states explicitly recorded by the harness.
