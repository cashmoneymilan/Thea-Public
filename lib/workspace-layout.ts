export type InboxDockMode = "rail" | "tray";
/** Public product name for the two comparison layouts. */
export type InboxLayout = InboxDockMode;

export type ViewportSize = {
  width: number;
  height: number;
};

export type WorkspaceInsets = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type WorkspaceRect = {
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
};

export type InboxDockPreferences = {
  mode: InboxDockMode;
  railWidth: number;
  trayHeight: number;
};

export type WorkspaceDockLayout = {
  open: boolean;
  mode: InboxDockMode;
  size: number;
  isPhone: boolean;
  isResizing: boolean;
  insets: WorkspaceInsets;
};

export type CanvasTransform = {
  scale: number;
  tx: number;
  ty: number;
};

export const PHONE_WORKSPACE_MAX_WIDTH = 767;
export const DEFAULT_RAIL_WIDTH = 360;
export const DEFAULT_TRAY_HEIGHT = 220;
export const MIN_RAIL_WIDTH = 280;
export const MAX_RAIL_WIDTH = 480;
export const MIN_TRAY_HEIGHT = 220;
export const MAX_TRAY_HEIGHT = 440;
export const INBOX_DOCK_STORAGE_KEY = "thea:inbox-dock:v2";

export const ZERO_WORKSPACE_INSETS: WorkspaceInsets = Object.freeze({
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
});

export const DEFAULT_INBOX_DOCK_PREFERENCES: InboxDockPreferences = Object.freeze({
  mode: "tray",
  railWidth: DEFAULT_RAIL_WIDTH,
  trayHeight: DEFAULT_TRAY_HEIGHT,
});

export const CLOSED_WORKSPACE_DOCK_LAYOUT: WorkspaceDockLayout = Object.freeze({
  open: false,
  mode: DEFAULT_INBOX_DOCK_PREFERENCES.mode,
  size: 0,
  isPhone: false,
  isResizing: false,
  insets: ZERO_WORKSPACE_INSETS,
});

function finiteNonNegative(value: number, fallback = 0) {
  return Number.isFinite(value) ? Math.max(0, value) : fallback;
}

export function isInboxDockMode(value: unknown): value is InboxDockMode {
  return value === "rail" || value === "tray";
}

export function normalizeWorkspaceInsets(
  value: Partial<WorkspaceInsets> | null | undefined
): WorkspaceInsets {
  return {
    top: finiteNonNegative(value?.top ?? 0),
    right: finiteNonNegative(value?.right ?? 0),
    bottom: finiteNonNegative(value?.bottom ?? 0),
    left: finiteNonNegative(value?.left ?? 0),
  };
}

export function workspaceRectForViewport(
  viewport: ViewportSize,
  value: Partial<WorkspaceInsets> | null | undefined
): WorkspaceRect {
  const insets = normalizeWorkspaceInsets(value);
  const width = Math.max(1, finiteNonNegative(viewport.width, 1));
  const height = Math.max(1, finiteNonNegative(viewport.height, 1));
  const left = Math.min(insets.left, width - 1);
  const top = Math.min(insets.top, height - 1);
  const right = Math.min(insets.right, Math.max(0, width - left - 1));
  const bottom = Math.min(insets.bottom, Math.max(0, height - top - 1));

  return {
    top,
    right,
    bottom,
    left,
    width: Math.max(1, width - left - right),
    height: Math.max(1, height - top - bottom),
  };
}

export function inboxDockBounds(mode: InboxDockMode, viewport: ViewportSize) {
  const width = Math.max(1, finiteNonNegative(viewport.width, 1));
  const height = Math.max(1, finiteNonNegative(viewport.height, 1));

  if (mode === "rail") {
    const max = Math.max(
      MIN_RAIL_WIDTH,
      Math.min(MAX_RAIL_WIDTH, width * 0.45)
    );
    return { min: MIN_RAIL_WIDTH, max: Math.round(max) };
  }

  const max = Math.max(
    MIN_TRAY_HEIGHT,
    Math.min(MAX_TRAY_HEIGHT, height * 0.5)
  );
  return { min: MIN_TRAY_HEIGHT, max: Math.round(max) };
}

export function clampInboxDockSize(
  mode: InboxDockMode,
  size: number,
  viewport: ViewportSize
) {
  const bounds = inboxDockBounds(mode, viewport);
  const fallback = mode === "rail" ? DEFAULT_RAIL_WIDTH : DEFAULT_TRAY_HEIGHT;
  const safeSize = Number.isFinite(size) ? size : fallback;
  return Math.round(Math.max(bounds.min, Math.min(bounds.max, safeSize)));
}

export function parseInboxDockPreferences(value: string | null): InboxDockPreferences {
  if (!value) return { ...DEFAULT_INBOX_DOCK_PREFERENCES };

  try {
    const parsed = JSON.parse(value) as Partial<InboxDockPreferences>;
    return {
      // The comparison period is over: tray is now the only desktop Inbox dock.
      mode: "tray",
      railWidth:
        typeof parsed.railWidth === "number" && Number.isFinite(parsed.railWidth)
          ? parsed.railWidth
          : DEFAULT_INBOX_DOCK_PREFERENCES.railWidth,
      trayHeight:
        typeof parsed.trayHeight === "number" && Number.isFinite(parsed.trayHeight)
          ? parsed.trayHeight
          : DEFAULT_INBOX_DOCK_PREFERENCES.trayHeight,
    };
  } catch {
    return { ...DEFAULT_INBOX_DOCK_PREFERENCES };
  }
}

export function serializeInboxDockPreferences(value: InboxDockPreferences) {
  return JSON.stringify({
    mode: value.mode,
    railWidth: Math.round(value.railWidth),
    trayHeight: Math.round(value.trayHeight),
  });
}

export function createWorkspaceDockLayout({
  open,
  preferences,
  viewport,
  isPhone = viewport.width <= PHONE_WORKSPACE_MAX_WIDTH,
  isResizing = false,
  topInset = 0,
}: {
  open: boolean;
  preferences: InboxDockPreferences;
  viewport: ViewportSize;
  isPhone?: boolean;
  isResizing?: boolean;
  topInset?: number;
}): WorkspaceDockLayout {
  const mode = preferences.mode;
  const preferredSize = mode === "rail" ? preferences.railWidth : preferences.trayHeight;
  const size = open && !isPhone ? clampInboxDockSize(mode, preferredSize, viewport) : 0;

  return {
    open,
    mode,
    size,
    isPhone,
    isResizing,
    insets: {
      top: finiteNonNegative(topInset),
      right: open && !isPhone && mode === "rail" ? size : 0,
      bottom: open && !isPhone && mode === "tray" ? size : 0,
      left: 0,
    },
  };
}

export function resizedDockSizeFromKey({
  mode,
  size,
  key,
  shiftKey,
  viewport,
}: {
  mode: InboxDockMode;
  size: number;
  key: string;
  shiftKey?: boolean;
  viewport: ViewportSize;
}): number | null {
  const { min, max } = inboxDockBounds(mode, viewport);
  const step = shiftKey ? 32 : 8;
  if (key === "Home") return min;
  if (key === "End") return max;

  const grows = mode === "rail" ? key === "ArrowLeft" : key === "ArrowUp";
  const shrinks = mode === "rail" ? key === "ArrowRight" : key === "ArrowDown";
  if (!grows && !shrinks) return null;
  return clampInboxDockSize(mode, size + (grows ? step : -step), viewport);
}

/**
 * Keep the same canvas point under the center of the usable viewport when its
 * dimensions change. Artifact coordinates remain untouched; only pan changes.
 */
export function reframeCanvasTransform(
  transform: CanvasTransform,
  previous: Pick<WorkspaceRect, "width" | "height">,
  next: Pick<WorkspaceRect, "width" | "height">
): CanvasTransform {
  return {
    scale: transform.scale,
    tx: transform.tx + (next.width - previous.width) / 2,
    ty: transform.ty + (next.height - previous.height) / 2,
  };
}

export function canvasPointAtViewportCenter(
  transform: CanvasTransform,
  viewport: Pick<WorkspaceRect, "width" | "height">
) {
  return {
    x: (viewport.width / 2 - transform.tx) / transform.scale,
    y: (viewport.height / 2 - transform.ty) / transform.scale,
  };
}
