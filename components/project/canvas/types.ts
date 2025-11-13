export interface Frame {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ToolMode = "select" | "pan" | "frame";

export interface OverlayRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

