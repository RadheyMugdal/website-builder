import React, {
  useEffect,
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
} from "react";
import {
  ReactInfiniteCanvas,
  ReactInfiniteCanvasHandle,
} from "react-infinite-canvas";
import { useEditor } from "@/provider/editor-provider";
import { CanvasFrame } from "./canvas-frame";
import { ToolMode } from "./types";

export interface CanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  getZoom: () => number;
}

const Canvas = forwardRef<CanvasHandle, { setZoom: (zoom: number) => void }>(
  ({ setZoom }, ref) => {
    const [mode, setMode] = useState<ToolMode>("select");
    const { state,dispatch } = useEditor();
    const canvasRef = useRef<ReactInfiniteCanvasHandle>(null);
    const [draggedFrame, setDraggedFrame] = useState<string | null>(null);
    const [currentZoom, setCurrentZoom] = useState(0.4);

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        if (canvasRef.current) {
          const newZoom = Math.min(currentZoom * 1.2, 2);
          setCurrentZoom(newZoom);
          setZoom(newZoom);
          const state = canvasRef.current.getCanvasState();
          canvasRef.current.scrollNodeHandler({
            scale: newZoom,
            transitionDuration: 200,
          });
        }
      },
      zoomOut: () => {
        if (canvasRef.current) {
          const newZoom = Math.max(currentZoom / 1.2, 0.1);
          setCurrentZoom(newZoom);
          setZoom(newZoom);
          const state = canvasRef.current.getCanvasState();
          canvasRef.current.scrollNodeHandler({
            scale: newZoom,
            transitionDuration: 200,
          });
        }
      },
      getZoom: () => currentZoom,
    }));

    useEffect(() => {
      if (canvasRef.current) {
        const initialState = canvasRef.current.getCanvasState();
        setCurrentZoom(initialState.currentPosition.k);
        setZoom(initialState.currentPosition.k);
      }
    }, []);

    return (
      <div className=" h-full w-full bg-secondary relative ">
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
          onCanvasMount={(mountFunc: ReactInfiniteCanvasHandle) => {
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
  }
);

Canvas.displayName = "Canvas";

export default Canvas;
