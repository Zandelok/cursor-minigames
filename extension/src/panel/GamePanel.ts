import * as vscode from "vscode";
import { getWebviewHtml } from "./getWebviewHtml";

export class GamePanel {
  private static currentPanel: GamePanel | undefined;
  private readonly panel: vscode.WebviewPanel;
  private readonly disposables: vscode.Disposable[] = [];
  private messageHandler: ((message: unknown) => void) | undefined;

  private constructor(
    panel: vscode.WebviewPanel,
    extensionUri: vscode.Uri,
    messageHandler?: (message: unknown) => void
  ) {
    this.panel = panel;
    this.messageHandler = messageHandler;
    this.panel.webview.html = getWebviewHtml(this.panel.webview, extensionUri);

    this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
    this.panel.onDidChangeViewState(() => {
      if (this.panel.visible) {
        void this.panel.webview.postMessage({
          protocolVersion: 1,
          type: "panelVisible",
        });
      } else {
        void this.panel.webview.postMessage({
          protocolVersion: 1,
          type: "panelHidden",
        });
      }
    }, null, this.disposables);
    this.panel.webview.onDidReceiveMessage((message: unknown) => {
      this.messageHandler?.(message);
    }, null, this.disposables);

    void this.panel.webview.postMessage({
      protocolVersion: 1,
      type: "extensionReady",
    });
  }

  public static createOrReveal(
    extensionUri: vscode.Uri,
    messageHandler?: (message: unknown) => void
  ): GamePanel {
    const column = vscode.window.activeTextEditor?.viewColumn;

    if (GamePanel.currentPanel) {
      GamePanel.currentPanel.panel.reveal(column);
      if (messageHandler) {
        GamePanel.currentPanel.setMessageHandler(messageHandler);
      }
      return GamePanel.currentPanel;
    }

    const panel = vscode.window.createWebviewPanel(
      "minigamesPanel",
      "Mini Games",
      column ?? vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        retainContextWhenHidden: false,
        localResourceRoots: [
          vscode.Uri.joinPath(extensionUri, "..", "webview"),
          extensionUri,
        ],
      }
    );

    GamePanel.currentPanel = new GamePanel(panel, extensionUri, messageHandler);
    return GamePanel.currentPanel;
  }

  public static getCurrentPanel(): GamePanel | undefined {
    return GamePanel.currentPanel;
  }

  public postMessage(message: unknown): Thenable<boolean> {
    return this.panel.webview.postMessage(message);
  }

  public setMessageHandler(handler: (message: unknown) => void): void {
    this.messageHandler = handler;
  }

  public isVisible(): boolean {
    return this.panel.visible;
  }

  public close(): void {
    this.panel.dispose();
  }

  public dispose(): void {
    GamePanel.currentPanel = undefined;
    while (this.disposables.length > 0) {
      const disposable = this.disposables.pop();
      disposable?.dispose();
    }
  }

}

