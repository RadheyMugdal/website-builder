"use client";
import  {
  useEffect,
  useRef,
  useState,
} from "react";
import { useEditor } from "@/provider/editor-provider";
import { CanvasFrame } from "./canvas-frame";
import { ToolMode } from "./types";
import dynamic from "next/dynamic";
import type { ReactInfiniteCanvasHandle } from "react-infinite-canvas";

const ReactInfiniteCanvas = dynamic(
  () => import("react-infinite-canvas").then((mod) => {
    const Component = mod.ReactInfiniteCanvas;
    if (!Component) {
      throw new Error("ReactInfiniteCanvas not found");
    }
    // Return as default export for Next.js dynamic import
    return { default: Component };
  }),
  { 
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-secondary flex items-center justify-center">
        <p>Loading canvas...</p>
      </div>
    ),
  }
);

const Canvas = ({ setZoom }: { setZoom: (zoom: number) => void }) => {
  const [mode, setMode] = useState<ToolMode>("select");
  const { state, dispatch } = useEditor();
  const canvasRef = useRef<ReactInfiniteCanvasHandle>(null);
  const [draggedFrame, setDraggedFrame] = useState<string | null>(null);
  const [currentZoom, setCurrentZoom] = useState(0.4);

  useEffect(() => {
    if (canvasRef.current) {
      const initialState = canvasRef.current.getCanvasState();
      setCurrentZoom(initialState.currentPosition.k);
      setZoom(initialState.currentPosition.k);
    }
  }, [setZoom]);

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

      <ReactInfiniteCanvas
        ref={canvasRef}
        backgroundConfig={{
          disable: true,
        }}
        onCanvasMount={(mountFunc: any) => {
          mountFunc.fitContentToView({
            scale: 0.5,
          });
          mountFunc.scrollNodeHandler({
            scale: 0.5,
            transitionDuration: 200,
            position: "center",
          });
        }}
        onZoom={(event) => {
          if (canvasRef.current) {
            const state = canvasRef.current.getCanvasState();
            setCurrentZoom(state.currentPosition.k);
            setZoom(state.currentPosition.k);
          }
        }}
      >
        <>
          {state.editor.frames.map((frame) => (
            <CanvasFrame
              key={frame.id}
              frameId={frame.id}
              mode={mode}
              draggedFrame={draggedFrame}
            />
          ))}
        </>
      </ReactInfiniteCanvas>
    </div>
  );
};

export default Canvas;
