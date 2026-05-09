import * as vscode from "vscode";

function createNonce(): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let nonce = "";
  for (let i = 0; i < 32; i += 1) {
    nonce += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return nonce;
}

export function getWebviewHtml(
  webview: vscode.Webview,
  extensionUri: vscode.Uri
): string {
  const nonce = createNonce();
  const webviewRoot = vscode.Uri.joinPath(extensionUri, "..", "webview");
  const scriptUri = webview.asWebviewUri(
    vscode.Uri.joinPath(webviewRoot, "dist", "main.js")
  );

  const csp = [
    "default-src 'none';",
    `img-src ${webview.cspSource} data:;`,
    `style-src ${webview.cspSource};`,
    `script-src 'nonce-${nonce}';`,
    `connect-src ${webview.cspSource};`,
    `font-src ${webview.cspSource};`,
  ].join(" ");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${csp}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mini Games</title>
  </head>
  <body>
    <div id="app"></div>
    <script nonce="${nonce}" type="module" src="${scriptUri}"></script>
  </body>
</html>`;
}

