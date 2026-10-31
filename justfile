default:
    @just --list

dev:
    pnpm dev

ready:
    pnpm format:check
    pnpm lint
    pnpm build

render demo:
    pnpm render {{demo}}

frame demo frame:
    pnpm render {{demo}} --frame {{frame}}

capture demo frame:
    pnpm capture {{demo}} --frame {{frame}}
