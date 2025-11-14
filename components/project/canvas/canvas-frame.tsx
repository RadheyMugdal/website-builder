
import React, { useEffect, useRef, useState } from "react";
import { useEditor } from "@/provider/editor-provider";
import Renderer from "../renderer/renderer";
import { NodeBlock } from "@/provider/editorReducer";
import { IframePortal } from "./iframe-portal";
import { FrameOverlay } from "./frame-overlay";
import { OverlayRect, ToolMode } from "./types";

interface CanvasFrameProps {
  frameId: string;
  mode: ToolMode;
  draggedFrame: string | null;
}

export const CanvasFrame = ({
  frameId,
  mode,
  draggedFrame,
}: CanvasFrameProps) => {
  const { state, dispatch } = useEditor();
  const frame = state.editor.frames.find((f) => f.id === frameId);
  const frameRef = useRef<HTMLDivElement>(null);

  if (!frame) return null;

  const [isElementSelected, setIsElementSelected] = useState(false);
  const [selectedElement, setSelectedElement] = useState<NodeBlock | null>(
    null
  );
  const [selectedElementRect, setSelectedElementRect] =
    useState<OverlayRect | null>(null);
  const [hoveredElementRect, setHoveredElementRect] =
    useState<OverlayRect | null>(null);
  const [hoveredElementTagName, setHoveredElementTagName] = useState("");
  const [isFrameSelected, setIsFrameSelected] = useState(false);

  // Handle clicking outside to deselect frame
  useEffect(() => {
    if (!isFrameSelected) return;
    window.addEventListener("keydown",(e)=>{
      if(e.key === "Escape"){
        setIsFrameSelected(false);
        dispatch({ type: "DESELECT_FRAME" });
        dispatch({ type: "DESELECT_ELEMENT" });
      }
    })
    const handleClickOutside = (e: MouseEvent) => {
      if (frameRef.current && !frameRef.current.contains(e.target as Node)) {
        setIsFrameSelected(false);
        // setSelectedElement(null)
        // setSelectedElementRect(null)
        // dispatch({ type: "DESELECT_FRAME" });
        // dispatch({ type: "DESELECT_ELEMENT" });
      }
    };
    const handleMouseLeave = (e: MouseEvent) => {
      setHoveredElementRect(null)
      setHoveredElementTagName("")
    }

    document.addEventListener("mousedown", handleClickOutside);
    frameRef.current?.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isFrameSelected]);

  const handleFrameSelectClick = (e: React.MouseEvent) => {
    // Only handle clicks when in select mode
    if (mode !== "select") return;
    dispatch({ type: "SELECT_FRAME", payload: { frameId: frame.id } });

    e.stopPropagation();
    setIsFrameSelected(true);
  };

  const handleFrameMouseDown = (e: React.MouseEvent) => {
    // When frame is selected, prevent canvas interactions
    if (isFrameSelected) {
      e.stopPropagation();
    }
  };

  return (
    <>
      <div className=" px-2">
        <p className="text-2xl  font-medium">{"New Frame"}</p>
      </div>
      <div
        ref={frameRef}
        key={frame.id}
        data-frame-id={frame.id}
        className={`bg-white overflow-visible relative   border-4    transition-colors ${
          mode === "select" ? "cursor-move" : ""
        } ${draggedFrame === frame.id ? "opacity-80 shadow-xl" : ""} ${
          isFrameSelected ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{
          width: "1280px",
          minHeight: "800px",
          
        }}
        onMouseDown={handleFrameMouseDown}
      >
        {/* Clickable overlay to select frame when not selected */}
        {!isFrameSelected && mode === "select" && (
          <div
            className="absolute inset-0 pointer-events-auto cursor-pointer z-10"
            onClick={handleFrameSelectClick}
            onMouseDown={(e) => e.stopPropagation()}
          />
        )}
        <IframePortal
          frameId={frame.id}
          setIsElementSelected={setIsElementSelected}
          setSelectedElement={setSelectedElement}
          setSelectedElementRect={setSelectedElementRect}
          setHoveredElementRect={setHoveredElementRect}
          setHoveredElementTagName={setHoveredElementTagName}
          isFrameSelected={isFrameSelected}
        >
          {frame.component && (
            <Renderer
              key={frame.component.id}
              component={frame.component}
              frameId={frame.id}
            />
          )}
        </IframePortal>
        <FrameOverlay
          hoveredElementRect={hoveredElementRect}
          hoveredElementTagName={hoveredElementTagName}
          isElementSelected={isElementSelected}
          selectedElementRect={selectedElementRect}
          selectedElement={selectedElement}
          frameId={frame.id}
        />
      </div>
    </>
  );
};
