# Lumen Demos

Follow the repository guidelines in AGENTS.md.

- pnpm is the package manager; just ready checks formatting, lint, and the build.
- Write modular TypeScript only. Do not introduce Python generators or tests.
- Compositions live under src/compositions/<demo>/ with separate scene modules.
- Shared visual primitives live under src/shared/; app and tooling have separate directories.
- Keep animation moving and omit unnecessary callouts, tip panels, and decoration.
- Native and WASM output must share composition data and bundled fonts.
- Preserve concurrent edits and clean up any servers or utilities you start.
