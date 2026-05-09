export type GameType = "snake" | "tetris" | "flappy";
export type AgentLifecycleState = "idle" | "running" | "finished" | "errored" | "unknown";
export type GameEventType = "started" | "scoreChanged" | "gameOver";

export type ExtensionToWebviewMessage =
  | { protocolVersion: 1; type: "extensionReady" }
  | {
      protocolVersion: 1;
      type: "bootstrapState";
      state: AgentLifecycleState;
      game: GameType;
      paused: boolean;
      panelVisible: boolean;
    }
  | { protocolVersion: 1; type: "panelVisible" }
  | { protocolVersion: 1; type: "panelHidden" }
  | { protocolVersion: 1; type: "togglePause" }
  | { protocolVersion: 1; type: "setGame"; game: GameType }
  | { protocolVersion: 1; type: "agentStateChanged"; state: AgentLifecycleState };

export type WebviewToExtensionMessage =
  | { protocolVersion: 1; type: "ready" }
  | { protocolVersion: 1; type: "gameEvent"; event: GameEventType; score?: number }
  | { protocolVersion: 1; type: "telemetryEvent"; name: string };

export function isExtensionToWebviewMessage(
  value: unknown
): value is ExtensionToWebviewMessage {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Record<string, unknown>;
  if (data.protocolVersion !== 1 || typeof data.type !== "string") {
    return false;
  }

  switch (data.type) {
    case "extensionReady":
    case "panelVisible":
    case "panelHidden":
    case "togglePause":
      return true;
    case "bootstrapState":
      return (
        (data.state === "idle" ||
          data.state === "running" ||
          data.state === "finished" ||
          data.state === "errored" ||
          data.state === "unknown") &&
        (data.game === "snake" || data.game === "tetris" || data.game === "flappy") &&
        typeof data.paused === "boolean" &&
        typeof data.panelVisible === "boolean"
      );
    case "setGame":
      return (
        data.game === "snake" || data.game === "tetris" || data.game === "flappy"
      );
    case "agentStateChanged":
      return (
        data.state === "idle" ||
        data.state === "running" ||
        data.state === "finished" ||
        data.state === "errored" ||
        data.state === "unknown"
      );
    default:
      return false;
  }
}

