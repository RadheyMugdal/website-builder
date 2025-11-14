import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerFormat,
  ColorPickerHue,
  ColorPickerOutput,
  ColorPickerSelection,
} from "@/components/ui/color-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatOklch, RgbaTuple } from "@/lib/color/utils";

import { useEditor } from "@/provider/editor-provider";
import { useEffect, useState } from "react";

const Config = () => {
  const { state, dispatch } = useEditor();

  const selectedFrame = state.editor.frames.find(
    (frame) => frame.id === state.editor.selectedFrameId
  );
  if (!selectedFrame) return null;
  const handleUpdateThemeColor = (colorName: string, color: string) => {
    dispatch({
      type: "UPDATE_FRAME_THEME_COLOR",
      payload: {
        frameId: state.editor.selectedFrameId!,
        color: color,
        colorName: colorName,
      },
    });
  };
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
          colorEntries.map(([token, value]) => {
            const [color, setColor] = useState(value);
            return (
              <div
                className="flex items-center gap-3 rounded-lg bg-background/40 px-3 py-2 shadow-xs ring-1 ring-border/60"
                key={token}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-md border shadow-inner">
                  <Popover
                    onOpenChange={(open) => {
                      if (!open) {
                        handleUpdateThemeColor(token, color);
                      }
                    }}
                  >
                    <PopoverTrigger
                      className="h-6 w-6 rounded-md"
                      style={{ backgroundColor: color }}
                    />
                    <PopoverContent side="right" className=" w-fit">
                      <ColorPicker
                        className=" w-[330px]"
                        value={color}
                        onChange={(color) =>
                          setColor(formatOklch(color as RgbaTuple))
                        }
                      >
                        <ColorPickerSelection />
                        <ColorPickerHue />
                        <ColorPickerAlpha />
                        <div className="flex items-center gap-2">
                          <ColorPickerOutput />
                          <ColorPickerFormat className="" />
                        </div>
                      </ColorPicker>
                    </PopoverContent>
                  </Popover>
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
            );
          })
        )}
      </div>
    </div>
  );
};

export default Config;
