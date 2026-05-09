import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

const modulePath = path.resolve(
  process.cwd(),
  "webview/dist/state/gameSessionReducer.js"
);
const source = await fs.readFile(modulePath, "utf8");
const reducerModule = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
);

const { initialGameSessionState, reduceGameSession } = reducerModule;

test("set game resets score and status", () => {
  const state = reduceGameSession(
    {
      ...initialGameSessionState,
      status: "running",
      score: 42,
      startedAt: Date.now(),
      elapsedMs: 2500,
    },
    { type: "SET_GAME", game: "flappy" }
  );

  assert.equal(state.selectedGame, "flappy");
  assert.equal(state.status, "ready");
  assert.equal(state.score, 0);
  assert.equal(state.elapsedMs, 0);
});

test("advance time only adds non-negative values", () => {
  let state = reduceGameSession(initialGameSessionState, {
    type: "ADVANCE_TIME",
    deltaMs: 40,
  });
  state = reduceGameSession(state, { type: "ADVANCE_TIME", deltaMs: -10 });
  assert.equal(state.elapsedMs, 40);
});

