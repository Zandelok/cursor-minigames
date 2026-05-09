import init, { GameCore } from "../../wasm/pkg/game_core";
import {
  type GameType,
  parseSnakeSnapshot,
  type SnakeSnapshot,
} from "../state/gameSessionReducer";

export class WasmBridge {
  private core: GameCore | null = null;

  async initialize(
    width: number,
    height: number,
    gameType: GameType
  ): Promise<void> {
    await init();
    this.core = new GameCore(width, height, gameType);
  }

  update(inputJson: string, dtMs: number): SnakeSnapshot | null {
    if (!this.core) {
      return null;
    }
    this.core.update(inputJson, dtMs);
    return parseSnakeSnapshot(this.core.snapshot_json());
  }

  setGame(gameType: GameType): void {
    this.core?.set_game(gameType);
  }

  pause(): void {
    this.core?.pause();
  }

  resume(): void {
    this.core?.resume();
  }

  reset(): void {
    this.core?.reset();
  }
}

