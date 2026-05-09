const test = require("node:test");
const assert = require("node:assert/strict");

const {
  handleWebviewToExtensionMessage,
  parseWebviewToExtensionMessage,
} = require("../dist/panel/webviewMessages.js");

test("ready message is parsed and triggers bootstrap callback", () => {
  let readyCalls = 0;
  const consumed = handleWebviewToExtensionMessage(
    { protocolVersion: 1, type: "ready" },
    () => {
      readyCalls += 1;
    }
  );

  assert.equal(consumed, true);
  assert.equal(readyCalls, 1);
});

test("unknown message shape is ignored safely", () => {
  let readyCalls = 0;
  const consumed = handleWebviewToExtensionMessage(
    { protocolVersion: 1, type: "not-a-real-event" },
    () => {
      readyCalls += 1;
    }
  );

  assert.equal(consumed, false);
  assert.equal(readyCalls, 0);
});

test("game event payloads are accepted without ready side-effects", () => {
  let readyCalls = 0;
  const parsed = parseWebviewToExtensionMessage({
    protocolVersion: 1,
    type: "gameEvent",
    event: "scoreChanged",
    score: 11,
  });
  const consumed = handleWebviewToExtensionMessage(parsed, () => {
    readyCalls += 1;
  });

  assert.deepEqual(parsed, {
    protocolVersion: 1,
    type: "gameEvent",
    event: "scoreChanged",
    score: 11,
  });
  assert.equal(consumed, true);
  assert.equal(readyCalls, 0);
});
