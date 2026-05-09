import { type AgentState } from "../activity/agentActivityService";
import { type FinishPolicy } from "../config/settings";

export type PanelState = "closed" | "open-hidden" | "open-visible";

export interface PanelMachineState {
  panelState: PanelState;
  agentState: AgentState;
  pinned: boolean;
}

export type PanelMachineEvent =
  | { type: "PANEL_OPENED" }
  | { type: "PANEL_HIDDEN" }
  | { type: "PANEL_VISIBLE" }
  | { type: "PANEL_CLOSED" }
  | { type: "PIN_CHANGED"; pinned: boolean }
  | { type: "AGENT_STATE_CHANGED"; state: AgentState; finishPolicy: FinishPolicy };

export const initialPanelMachineState: PanelMachineState = {
  panelState: "closed",
  agentState: "unknown",
  pinned: false,
};

export function reducePanelState(
  state: PanelMachineState,
  event: PanelMachineEvent
): PanelMachineState {
  switch (event.type) {
    case "PANEL_OPENED":
      return { ...state, panelState: "open-visible" };
    case "PANEL_HIDDEN":
      if (state.panelState === "closed") {
        return state;
      }
      return { ...state, panelState: "open-hidden" };
    case "PANEL_VISIBLE":
      if (state.panelState === "closed") {
        return state;
      }
      return { ...state, panelState: "open-visible" };
    case "PANEL_CLOSED":
      return { ...state, panelState: "closed" };
    case "PIN_CHANGED":
      return { ...state, pinned: event.pinned };
    case "AGENT_STATE_CHANGED": {
      if (event.state !== "finished" || state.pinned) {
        return { ...state, agentState: event.state };
      }
      if (event.finishPolicy === "close") {
        return { ...state, agentState: event.state, panelState: "closed" };
      }
      return { ...state, agentState: event.state };
    }
    default:
      return state;
  }
}

