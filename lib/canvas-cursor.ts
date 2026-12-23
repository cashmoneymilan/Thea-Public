export type CanvasCursorState =
  | "idle"
  | "hovering-canvas"
  | "hovering-item"
  | "hovering-editable-field"
  | "hovering-control"
  | "dragging-item"
  | "panning-canvas"
  | "resizing-item"
  | "rotating-item"
  | "editing-text"
  | "context-menu-open"
  | "placing-note"
  | "locked-item-hover";

export type ResizeHandle = "tl" | "tr" | "bl" | "br";

export function cursorForCanvasState(state: CanvasCursorState): string {
  switch (state) {
    case "hovering-item":
      return "grab";
    case "dragging-item":
    case "panning-canvas":
      return "grabbing";
    case "hovering-editable-field":
    case "editing-text":
      return "text";
    case "hovering-control":
      return "pointer";
    case "resizing-item":
      return "nwse-resize";
    case "rotating-item":
      return "grab";
    case "placing-note":
      return "crosshair";
    case "locked-item-hover":
    case "context-menu-open":
    case "hovering-canvas":
    case "idle":
    default:
      return "default";
  }
}

export function cursorForResizeHandle(handle: ResizeHandle, rotation = 0): string {
  const baseCursors: Record<ResizeHandle, number> = { tr: 45, br: 135, bl: 225, tl: 315 };
  const angle = (baseCursors[handle] + rotation) % 360;
  const normalized = ((angle % 360) + 360) % 360;
  if (normalized < 22.5 || normalized >= 337.5) return "n-resize";
  if (normalized < 67.5) return "ne-resize";
  if (normalized < 112.5) return "e-resize";
  if (normalized < 157.5) return "se-resize";
  if (normalized < 202.5) return "s-resize";
  if (normalized < 247.5) return "sw-resize";
  if (normalized < 292.5) return "w-resize";
  return "nw-resize";
}

export function isEditableCursorTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && Boolean(
    target.closest("input, textarea, select, [contenteditable='true']")
  );
}

export function isControlCursorTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && Boolean(
    target.closest("button, a, audio, video, [role='button'], [data-cursor='control']")
  );
}

export function blurActiveEditable() {
  if (typeof document === "undefined") return;
  const active = document.activeElement;
  if (active instanceof HTMLElement && isEditableCursorTarget(active)) {
    active.blur();
  }
}
