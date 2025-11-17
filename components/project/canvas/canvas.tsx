"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useEditor } from "@/provider/editor-provider";
import { CanvasFrame } from "./canvas-frame";
import { ToolMode } from "./types";
import InfiniteCanvas, { type InfiniteCanvasHandle } from "./infinite-canvas";

const Canvas = ({
  setZoom,
  zoom,
  onZoomFunctionsReady
}: {
  zoom: number,
  setZoom: (zoom: number) => void,
  onZoomFunctionsReady?: (zoomIn: () => void, zoomOut: () => void) => void
}) => {
  const [mode, setMode] = useState<ToolMode>("select");
  const { state, dispatch } = useEditor();
  const canvasRef = useRef<InfiniteCanvasHandle>(null);
  const [draggedFrame, setDraggedFrame] = useState<string | null>(null);
  const [currentZoom, setCurrentZoom] = useState(0.4);

  // Create zoom functions that will be exposed to parent
  const zoomIn = useCallback(() => {
    if (canvasRef.current) {
      const currentState = canvasRef.current.getCanvasState();
      const currentScale = currentState.currentPosition.k;
      const newScale = Math.min(currentScale * 1.05, 1); // 5% zoom in, max 1
      canvasRef.current.zoomTo(newScale);
    }
  }, []);

  const zoomOut = useCallback(() => {
    if (canvasRef.current) {
      const currentState = canvasRef.current.getCanvasState();
      const currentScale = currentState.currentPosition.k;
      const newScale = Math.max(currentScale * 0.95, 0.3); // 5% zoom out, min 0.3
      canvasRef.current.zoomTo(newScale);
    }
  }, []);

  // Expose zoom functions to parent when canvas is mounted
  useEffect(() => {
    if (onZoomFunctionsReady && canvasRef.current) {
      onZoomFunctionsReady(zoomIn, zoomOut);
    }
  }, [onZoomFunctionsReady, zoomIn, zoomOut]);

  return (
    <div className="h-full w-full bg-secondary relative">
      {/* Noise Texture (Darker Dots) Background */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background: "#ffffff",
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(0, 0, 0, 0.35) 1px, transparent 0)",
          backgroundSize: "20px 20px",
        }}
      />
      {/* Your Content/Components */}
      <InfiniteCanvas
        ref={canvasRef}
        backgroundConfig={{
          disable: true,
        }}
        minZoom={0.3}
        maxZoom={1}
        mode={mode}
        onZoomChange={(newZoom) => {
          setCurrentZoom(newZoom);
          setZoom(newZoom);
        }}
        onCanvasMount={(mountFunc) => {
          mountFunc.fitContentToView({
            scale: 0.5,
          });
          mountFunc.scrollNodeHandler({
            scale: 0.5,
            transitionDuration: 200,
            position: "center",
          });

          // Expose zoom functions when canvas is ready
          if (onZoomFunctionsReady) {
            onZoomFunctionsReady(zoomIn, zoomOut);
          }
        }}
      >
        <>
          {state.editor.frames.map((frame) => (
            <CanvasFrame
              key={frame.id}
              frameId={frame.id}
              mode={mode}
              zoom={zoom}
              draggedFrame={draggedFrame}
            />
          ))}
        </>
      </InfiniteCanvas>
    </div>
  );
};

export default Canvas;
