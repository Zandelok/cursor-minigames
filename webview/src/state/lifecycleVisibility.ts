import { type AgentLifecycleState } from "../protocol/messages";

export type OverlayMode = "running" | "paused" | "agent finished";

export interface PanelVisibleDecision {
  paused: boolean;
  overlay: OverlayMode;
}

export function decidePanelVisibleState(
  agentState: AgentLifecycleState
): PanelVisibleDecision {
  if (agentState === "running") {
    return { paused: false, overlay: "running" };
  }
  if (agentState === "finished") {
    return { paused: true, overlay: "agent finished" };
  }
  return { paused: true, overlay: "paused" };
}
