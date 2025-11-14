import { useEffect, useMemo, useRef, useState, ReactNode } from "react";
import { createPortal } from "react-dom";
import { useEditor } from "@/provider/editor-provider";
import { NodeBlock } from "@/provider/editorReducer";
import { OverlayRect } from "./types";

interface IframePortalProps {
  children: ReactNode;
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
  setHoveredElementTagName,
  frameId,
  isFrameSelected = false,
}: IframePortalProps) => {
  const { state } = useEditor();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);

  const selectedElement = state.editor.selectedElement;
  const frame = state.editor.frames.find((f) => f.id === frameId);
  const colors = frame?.theme?.colors ?? {};
  const colorStyles = useMemo(() => {
    return Object.entries(colors)
      .map(([name, value]) => `${name}: ${value};`)
      .join("");
  }, [colors]);

  const srcDoc = useMemo(
    () => `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=1280, initial-scale=1" />
          <style>
            html, body {
              margin: 0;
              }

            :root { 
              ${colorStyles}

            }
            /* Override h-screen to use iframe viewport height instead of browser viewport */
            .h-screen { height: var(--iframe-viewport-height, 800px) !important; }
          </style>
          <style type="text/tailwindcss">
            @theme {
              --color-background: var(--background);
              --color-foreground: var(--foreground);
              --font-sans: var(--font-geist-sans);
              --font-mono: var(--font-geist-mono);
              --color-ring: var(--ring);
              --color-input: var(--input);
              --color-border: var(--border);
              --color-destructive: var(--destructive);
              --color-accent-foreground: var(--accent-foreground);
              --color-accent: var(--accent);
              --color-muted-foreground: var(--muted-foreground);
              --color-muted: var(--muted);
              --color-secondary-foreground: var(--secondary-foreground);
              --color-secondary: var(--secondary);
              --color-primary-foreground: var(--primary-foreground);
              --color-primary: var(--primary);
              --color-popover-foreground: var(--popover-foreground);
              --color-popover: var(--popover);
              --color-card-foreground: var(--card-foreground);
              --color-card: var(--card);
            }
          </style>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
        </head>
        <body></body>
      </html>
    `,
    [colorStyles]
  );

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const doc = iframe.contentDocument;
    if (!doc) return;

    if (!selectedElement || selectedElement.frameId !== frameId) {
      setIsElementSelected(false);
      setSelectedElement(null);
      setSelectedElementRect(null);
      return;
    }

    const element = doc.getElementById(selectedElement.selectedElement.id);
    if (!element) {
      setIsElementSelected(false);
      setSelectedElementRect(null);
      return;
    }

    const rect = element.getBoundingClientRect();
    setIsElementSelected(true);
    setSelectedElement(selectedElement.selectedElement);
    setSelectedElementRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
  }, [
    selectedElement,
    frameId,
    setIsElementSelected,
    setSelectedElement,
    setSelectedElementRect,
  ]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const handleLoad = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;
    
      doc.body.style.margin = "0";
      doc.body.style.width = "100%";
      doc.body.style.height = "auto";
      doc.body.innerHTML = "";
    
      const mountPoint = doc.createElement("div");
      doc.body.appendChild(mountPoint);
      setMountNode(mountPoint);
    
      // ---- AUTO HEIGHT FIX ----
      const resizeObserver = new ResizeObserver(() => {
        const newHeight = doc.body.scrollHeight;
        iframe.style.height = newHeight + "px";
      });
      resizeObserver.observe(doc.body);
    
      // Hover / movement handling
      const handleMouseMove = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target || target === doc.body) {
          setHoveredElementRect(null);
          return;
        }
    
        const rect = target.getBoundingClientRect();
        setHoveredElementRect({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        });
        setHoveredElementTagName(target.tagName);
      };
    
      const handleMouseLeave = () => {
        setHoveredElementRect(null);
        setHoveredElementTagName("");
      };
    
      doc.addEventListener("mousemove", handleMouseMove);
      doc.addEventListener("mouseleave", handleMouseLeave);
    };
    

    iframe.addEventListener("load", handleLoad);
    if (iframe.contentDocument?.readyState === "complete") {
      handleLoad();
    }

    return () => {
      iframe.removeEventListener("load", handleLoad);
      setHoveredElementRect(null);
      setHoveredElementTagName("");
    };
  }, [setHoveredElementRect, setHoveredElementTagName]);

  return (
    <>
      <iframe
        ref={iframeRef}
        srcDoc={srcDoc}
        className={`w-full  border-none  min-h-[800px] ${
          isFrameSelected ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{ width: "100%" }}
      />
      {mountNode && createPortal(children, mountNode)}
    </>
  );
};
