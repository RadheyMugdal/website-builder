"use client";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useEditor } from "@/provider/editor-provider";
import {
  Hand,
  MousePointer2,
  Redo,
  SquarePlus,
  Undo,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import React, { useCallback, useState } from "react";

type ToolMode = "select" | "pan" | "frame";

interface CanvasToolbarProps {
  zoom: number;
  onZoomIn?: (() => void) | null;
  onZoomOut?: (() => void) | null;
}

const CanvasToolbar = ({ zoom, onZoomIn, onZoomOut }: CanvasToolbarProps) => {
  const { state, dispatch } = useEditor();
  const [mode, setMode] = useState<ToolMode>("select");

  const canUndo = state.history.currentIndex > 0;
  const canRedo = state.history.currentIndex < state.history.history.length - 1;

  const handleUndo = useCallback(() => {
    dispatch({ type: "UNDO" });
  }, [dispatch]);
  const handleRedo = useCallback(() => {
    dispatch({ type: "REDO" });
  }, [dispatch]);
  const handleModeChange = useCallback((newMode: ToolMode) => {
    setMode(newMode);
  }, []);
  const handleZoomIn = useCallback(() => {
    if (onZoomIn) {
      onZoomIn();
    }
  }, [onZoomIn]);
  const handleZoomOut = useCallback(() => {
    if (onZoomOut) {
      onZoomOut();
    }
  }, [onZoomOut]);
  const handleAddFrame = useCallback(() => {
    dispatch({
      type: "ADD_FRAME",
      payload: {
        frame: {
          id: `frame-2`,

          component: {
            id: "component-1",
            type: "html-element",
            tag: "div",
            props: { className: "p-12" },
            children: [],
          },
          theme: {},
        },
      },
    });
  }, [dispatch]);
  return (
    <TooltipProvider delayDuration={300}>
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 bg-card border border-border rounded-lg shadow-lg px-2 py-1.5">
        {/* Undo/Redo */}
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleUndo}
                disabled={!canUndo}
                className="h-7 w-7"
              >
                <Undo size={14} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Undo</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleRedo}
                disabled={!canRedo}
                className="h-7 w-7"
              >
                <Redo size={14} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Redo</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <Separator orientation="vertical" className="h-5 mx-1" />

        {/* Tool Modes */}
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={mode === "select" ? "secondary" : "ghost"}
                size="icon-sm"
                onClick={() => handleModeChange("select")}
                className="h-7 w-7"
              >
                <MousePointer2 size={14} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Select (V)</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={mode === "pan" ? "secondary" : "ghost"}
                size="icon-sm"
                onClick={() => handleModeChange("pan")}
                className="h-7 w-7"
              >
                <Hand size={14} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Pan (H)</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={mode === "frame" ? "secondary" : "ghost"}
                size="icon-sm"
                onClick={handleAddFrame}
                className="h-7 w-7"
              >
                <SquarePlus size={14} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Add Frame (F)</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <Separator orientation="vertical" className="h-5 mx-1" />

        {/* Zoom Controls */}
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleZoomOut}
                className="h-7 w-7"
              >
                <ZoomOut size={14} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Zoom Out (-)</p>
            </TooltipContent>
          </Tooltip>

          <div className="px-2 text-xs font-medium text-muted-foreground min-w-[48px] text-center">
            {Math.round(zoom * 100)}%
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleZoomIn}
                className="h-7 w-7"
              >
                <ZoomIn size={14} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Zoom In (+)</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default CanvasToolbar;
