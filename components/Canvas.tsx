"use client";

import type { CSSProperties } from "react";
import {
  CLOSED_WORKSPACE_DOCK_LAYOUT,
  type WorkspaceDockLayout,
} from "@/lib/workspace-layout";

export interface CanvasProps {
  variant?: "white" | "black";
  children: React.ReactNode;
  /** Insets reserved by persistent workspace chrome such as the Inbox dock. */
  workspaceLayout?: WorkspaceDockLayout;
}

export default function Canvas({
  variant = "black",
  children,
  workspaceLayout = CLOSED_WORKSPACE_DOCK_LAYOUT,
}: CanvasProps) {
  const textureClass = variant === "white" ? "canvas-white" : "canvas-black";
  const { insets } = workspaceLayout;
  const workspaceStyle = {
    "--thea-workspace-top-inset": `${insets.top}px`,
    "--thea-workspace-right-inset": `${insets.right}px`,
    "--thea-workspace-bottom-inset": `${insets.bottom}px`,
    "--thea-workspace-left-inset": `${insets.left}px`,
    "--thea-workspace-transition-ms": workspaceLayout.isResizing ? "0ms" : "180ms",
  } as CSSProperties;

  return (
    <div
      className={`workspace-canvas-root relative h-[100dvh] w-full overflow-hidden ${textureClass}`}
      data-workspace-resizing={workspaceLayout.isResizing ? "true" : "false"}
      style={workspaceStyle}
    >
      {/* SVG noise filter for canvas grain */}
      <svg className="absolute w-0 h-0" aria-hidden="true">
        <defs>
          <filter id="canvas-noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="4"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>
      <div className={`workspace-canvas-surface canvas-texture ${textureClass}`} aria-hidden="true" />
      <div className="workspace-canvas-content z-[1] flex flex-col">{children}</div>
    </div>
  );
}
