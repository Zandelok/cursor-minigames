import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

const modulePath = path.resolve(
  process.cwd(),
  "webview/dist/state/lifecycleVisibility.js"
);
const source = await fs.readFile(modulePath, "utf8");
const visibilityModule = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
);

const { decidePanelVisibleState } = visibilityModule;

test("running lifecycle keeps panel visible flow running", () => {
  assert.deepEqual(decidePanelVisibleState("running"), {
    paused: false,
    overlay: "running",
  });
});

test("finished lifecycle does not force resume on panel visible", () => {
  assert.deepEqual(decidePanelVisibleState("finished"), {
    paused: true,
    overlay: "agent finished",
  });
});

test("unknown and errored lifecycles remain paused on panel visible", () => {
  assert.deepEqual(decidePanelVisibleState("unknown"), {
    paused: true,
    overlay: "paused",
  });
  assert.deepEqual(decidePanelVisibleState("errored"), {
    paused: true,
    overlay: "paused",
  });
});
