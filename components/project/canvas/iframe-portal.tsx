import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useEditor } from "@/provider/editor-provider";
import { NodeBlock } from "@/provider/editorReducer";
import { OverlayRect } from "./types";

interface IframePortalProps {
  children: React.ReactNode;
  setIsElementSelected: (isElementSelected: boolean) => void;
  setSelectedElement: (selectedElement: NodeBlock | null) => void;
  setSelectedElementRect: (selectedElementRect: OverlayRect | null) => void;
  setHoveredElementRect: (hoveredElementRect: OverlayRect | null) => void;
  setHoveredElementTagName: (hoveredElementTagName: string) => void;
  frameId: string;
  isFrameSelected?: boolean;
}

export const IframePortal = ({
  children,
  setIsElementSelected,
  setSelectedElement,
  setSelectedElementRect,
  setHoveredElementRect,
  frameId,
  setHoveredElementTagName,
  isFrameSelected = false,
}: IframePortalProps) => {
  const { state } = useEditor();
  const selectedElement = state.editor.selectedElement;
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);

  const srcDoc = useMemo(
    () =>
      [
        "<!DOCTYPE html>",
        "<html>",
        "<head>",
        '<meta charset="utf-8" />',
        '<meta name="viewport" content="width=device-width, initial-scale=1" />',
        "<style>html,body{margin:0;height:100%;}</style>",
        '<script src="https://cdn.tailwindcss.com"></script>',
        "</head>",
        "<body></body>",
        "</html>",
      ].join(""),
    []
  );

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    iframe.addEventListener("mouseleave", () => {
      setHoveredElementRect(null);
      setHoveredElementTagName("");
    });

    if (!selectedElement || selectedElement.frameId !== frameId) {
      setIsElementSelected(false);
      setSelectedElementRect(null);
      setSelectedElement(null);
      return;
    }

    const element = iframe.contentDocument?.getElementById(
      selectedElement.selectedElement.id
    );

    if (!element) {
      setIsElementSelected(false);
      setSelectedElementRect(null);
      return;
    }
    const elementRect = element.getBoundingClientRect();
    setIsElementSelected(true);
    setSelectedElementRect({
      top: elementRect.top,
      left: elementRect.left,
      width: elementRect.width,
      height: elementRect.height,
    });
    setSelectedElement(selectedElement.selectedElement);
  }, [
    selectedElement,
    frameId,
    setIsElementSelected,
    setSelectedElementRect,
    setSelectedElement,
  ]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let detachDocListeners: (() => void) | null = null;

    const handleLoad = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;

      doc.body.style.margin = "0";
      doc.body.style.height = "100%";
      const mountPoint = doc.createElement("div");
      mountPoint.style.height = "100%";
      mountPoint.style.width = "100%";
      doc.body.innerHTML = "";
      doc.body.appendChild(mountPoint);
      setMountNode(mountPoint);

      detachDocListeners?.();

      const handleMouseMove = (e: MouseEvent) => {
        const element = e.target as HTMLElement;
        if (!element || element === doc.body) {
          setHoveredElementRect(null);
          return;
        }
        const elementRect = element.getBoundingClientRect();
        setHoveredElementRect({
          top: elementRect.top,
          left: elementRect.left,
          width: elementRect.width,
          height: elementRect.height,
        });
        setHoveredElementTagName(element.tagName);
      };

      const handleMouseLeave = () => {
        setHoveredElementRect(null);
        setHoveredElementTagName("");
      };

      doc.addEventListener("mousemove", handleMouseMove);
      doc.addEventListener("mouseleave", handleMouseLeave);

      detachDocListeners = () => {
        doc.removeEventListener("mousemove", handleMouseMove);
        doc.removeEventListener("mouseleave", handleMouseLeave);
      };
    };

    iframe.addEventListener("load", handleLoad);

    if (iframe.contentDocument?.readyState === "complete") {
      handleLoad();
    }

    return () => {
      iframe.removeEventListener("load", handleLoad);
      detachDocListeners?.();
      setHoveredElementRect(null);
    };
  }, [setHoveredElementRect, setHoveredElementTagName]);

  return (
    <>
      <iframe
        ref={iframeRef}
        src="/canvas"
        className={`absolute inset-0 w-full h-full border-none ${
          isFrameSelected ? "pointer-events-auto" : "pointer-events-none"
        }`}
        srcDoc={srcDoc}
        style={{
          width: "100%",
          height: "100%",
        }}
      />
      {mountNode && createPortal(children, mountNode)}
    </>
  );
};
