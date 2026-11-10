default:
    @just --list

dev:
    pnpm dev

ready:
    pnpm format:check
    pnpm lint
    pnpm check
    pnpm --filter @lumen-demos/wasm build

render demo:
    pnpm --filter ./{{demo}} render

frame demo frame:
    pnpm --filter ./{{demo}} render --frame {{frame}}

capture demo frame:
    pnpm capture {{demo}} --frame {{frame}}
