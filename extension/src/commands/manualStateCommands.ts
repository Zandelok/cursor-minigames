import * as vscode from "vscode";
import { type AgentActivityService, type AgentState } from "../activity/agentActivityService";

function registerManualState(
  context: vscode.ExtensionContext,
  service: AgentActivityService,
  command: string,
  state: AgentState
): void {
  const disposable = vscode.commands.registerCommand(command, () => {
    service.setState(state);
  });
  context.subscriptions.push(disposable);
}

export function registerManualStateCommands(
  context: vscode.ExtensionContext,
  service: AgentActivityService
): void {
  registerManualState(context, service, "minigames.setRunning", "running");
  registerManualState(context, service, "minigames.setFinished", "finished");
  registerManualState(context, service, "minigames.setUnknown", "unknown");
}

