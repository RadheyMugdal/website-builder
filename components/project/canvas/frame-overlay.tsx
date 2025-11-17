import React, { useEffect, useRef, useState } from "react";
import { NodeBlock } from "@/provider/editorReducer";
import { OverlayRect } from "./types";
import {
  Popover,
  PopoverContent,
  PopoverAnchor,
} from "@/components/ui/popover";
import { InputGroup } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Box, Edit2, Paintbrush, Pencil, Text, X } from "lucide-react";
import { useEditor } from "@/provider/editor-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import AttributeManger from "./components/AttributeManger/AttributeManger";

interface FrameOverlayProps {
  hoveredElementRect: OverlayRect | null;
  hoveredElementTagName: string;
  isElementSelected: boolean;
  selectedElementRect: OverlayRect | null;
  selectedElement: NodeBlock | null;
  frameId: string;

}

export const FrameOverlay = ({
  hoveredElementRect,
  hoveredElementTagName,
  isElementSelected,
  selectedElementRect,
  selectedElement,
  frameId,
}: FrameOverlayProps) => {
  const { dispatch } = useEditor();
  const [attributeManagerOpen, setAttributeManagerOpen] = useState(false);
  const [className, setClassName] = useState("");
  const [tailwindClasses, setTailwindClasses] = useState<string[]>([]);
  useEffect(() => {
    if (!selectedElement) return;
    setTailwindClasses(
      selectedElement?.props?.className?.trim()?.split(" ") || []
    );
  }, [selectedElement]);
  const previousSelectedElementIdRef = useRef<string | null>(null);
  useEffect(() => {
    const previousSelectedElementId = previousSelectedElementIdRef.current;
    const nextSelectedElementId = selectedElement?.id ?? null;

    if (!nextSelectedElementId) {
      setAttributeManagerOpen(false);
    } else if (
      previousSelectedElementId &&
      previousSelectedElementId !== nextSelectedElementId
    ) {
      setAttributeManagerOpen(false);
    }

    previousSelectedElementIdRef.current = nextSelectedElementId;
  }, [selectedElement]);
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!selectedElement) return;
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();

      const trimmedClassName = className.trim();
      if (!trimmedClassName) return;

      setTailwindClasses((prevClasses) => {
        if (prevClasses.includes(trimmedClassName)) {
          return prevClasses;
        }

        const updatedClasses = [...prevClasses, trimmedClassName];
        dispatch({
          type: "UPDATE_FRAME_ELEMENT",
          payload: {
            frameId: frameId,
            nodeId: selectedElement?.id,
            nodeBlock: {
              ...selectedElement,
              props: {
                ...selectedElement?.props,
                className: updatedClasses.join(" "),
              },
            },
          },
        });

        return updatedClasses;
      });

      setClassName("");
    }
  };
  const handleRemoveTailwindClass = (className: string) => {
    if (!selectedElement) return;

    setTailwindClasses((prevClasses) => {
      const updatedClasses = prevClasses.filter((c) => c !== className);

      dispatch({
        type: "UPDATE_FRAME_ELEMENT",
        payload: {
          frameId: frameId,
          nodeId: selectedElement?.id,
          nodeBlock: {
            ...selectedElement,
            props: {
              ...selectedElement?.props,
              className: updatedClasses.join(" "),
            },
          },
        },
      });

      return updatedClasses;
    });
  };
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {hoveredElementRect && (
        <div
          className="absolute  outline-4 outline-green-500"
          style={{
            top: hoveredElementRect.top,
            left: hoveredElementRect.left,
            width: hoveredElementRect.width,
            height: hoveredElementRect.height,
          }}
        >
          <div className="w-full relative h-full">
            <span className="  bg-primary px-3 text-2xl text-start py-1 absolute -top-12 left-0 text-primary-foreground">
              {hoveredElementTagName}
            </span>
          </div>
        </div>
      )}
      {isElementSelected && selectedElementRect && (
        <div
          className="absolute  outline-4 outline-green-500"
          style={{
            top: selectedElementRect.top,
            left: selectedElementRect.left,
            width: selectedElementRect.width,
            height: selectedElementRect.height,
          }}
        >
          <div className="w-full relative h-full">
            <span className="  bg-primary px-3 text-start py-1 absolute text-2xl -top-11 left-0 text-primary-foreground">
              {selectedElement?.tag.toUpperCase()}
            </span>
            <span className="bg-primary  text-start absolute -top-12 right-0 text-primary-foreground">
              <Popover
                open={attributeManagerOpen}
                onOpenChange={setAttributeManagerOpen}
              >
                <PopoverAnchor asChild>
                  <button
                    className="cursor-pointer h-12 w-12 flex items-center justify-center pointer-events-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setAttributeManagerOpen((prev) => !prev);
                    }}
                  >
                    <Pencil size={28} />
                  </button>
                </PopoverAnchor>
                <PopoverContent
                  side="right"
                  className="pointer-events-auto space-y-4 "
                >
                  <div>
                    <h3 className="text-lg font-medium">
                      {selectedElement?.tag}
                    </h3>
                  </div>
                  <div className=" space-y-2">
                    <div className=" space-y-1">
                      <Label>Tailwind classes</Label>
                      <Input
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Enter tailwind classes"
                      />
                    </div>
                    <div className=" flex flex-wrap gap-2">
                      {tailwindClasses.map((className: string) => (
                        <Badge key={className} className=" px-2 py-1">
                          {className}
                          <button
                            className="cursor-pointer"
                            onClick={() => handleRemoveTailwindClass(className)}
                          >
                            <X size={16} />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <AttributeManger />
                  </div>
                </PopoverContent>
              </Popover>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
