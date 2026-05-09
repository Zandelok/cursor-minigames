import * as fs from "node:fs";

export type HookEvent =
  | "sessionStart"
  | "sessionEnd"
  | "subagentStart"
  | "subagentStop"
  | "stop";

interface HookEnvelope {
  event?: string;
}

const HOOK_EVENTS: HookEvent[] = [
  "sessionStart",
  "sessionEnd",
  "subagentStart",
  "subagentStop",
  "stop",
];

function isHookEvent(value: unknown): value is HookEvent {
  return typeof value === "string" && HOOK_EVENTS.includes(value as HookEvent);
}

export function isStartHookEvent(event: HookEvent): boolean {
  return event === "sessionStart" || event === "subagentStart";
}

export function isStopHookEvent(event: HookEvent): boolean {
  return event === "sessionEnd" || event === "subagentStop" || event === "stop";
}

export class HooksSource {
  private timer: NodeJS.Timeout | undefined;
  private lastMtimeMs = 0;
  private lastOffset = 0;
  private partialLine = "";

  constructor(private readonly hooksFilePath: string) {}

  start(onEvent: (event: HookEvent) => void): void {
    this.stop();
    this.timer = setInterval(() => {
      this.poll(onEvent);
    }, 1000);
    this.poll(onEvent);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  private poll(onEvent: (event: HookEvent) => void): void {
    let stat: fs.Stats;
    try {
      stat = fs.statSync(this.hooksFilePath);
    } catch {
      return;
    }

    if (stat.size < this.lastOffset) {
      this.lastOffset = 0;
      this.partialLine = "";
    }
    if (stat.mtimeMs <= this.lastMtimeMs && stat.size === this.lastOffset) {
      return;
    }
    this.lastMtimeMs = stat.mtimeMs;

    const nextChunk = readChunk(this.hooksFilePath, this.lastOffset, stat.size);
    this.lastOffset += nextChunk.bytesRead;
    if (!nextChunk.content) {
      return;
    }

    const lines = `${this.partialLine}${nextChunk.content}`.split("\n");
    this.partialLine = lines.pop() ?? "";
    for (const line of lines) {
      if (line.trim().length === 0) {
        continue;
      }
      const event = parseHookEvent(line);
      if (event) {
        onEvent(event);
      }
    }
  }
}

function parseHookEvent(rawLine: string): HookEvent | null {
  const payload = parseJsonLine(rawLine);
  if (!payload || typeof payload !== "object") {
    return null;
  }
  const envelope = payload as HookEnvelope;
  if (!isHookEvent(envelope.event)) {
    return null;
  }
  return envelope.event;
}

function parseJsonLine(rawLine: string): unknown {
  try {
    return JSON.parse(rawLine);
  } catch {
    return undefined;
  }
}

function readChunk(
  filePath: string,
  offset: number,
  fileSize: number
): { content: string; bytesRead: number } {
  const bytesToRead = Math.max(0, fileSize - offset);
  if (bytesToRead === 0) {
    return { content: "", bytesRead: 0 };
  }

  const fd = fs.openSync(filePath, "r");
  try {
    const buffer = Buffer.allocUnsafe(bytesToRead);
    const bytesRead = fs.readSync(fd, buffer, 0, bytesToRead, offset);
    if (bytesRead <= 0) {
      return { content: "", bytesRead: 0 };
    }
    return {
      content: buffer.subarray(0, bytesRead).toString("utf-8"),
      bytesRead,
    };
  } finally {
    fs.closeSync(fd);
  }
}

