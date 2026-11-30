default:
    @just --list

ready:
    pnpm format:check
    pnpm lint
    pnpm check
