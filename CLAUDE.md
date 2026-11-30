# Lumen Demos

Follow the repository guidelines in AGENTS.md.

- pnpm is the package manager; just ready checks formatting, lint, and the build.
- Write modular TypeScript only. Do not introduce Python generators or tests.
- Each composition is a root-level package whose src/main.ts renders its film through @lumiscia/lumen-cli, with separate scene modules.
- Helpers stay inside their composition. fonts/ and bench/ hold the fonts and benchmark.
- Keep animation moving and omit unnecessary callouts, tip panels, and decoration.
- Preserve concurrent edits and clean up any servers or utilities you start.
