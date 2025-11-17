"use client";
import Sidebar from "@/components/project/sidebar/sidebar";
import CanvasToolbar from "@/components/project/canvas-toolbar";

import { useState } from "react";
import { EditorProvider } from "@/provider/editor-provider";
import { Editor } from "@/provider/editorReducer";
import Canvas from "../canvas/canvas";

const ProjectView = ({ editorData }: { editorData: Editor }) => {
  const [zoom, setZoom] = useState(0.4);
  const [zoomIn, setZoomIn] = useState<(() => void) | null>(null);
  const [zoomOut, setZoomOut] = useState<(() => void) | null>(null);

  return (
    <EditorProvider
      initialState={{
        editor: editorData,
        history: {
          history: [editorData], // Initialize with initial editor state
          currentIndex: 0,
        },
      }}
    >
      <div className=" h-screen flex  w-screen">
        <div className=" h-full w-[350px]  z-20">
          <Sidebar />
        </div>
        <div className="flex-1 h-full flex flex-col">
          <CanvasToolbar zoom={zoom} onZoomIn={zoomIn} onZoomOut={zoomOut} />
          <div className="flex-1 relative overflow-hidden">
            <Canvas 
              setZoom={setZoom} 
              zoom={zoom}
              onZoomFunctionsReady={(zoomInFn, zoomOutFn) => {
                setZoomIn(() => zoomInFn);
                setZoomOut(() => zoomOutFn);
              }}
            />
          </div>
        </div>
      </div>
    </EditorProvider>
  );
};

export default ProjectView;
