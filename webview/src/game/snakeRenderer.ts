import { type SnakeSnapshot } from "../state/gameSessionReducer";

const BACKGROUND = "#0d1117";
const GRID = "#1f2937";
const SNAKE = "#22c55e";
const FOOD = "#f97316";

export class SnakeRenderer {
  constructor(
    private readonly context: CanvasRenderingContext2D,
    private readonly canvas: HTMLCanvasElement
  ) {}

  render(snapshot: SnakeSnapshot): void {
    const cellWidth = this.canvas.width / snapshot.width;
    const cellHeight = this.canvas.height / snapshot.height;

    this.context.fillStyle = BACKGROUND;
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.context.strokeStyle = GRID;
    this.context.lineWidth = 1;
    for (let x = 0; x <= snapshot.width; x += 1) {
      this.context.beginPath();
      this.context.moveTo(x * cellWidth, 0);
      this.context.lineTo(x * cellWidth, this.canvas.height);
      this.context.stroke();
    }
    for (let y = 0; y <= snapshot.height; y += 1) {
      this.context.beginPath();
      this.context.moveTo(0, y * cellHeight);
      this.context.lineTo(this.canvas.width, y * cellHeight);
      this.context.stroke();
    }

    this.context.fillStyle = SNAKE;
    for (const segment of snapshot.snake) {
      this.context.fillRect(
        segment.x * cellWidth + 1,
        segment.y * cellHeight + 1,
        cellWidth - 2,
        cellHeight - 2
      );
    }

    this.context.fillStyle = FOOD;
    this.context.fillRect(
      snapshot.food.x * cellWidth + 1,
      snapshot.food.y * cellHeight + 1,
      cellWidth - 2,
      cellHeight - 2
    );
  }
}

