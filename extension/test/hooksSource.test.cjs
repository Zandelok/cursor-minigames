const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { HooksSource } = require("../dist/activity/hooksSource.js");

function makeTempFile(name, contents) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "minigames-hooks-"));
  const filePath = path.join(dir, name);
  fs.writeFileSync(filePath, contents, "utf-8");
  return { dir, filePath };
}

function poll(source, onEvent) {
  source.poll(onEvent);
}

test("hooks source ignores malformed and unknown events", () => {
  const { dir, filePath } = makeTempFile(
    "events.log",
    [
      '{"event":"sessionStart"}',
      '{"event":"invalid"}',
      "{not-json}",
      '{"event":"stop"}',
      "",
    ].join("\n")
  );
  const source = new HooksSource(filePath);
  const events = [];

  poll(source, (event) => events.push(event));

  assert.deepEqual(events, ["sessionStart", "stop"]);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("hooks source handles file truncation by resetting offset", () => {
  const { dir, filePath } = makeTempFile("events.log", '{"event":"sessionStart"}\n');
  const source = new HooksSource(filePath);
  const events = [];

  poll(source, (event) => events.push(event));
  fs.writeFileSync(filePath, '{"event":"stop"}\n', "utf-8");
  poll(source, (event) => events.push(event));

  assert.deepEqual(events, ["sessionStart", "stop"]);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("hooks source survives short reads without losing lines", () => {
  const { dir, filePath } = makeTempFile(
    "events.log",
    ['{"event":"sessionStart"}', '{"event":"sessionEnd"}', ""].join("\n")
  );
  const source = new HooksSource(filePath);
  const events = [];

  const originalReadSync = fs.readSync;
  fs.readSync = (fd, buffer, offset, length, position) => {
    const boundedLength = Math.max(1, Math.floor(length / 2));
    return originalReadSync(fd, buffer, offset, boundedLength, position);
  };

  try {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      poll(source, (event) => events.push(event));
      if (events.length >= 2) {
        break;
      }
    }
  } finally {
    fs.readSync = originalReadSync;
    fs.rmSync(dir, { recursive: true, force: true });
  }

  assert.deepEqual(events, ["sessionStart", "sessionEnd"]);
});
