export function updateOverlay(
  overlay: HTMLElement,
  status: string,
  score?: number
): void {
  if (status === "running") {
    overlay.textContent = "";
    overlay.style.display = "none";
    return;
  }

  overlay.style.display = "flex";
  if (score === undefined) {
    overlay.textContent = status;
  } else {
    overlay.textContent = `${status} (score: ${score})`;
  }
}

