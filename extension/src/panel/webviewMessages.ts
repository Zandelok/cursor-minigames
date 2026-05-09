export type WebviewToExtensionMessage =
  | { protocolVersion: 1; type: "ready" }
  | { protocolVersion: 1; type: "gameEvent"; event: string; score?: number }
  | { protocolVersion: 1; type: "telemetryEvent"; name: string };

export function parseWebviewToExtensionMessage(
  value: unknown
): WebviewToExtensionMessage | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const payload = value as Record<string, unknown>;
  if (payload.protocolVersion !== 1 || typeof payload.type !== "string") {
    return null;
  }
  if (payload.type === "ready") {
    return { protocolVersion: 1, type: "ready" };
  }
  if (payload.type === "gameEvent" && typeof payload.event === "string") {
    const score = typeof payload.score === "number" ? payload.score : undefined;
    return {
      protocolVersion: 1,
      type: "gameEvent",
      event: payload.event,
      score,
    };
  }
  if (payload.type === "telemetryEvent" && typeof payload.name === "string") {
    return {
      protocolVersion: 1,
      type: "telemetryEvent",
      name: payload.name,
    };
  }
  return null;
}

export function handleWebviewToExtensionMessage(
  value: unknown,
  onReady: () => void
): boolean {
  const message = parseWebviewToExtensionMessage(value);
  if (!message) {
    return false;
  }
  if (message.type === "ready") {
    onReady();
  }
  return true;
}
