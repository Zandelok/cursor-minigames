import { type Direction } from "../state/gameSessionReducer";

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
};

export class InputController {
  private pendingDirection: Direction | null = null;

  constructor() {
    window.addEventListener("keydown", (event) => {
      const direction = KEY_TO_DIRECTION[event.code];
      if (!direction) {
        return;
      }
      event.preventDefault();
      this.pendingDirection = direction;
    });
  }

  consumeInputJson(): string {
    const payload = JSON.stringify({
      direction: this.pendingDirection,
    });
    this.pendingDirection = null;
    return payload;
  }
}

