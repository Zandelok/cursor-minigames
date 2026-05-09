import * as vscode from "vscode";
import { AgentActivityService, type AgentState } from "./activity/agentActivityService";
import { registerManualStateCommands } from "./commands/manualStateCommands";
import { readSettings } from "./config/settings";
import { GamePanel } from "./panel/GamePanel";
import { handleWebviewToExtensionMessage } from "./panel/webviewMessages";
import {
  initialPanelMachineState,
  reducePanelState,
  type PanelMachineState,
} from "./state/panelStateMachine";

export function activate(context: vscode.ExtensionContext): void {
  const settings = readSettings();
  type GameName = typeof settings.defaultGame;
  let machineState: PanelMachineState = initialPanelMachineState;
  let currentAgentState: AgentState = "unknown";
  let selectedGame = settings.defaultGame;
  let paused = false;

  const postBootstrapState = (panel: GamePanel): void => {
    void panel.postMessage({
      protocolVersion: 1,
      type: "bootstrapState",
      state: currentAgentState,
      game: selectedGame,
      paused,
      panelVisible: panel.isVisible(),
    });
  };

  const panelMessageHandler = (message: unknown): void => {
    handleWebviewToExtensionMessage(message, () => {
      const panel = GamePanel.getCurrentPanel();
      if (panel) {
        postBootstrapState(panel);
      }
    });
  };

  const openPanelAndBootstrap = (): GamePanel => {
    const panel = GamePanel.createOrReveal(context.extensionUri, panelMessageHandler);
    machineState = reducePanelState(machineState, { type: "PANEL_OPENED" });
    postBootstrapState(panel);
    return panel;
  };

  const syncPanelFromState = (): void => {
    const panel = GamePanel.getCurrentPanel();
    if (panel && machineState.panelState === "closed") {
      panel.close();
    }
  };

  const isGameName = (value: string): value is GameName => {
    return value === "snake" || value === "tetris" || value === "flappy";
  };

  const onStateChange = (state: AgentState): void => {
    currentAgentState = state;
    machineState = reducePanelState(machineState, {
      type: "AGENT_STATE_CHANGED",
      state,
      finishPolicy: settings.onAgentFinish,
    });

    syncPanelFromState();

    const panel = GamePanel.getCurrentPanel();
    if (panel) {
      void panel.postMessage({
        protocolVersion: 1,
        type: "agentStateChanged",
        state,
      });
      return;
    }

    if (state === "running" && settings.autoOpenOnAgentRun) {
      const opened = openPanelAndBootstrap();
      void opened.postMessage({
        protocolVersion: 1,
        type: "agentStateChanged",
        state,
      });
    }
  };

  const activityService = new AgentActivityService(
    settings.hooksEventSourcePath,
    onStateChange
  );
  if (settings.lifecycleSource === "hooks") {
    activityService.start();
  }
  registerManualStateCommands(context, activityService);

  const openDisposable = vscode.commands.registerCommand(
    "minigames.openPanel",
    () => {
      const panel = openPanelAndBootstrap();
      void panel.postMessage({
        protocolVersion: 1,
        type: "setGame",
        game: selectedGame,
      });
    }
  );

  const pauseResumeDisposable = vscode.commands.registerCommand(
    "minigames.pauseResume",
    () => {
      const panel = GamePanel.getCurrentPanel();
      if (!panel) {
        return;
      }
      paused = !paused;
      void panel.postMessage({ protocolVersion: 1, type: "togglePause" });
    }
  );

  const switchGameDisposable = vscode.commands.registerCommand(
    "minigames.switchGame",
    async () => {
      const panel = GamePanel.getCurrentPanel();
      if (!panel) {
        return;
      }

      const availableGames = ["snake", "tetris", "flappy"] as const;
      const selected = await vscode.window.showQuickPick(availableGames, {
        title: "Select mini-game",
      });

      if (!selected || !isGameName(selected)) {
        return;
      }
      selectedGame = selected;
      paused = false;

      void panel.postMessage({
        protocolVersion: 1,
        type: "setGame",
        game: selected,
      });
    }
  );

  const pinDisposable = vscode.commands.registerCommand("minigames.togglePin", () => {
    machineState = reducePanelState(machineState, {
      type: "PIN_CHANGED",
      pinned: !machineState.pinned,
    });
    vscode.window.setStatusBarMessage(
      machineState.pinned ? "Mini-Games panel pinned" : "Mini-Games panel unpinned",
      2000
    );
  });

  context.subscriptions.push(
    openDisposable,
    pauseResumeDisposable,
    switchGameDisposable,
    pinDisposable,
    {
      dispose: () => activityService.stop(),
    }
  );
}

export function deactivate(): void {
  GamePanel.getCurrentPanel()?.close();
}

