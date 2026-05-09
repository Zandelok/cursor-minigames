export type Direction = "up" | "down" | "left" | "right";
export type GameType = "snake" | "tetris" | "flappy";
export type GameStatus = "ready" | "running" | "paused" | "game_over";

export interface Position {
  x: number;
  y: number;
}

export interface SnakeSnapshot {
  game_type: "snake";
  status: GameStatus;
  width: number;
  height: number;
  snake: Position[];
  food: Position;
  score: number;
}

export interface GameSessionState {
  selectedGame: GameType;
  status: GameStatus;
  score: number;
  startedAt: number | null;
  elapsedMs: number;
}

export type GameSessionAction =
  | { type: "SET_GAME"; game: GameType }
  | { type: "RUN" }
  | { type: "PAUSE" }
  | { type: "GAME_OVER" }
  | { type: "RESET" }
  | { type: "SET_SCORE"; score: number }
  | { type: "ADVANCE_TIME"; deltaMs: number };

export const initialGameSessionState: GameSessionState = {
  selectedGame: "snake",
  status: "ready",
  score: 0,
  startedAt: null,
  elapsedMs: 0,
};

export function reduceGameSession(
  state: GameSessionState,
  action: GameSessionAction
): GameSessionState {
  switch (action.type) {
    case "SET_GAME":
      return {
        selectedGame: action.game,
        status: "ready",
        score: 0,
        startedAt: null,
        elapsedMs: 0,
      };
    case "RUN":
      return {
        ...state,
        status: "running",
        startedAt: state.startedAt ?? Date.now(),
      };
    case "PAUSE":
      return { ...state, status: "paused" };
    case "GAME_OVER":
      return { ...state, status: "game_over" };
    case "RESET":
      return {
        ...state,
        status: "ready",
        score: 0,
        startedAt: null,
        elapsedMs: 0,
      };
    case "SET_SCORE":
      return { ...state, score: action.score };
    case "ADVANCE_TIME":
      return { ...state, elapsedMs: state.elapsedMs + Math.max(0, action.deltaMs) };
    default:
      return state;
  }
}

function isPosition(value: unknown): value is Position {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as { x?: unknown; y?: unknown };
  return typeof candidate.x === "number" && typeof candidate.y === "number";
}

export function parseSnakeSnapshot(snapshotJson: string): SnakeSnapshot | null {
  const parsed: unknown = JSON.parse(snapshotJson);
  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  const candidate = parsed as Partial<SnakeSnapshot>;
  if (
    candidate.game_type !== "snake" ||
    (candidate.status !== "ready" &&
      candidate.status !== "running" &&
      candidate.status !== "paused" &&
      candidate.status !== "game_over") ||
    typeof candidate.width !== "number" ||
    typeof candidate.height !== "number" ||
    !Array.isArray(candidate.snake) ||
    !candidate.snake.every((segment) => isPosition(segment)) ||
    !isPosition(candidate.food) ||
    typeof candidate.score !== "number"
  ) {
    return null;
  }

  return candidate as SnakeSnapshot;
}

