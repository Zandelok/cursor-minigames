const test = require("node:test");
const assert = require("node:assert/strict");
const {
  initialPanelMachineState,
  reducePanelState,
} = require("../dist/state/panelStateMachine.js");

test("panel closes on finished state with close policy", () => {
  let state = reducePanelState(initialPanelMachineState, { type: "PANEL_OPENED" });
  state = reducePanelState(state, {
    type: "AGENT_STATE_CHANGED",
    state: "finished",
    finishPolicy: "close",
  });
  assert.equal(state.panelState, "closed");
});

test("panel stays open when pinned", () => {
  let state = reducePanelState(initialPanelMachineState, { type: "PANEL_OPENED" });
  state = reducePanelState(state, { type: "PIN_CHANGED", pinned: true });
  state = reducePanelState(state, {
    type: "AGENT_STATE_CHANGED",
    state: "finished",
    finishPolicy: "close",
  });
  assert.equal(state.panelState, "open-visible");
});

