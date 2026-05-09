import * as vscode from "vscode";
import * as path from "node:path";

export type FinishPolicy = "pause" | "close" | "keep-open";
export type LifecycleSource = "hooks" | "manual";

export interface MinigameSettings {
  autoOpenOnAgentRun: boolean;
  onAgentFinish: FinishPolicy;
  defaultGame: "snake" | "tetris" | "flappy";
  lifecycleSource: LifecycleSource;
  hooksEventSourcePath: string;
}

export function readSettings(): MinigameSettings {
  const config = vscode.workspace.getConfiguration();
  const workspaceRoot =
    vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? process.cwd();

  const hooksRelativePath = config.get<string>(
    "minigames.hooksEventSourcePath",
    ".cursor/minigames-events.log"
  );

  return {
    autoOpenOnAgentRun: config.get<boolean>("minigames.autoOpenOnAgentRun", true),
    onAgentFinish: config.get<FinishPolicy>("minigames.onAgentFinish", "pause"),
    defaultGame: config.get<"snake" | "tetris" | "flappy">(
      "minigames.defaultGame",
      "snake"
    ),
    lifecycleSource: config.get<LifecycleSource>("minigames.lifecycleSource", "hooks"),
    hooksEventSourcePath: path.resolve(workspaceRoot, hooksRelativePath),
  };
}

