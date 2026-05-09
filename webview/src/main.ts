import {
  type AgentLifecycleState,
  type ExtensionToWebviewMessage,
  type GameEventType,
  type GameType,
  isExtensionToWebviewMessage,
} from "./protocol/messages";
import { InputController } from "./game/inputController";
import { SnakeRenderer } from "./game/snakeRenderer";
import { WasmBridge } from "./game/wasmBridge";
import { decidePanelVisibleState } from "./state/lifecycleVisibility";
import {
  initialGameSessionState,
  reduceGameSession,
  type GameSessionState,
} from "./state/gameSessionReducer";
import { updateOverlay } from "./ui/overlays";

declare function acquireVsCodeApi(): {
  postMessage: (message: unknown) => void;
};

const vscode = acquireVsCodeApi();

const app = document.getElementById("app");
if (!app) {
  throw new Error("Missing #app root element");
}

const status = document.createElement("p");
status.id = "status";
status.textContent = "Waiting for extension...";
app.appendChild(status);

const overlay = document.createElement("div");
overlay.id = "overlay";
overlay.style.display = "none";
overlay.style.position = "absolute";
overlay.style.inset = "0";
overlay.style.background = "rgba(0, 0, 0, 0.65)";
overlay.style.color = "#ffffff";
overlay.style.alignItems = "center";
overlay.style.justifyContent = "center";
overlay.style.fontFamily = "sans-serif";
overlay.style.fontSize = "18px";
app.appendChild(overlay);

const canvas = document.createElement("canvas");
canvas.id = "game-canvas";
canvas.width = 480;
canvas.height = 320;
app.appendChild(canvas);

const context = canvas.getContext("2d");
if (!context) {
  throw new Error("2D context is not available");
}

const inputController = new InputController();
const renderer = new SnakeRenderer(context, canvas);
const wasmBridge = new WasmBridge();

let currentGame: GameType = "snake";
let paused = false;
let currentAgentState: AgentLifecycleState = "unknown";
let started = false;
let previousFrame = 0;
let previousScore = -1;
let sessionState: GameSessionState = initialGameSessionState;

function applyAgentState(state: AgentLifecycleState): void {
  currentAgentState = state;
  status.textContent = `Agent: ${state}`;
  if (state === "finished") {
    updateOverlay(overlay, "agent finished", sessionState.score);
    return;
  }
  if (state === "running") {
    updateOverlay(overlay, "running");
    return;
  }
  if (state === "unknown" || state === "errored") {
    updateOverlay(overlay, "paused");
  }
}

async function ensureStarted(): Promise<void> {
  if (started) {
    return;
  }
  await wasmBridge.initialize(24, 16, currentGame);
  started = true;
}

function postGameEvent(event: GameEventType, score?: number): void {
  vscode.postMessage({ protocolVersion: 1, type: "gameEvent", event, score });
}

function setPausedState(nextPaused: boolean): void {
  paused = nextPaused;
  if (paused) {
    wasmBridge.pause();
    sessionState = reduceGameSession(sessionState, { type: "PAUSE" });
  } else {
    wasmBridge.resume();
    sessionState = reduceGameSession(sessionState, { type: "RUN" });
  }
}

async function frame(now: number): Promise<void> {
  if (!paused) {
    await ensureStarted();
    const dt = previousFrame === 0 ? 16.0 : now - previousFrame;
    const snapshot = wasmBridge.update(inputController.consumeInputJson(), dt);
    if (snapshot) {
      renderer.render(snapshot);
      sessionState = reduceGameSession(sessionState, { type: "ADVANCE_TIME", deltaMs: dt });
      sessionState = reduceGameSession(sessionState, {
        type: "SET_SCORE",
        score: snapshot.score,
      });
      if (snapshot.score !== previousScore) {
        previousScore = snapshot.score;
        postGameEvent("scoreChanged", snapshot.score);
      }
      if (snapshot.status === "game_over") {
        paused = true;
        sessionState = reduceGameSession(sessionState, { type: "GAME_OVER" });
        status.textContent = `Game over. Score: ${snapshot.score}`;
        updateOverlay(overlay, "game over", snapshot.score);
        postGameEvent("gameOver", snapshot.score);
      }
    } else {
      status.textContent = "Invalid game snapshot";
      paused = true;
      updateOverlay(overlay, "paused");
    }
    previousFrame = now;
  } else {
    previousFrame = now;
  }

  requestAnimationFrame((time) => {
    void frame(time);
  });
}

function handleMessage(message: ExtensionToWebviewMessage): void {
  switch (message.type) {
    case "extensionReady":
      status.textContent = "Mini Games ready";
      updateOverlay(overlay, "ready");
      break;
    case "bootstrapState":
      currentGame = message.game;
      const shouldPause = message.paused || !message.panelVisible;
      if (started) {
        wasmBridge.setGame(currentGame);
      }
      sessionState = reduceGameSession(sessionState, {
        type: "SET_GAME",
        game: currentGame,
      });
      setPausedState(shouldPause);
      applyAgentState(message.state);
      break;
    case "panelVisible": {
      const decision = decidePanelVisibleState(currentAgentState);
      setPausedState(decision.paused);
      status.textContent = `Panel visible (${currentGame})`;
      updateOverlay(
        overlay,
        decision.overlay,
        decision.overlay === "agent finished" ? sessionState.score : undefined
      );
      break;
    }
    case "panelHidden":
      setPausedState(true);
      status.textContent = "Panel hidden (paused)";
      updateOverlay(overlay, "paused");
      break;
    case "togglePause":
      setPausedState(!paused);
      status.textContent = paused ? "Paused" : "Running";
      updateOverlay(overlay, paused ? "paused" : "running");
      break;
    case "setGame":
      currentGame = message.game;
      wasmBridge.setGame(currentGame);
      previousScore = -1;
      sessionState = reduceGameSession(sessionState, {
        type: "SET_GAME",
        game: currentGame,
      });
      setPausedState(false);
      status.textContent = `Game selected: ${message.game}`;
      updateOverlay(overlay, "running");
      postGameEvent("started");
      break;
    case "agentStateChanged":
      applyAgentState(message.state);
      break;
  }
}

window.addEventListener("message", (event: MessageEvent<unknown>) => {
  if (!isExtensionToWebviewMessage(event.data)) {
    return;
  }
  handleMessage(event.data);
});

vscode.postMessage({ protocolVersion: 1, type: "ready" });
requestAnimationFrame((time) => {
  void frame(time);
});

