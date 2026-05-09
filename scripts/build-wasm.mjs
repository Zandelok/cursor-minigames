#!/usr/bin/env node
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const gameCoreDir = path.join(projectRoot, "game-core");
const outDir = path.join(projectRoot, "webview", "wasm", "pkg");

const command = process.platform === "win32" ? "wasm-pack.exe" : "wasm-pack";
const args = ["build", "--target", "web", "--out-dir", outDir];

const child = spawn(command, args, {
  cwd: gameCoreDir,
  stdio: "inherit",
});

child.on("close", (code) => {
  process.exit(code ?? 1);
});

