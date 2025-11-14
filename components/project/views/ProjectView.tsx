"use client";
import Sidebar from "@/components/project/sidebar/sidebar";
import CanvasToolbar from "@/components/project/canvas-toolbar";

import { useState } from "react";
import { EditorProvider } from "@/provider/editor-provider";
import { Editor } from "@/provider/editorReducer";
import Canvas from "../canvas/canvas";

const ProjectView = ({ editorData }: { editorData: Editor }) => {
  const [zoom, setZoom] = useState(0.4);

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
          <CanvasToolbar zoom={zoom} />
          <div className="flex-1 relative overflow-hidden">
            <Canvas setZoom={setZoom} />
          </div>
        </div>
      </div>
    </EditorProvider>
  );
};

export default ProjectView;
