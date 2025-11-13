import { useEditor } from "@/provider/editor-provider";
import React from "react";

const Config = () => {
  const { state } = useEditor();
  const selectedFrame = state.editor.frames.find(
    (frame) => frame.id === state.editor.selectedFrameId
  );
  if (!selectedFrame) return null;

  const colors = (selectedFrame.theme?.colors ?? {}) as Record<string, string>;
  const colorEntries = Object.entries(colors);
  return (
    <div className="px-4 w-full h-full space-y-3 pt-2 pb-6 overflow-y-scroll">
      <div className="flex items-center justify-between">
        <h1 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Theme Colors
        </h1>
        <span className="text-xs text-muted-foreground">
          {colorEntries.length} tokens
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {colorEntries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No colors configured.</p>
        ) : (
          colorEntries.map(([token, value]) => (
            <div
              className="flex items-center gap-3 rounded-lg bg-background/40 px-3 py-2 shadow-xs ring-1 ring-border/60"
              key={token}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-md border shadow-inner">
                <span
                  className="h-6 w-6 rounded-md"
                  style={{ backgroundColor: value }}
                />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">
                  {token.replace("--", "")}
                </span>
                <span className="text-xs font-mono text-muted-foreground">
                  {value}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Config;
