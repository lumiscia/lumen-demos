# Lumen Demos

Follow the repository guidelines in AGENTS.md.

- pnpm is the package manager; just ready checks formatting, lint, and the build.
- Write modular TypeScript only. Do not introduce Python generators or tests.
- Each composition is a root-level package whose src/index.ts default-exports a Demo, with separate scene modules.
- Helpers stay inside their composition. tooling/ holds only the export and render CLI; fonts/, wasm/ and bench/ hold the fonts, gallery and benchmark.
- Keep animation moving and omit unnecessary callouts, tip panels, and decoration.
- Native and WASM output must share composition data and bundled fonts.
- Preserve concurrent edits and clean up any servers or utilities you start.
