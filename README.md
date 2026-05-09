# Cursor Agent Mini-Games

Cursor-compatible extension that opens a mini-games webview panel during agent runs.
The extension host is TypeScript, and game simulation logic is Rust compiled to WebAssembly.

## Repository Layout

- `extension/` - VS Code/Cursor extension host.
- `webview/` - Webview client assets and runtime.
- `game-core/` - Rust game simulation core compiled to WASM.
- `scripts/` - Build helpers.
- `docs/` - Integration and QA documentation.

## Prerequisites

- Node.js 20+
- npm 10+
- Rust toolchain
- `wasm-pack`

## Quick Start

```bash
npm install
npm run wasm:build
npm run build
npm run test
```

## Commands

- `npm run build` - build extension host and webview TS.
- `npm run lint` - TypeScript typecheck and formatting checks.
- `npm run test` - run extension/webview unit tests and Rust tests.
- `npm run wasm:build` - compile Rust game core to web WASM package.

## Lifecycle Sources

- `hooks` mode reads newline-delimited JSON events from `minigames.hooksEventSourcePath`.
  The extension activates on startup, so hooks mode can react without manually running an extension command first.
- `manual` mode uses command palette controls:
  - `Mini-Games: Set Agent Running (Manual)`
  - `Mini-Games: Set Agent Finished (Manual)`
  - `Mini-Games: Set Agent Unknown (Manual)`

See `docs/hooks-integration.md` for event format and setup details.

## Quality Gates

- Automated tests are covered by:
  - `extension/test/panelStateMachine.test.cjs`
  - `webview/test/gameSessionReducer.test.mjs`
  - `game-core/tests/game_core_api.rs`
- Manual checks are listed in `docs/qa-checklist.md`.

