import {
  HooksSource,
  type HookEvent,
  isStartHookEvent,
  isStopHookEvent,
} from "./hooksSource";

export type AgentState = "idle" | "running" | "finished" | "errored" | "unknown";

export class AgentActivityService {
  private hooksSource: HooksSource | null = null;
  private currentState: AgentState = "unknown";
  private activeCounter = 0;
  private watchdog: NodeJS.Timeout | null = null;

  constructor(
    private readonly hooksFilePath: string,
    private readonly onStateChange: (state: AgentState) => void
  ) {}

  start(): void {
    this.hooksSource = new HooksSource(this.hooksFilePath);
    this.hooksSource.start((event) => this.handleHookEvent(event));
    this.armWatchdog();
  }

  stop(): void {
    this.hooksSource?.stop();
    this.hooksSource = null;
    if (this.watchdog) {
      clearTimeout(this.watchdog);
      this.watchdog = null;
    }
  }

  setState(state: AgentState): void {
    this.activeCounter = state === "running" ? 1 : 0;
    this.emit(state);
    this.armWatchdog();
  }

  private handleHookEvent(event: HookEvent): void {
    if (isStartHookEvent(event)) {
      this.activeCounter += 1;
      this.emit("running");
      this.armWatchdog();
      return;
    }

    if (isStopHookEvent(event)) {
      this.activeCounter = Math.max(0, this.activeCounter - 1);
      if (this.activeCounter > 0) {
        this.emit("running");
      } else {
        this.emit("finished");
      }
      this.armWatchdog();
    }
  }

  private emit(state: AgentState): void {
    if (this.currentState === state) {
      return;
    }
    this.currentState = state;
    this.onStateChange(state);
  }

  private armWatchdog(): void {
    if (this.watchdog) {
      clearTimeout(this.watchdog);
    }
    this.watchdog = setTimeout(() => {
      if (this.currentState === "running") {
        this.activeCounter = 0;
        this.emit("unknown");
      }
    }, 30_000);
  }
}

