const test = require("node:test");
const assert = require("node:assert/strict");

const { AgentActivityService } = require("../dist/activity/agentActivityService.js");

function createService(states) {
  return new AgentActivityService("/tmp/unused-events.log", (state) => states.push(state));
}

test("activity service tracks nested start/stop transitions", () => {
  const states = [];
  const service = createService(states);

  service.handleHookEvent("sessionStart");
  service.handleHookEvent("subagentStart");
  service.handleHookEvent("subagentStop");
  service.handleHookEvent("sessionEnd");
  service.stop();

  assert.deepEqual(states, ["running", "finished"]);
});

test("watchdog transitions running state to unknown", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const states = [];
  const service = createService(states);

  service.setState("running");
  t.mock.timers.tick(30_001);
  service.stop();

  assert.deepEqual(states, ["running", "unknown"]);
});
