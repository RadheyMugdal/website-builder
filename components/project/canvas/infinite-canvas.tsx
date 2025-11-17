"use client";
import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  ReactNode,
  useImperativeHandle,
  forwardRef,
} from "react";

export interface InfiniteCanvasHandle {
  getCanvasState: () => {
    currentPosition: {
      x: number;
      y: number;
      k: number;
    };
    d3Zoom?: any; // For backward compatibility, though we won't use d3
  };
  fitContentToView: (options?: { scale?: number }) => void;
  scrollNodeHandler: (options?: {
    scale?: number;
    transitionDuration?: number;
    position?: "center" | "top" | "bottom";
  }) => void;
  zoomTo: (scale: number, point?: { x: number; y: number }) => void;
  panTo: (x: number, y: number) => void;
}

interface InfiniteCanvasProps {
  children: ReactNode;
  minZoom?: number;
  maxZoom?: number;
  onCanvasMount?: (handle: InfiniteCanvasHandle) => void;
  onZoomChange?: (zoom: number) => void;
  backgroundConfig?: {
    disable?: boolean;
  };
  mode?: "select" | "pan" | "frame";
}

interface Transform {
  x: number;
  y: number;
  scale: number;
}

const InfiniteCanvas = forwardRef<InfiniteCanvasHandle, InfiniteCanvasProps>(
  (
    {
      children,
      minZoom = 0.1,
      maxZoom = 5,
      onCanvasMount,
      onZoomChange,
      backgroundConfig,
      mode = "select",
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [transform, setTransform] = useState<Transform>({
      x: 0,
      y: 0,
      scale: 1,
    });
    const [isPanning, setIsPanning] = useState(false);
    const [lastPanPoint, setLastPanPoint] = useState<{ x: number; y: number } | null>(null);
    const [isInitialized, setIsInitialized] = useState(false);

    // Apply transform to content
    useEffect(() => {
      if (contentRef.current) {
        contentRef.current.style.transform = `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`;
        contentRef.current.style.transformOrigin = "0 0";
      }
    }, [transform]);

    // Notify zoom changes
    useEffect(() => {
      if (onZoomChange) {
        onZoomChange(transform.scale);
      }
    }, [transform.scale, onZoomChange]);

    // Clamp zoom to min/max
    const clampZoom = useCallback(
      (scale: number) => Math.max(minZoom, Math.min(maxZoom, scale)),
      [minZoom, maxZoom]
    );

    // Zoom to a specific point
    const zoomToPoint = useCallback(
      (point: { x: number; y: number }, newScale: number) => {
        const clampedScale = clampZoom(newScale);
        const scaleChange = clampedScale / transform.scale;

        // Calculate new position to keep the point under cursor fixed
        const newX = point.x - (point.x - transform.x) * scaleChange;
        const newY = point.y - (point.y - transform.y) * scaleChange;

        setTransform({ x: newX, y: newY, scale: clampedScale });
      },
      [transform, clampZoom]
    );

    // Handle wheel - pan on scroll, zoom on Ctrl/Cmd + scroll
    const handleWheel = useCallback(
      (e: WheelEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!containerRef.current) return;

        const isZoomModifier = e.ctrlKey || e.metaKey; // Ctrl on Windows/Linux, Cmd on Mac

        if (isZoomModifier) {
          // Zoom when Ctrl/Cmd is held
          const rect = containerRef.current.getBoundingClientRect();
          const point = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          };

          // Determine zoom direction - use smaller steps for slower, smoother zoom
          // Adjust this value: smaller = slower zoom (0.02 = 2% per step, 0.05 = 5% per step)
          const zoomStep = 0.07; // 5% per scroll step
          const delta = e.deltaY > 0 ? 1 - zoomStep : 1 + zoomStep;
          const newScale = transform.scale * delta;

          zoomToPoint(point, newScale);
        } else {
          // Pan on regular scroll
          const panSpeed = 1; // Adjust this value to control pan speed
          const deltaX = e.deltaX !== 0 ? e.deltaX * panSpeed : 0;
          const deltaY = e.deltaY !== 0 ? e.deltaY * panSpeed : 0;

          if (deltaX !== 0 || deltaY !== 0) {
            setTransform((prev) => ({
              ...prev,
              x: prev.x - deltaX,
              y: prev.y - deltaY,
            }));
          }
        }
      },
      [transform, zoomToPoint]
    );

    // Handle mouse down for panning
    const handleMouseDown = useCallback(
      (e: React.MouseEvent) => {
        // Pan with:
        // - Pan mode + left click (button === 0)
        // - Middle mouse button (button === 1)
        // - Space + left click (button === 0 && space key)
        // - Right mouse button (button === 2) - optional, can be disabled if needed
        const isSpacePressed = e.getModifierState ? e.getModifierState("Space" as any) : false;

        if (
          (mode === "pan" && e.button === 0) || // Pan mode + left click
          e.button === 1 || // Middle mouse button
          (e.button === 0 && (e.shiftKey || isSpacePressed)) || // Shift+click or Space+click
          e.button === 2 // Right mouse button
        ) {
          e.preventDefault();
          e.stopPropagation();
          setIsPanning(true);
          setLastPanPoint({ x: e.clientX, y: e.clientY });
        }
      },
      [mode]
    );

    // Handle mouse move for panning
    const handleMouseMove = useCallback(
      (e: MouseEvent) => {
        if (isPanning && lastPanPoint) {
          const dx = e.clientX - lastPanPoint.x;
          const dy = e.clientY - lastPanPoint.y;

          setTransform((prev) => ({
            ...prev,
            x: prev.x + dx,
            y: prev.y + dy,
          }));

          setLastPanPoint({ x: e.clientX, y: e.clientY });
        }
      },
      [isPanning, lastPanPoint]
    );

    // Handle mouse up
    const handleMouseUp = useCallback(() => {
      setIsPanning(false);
      setLastPanPoint(null);
    }, []);

    // Handle touch events for mobile
    const handleTouchStart = useCallback((e: React.TouchEvent) => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        setIsPanning(true);
        setLastPanPoint({ x: touch.clientX, y: touch.clientY });
      } else if (e.touches.length === 2) {
        // Pinch zoom
        e.preventDefault();
      }
    }, []);

    const handleTouchMove = useCallback(
      (e: TouchEvent) => {
        if (e.touches.length === 1 && isPanning && lastPanPoint) {
          const touch = e.touches[0];
          const dx = touch.clientX - lastPanPoint.x;
          const dy = touch.clientY - lastPanPoint.y;

          setTransform((prev) => ({
            ...prev,
            x: prev.x + dx,
            y: prev.y + dy,
          }));

          setLastPanPoint({ x: touch.clientX, y: touch.clientY });
        } else if (e.touches.length === 2 && containerRef.current) {
          // Pinch zoom
          e.preventDefault();
          const touch1 = e.touches[0];
          const touch2 = e.touches[1];
          const distance = Math.hypot(
            touch2.clientX - touch1.clientX,
            touch2.clientY - touch1.clientY
          );

          // Store initial distance on first pinch
          if (!lastPanPoint) {
            setLastPanPoint({ x: distance, y: 0 });
            return;
          }

          const initialDistance = lastPanPoint.x;
          const scaleChange = distance / initialDistance;
          const newScale = clampZoom(transform.scale * scaleChange);

          const rect = containerRef.current.getBoundingClientRect();
          const centerX = (touch1.clientX + touch2.clientX) / 2 - rect.left;
          const centerY = (touch1.clientY + touch2.clientY) / 2 - rect.top;

          zoomToPoint({ x: centerX, y: centerY }, newScale);
          setLastPanPoint({ x: distance, y: 0 });
        }
      },
      [isPanning, lastPanPoint, transform, clampZoom, zoomToPoint]
    );

    const handleTouchEnd = useCallback(() => {
      setIsPanning(false);
      setLastPanPoint(null);
    }, []);

    // Prevent context menu on right click drag
    const handleContextMenu = useCallback((e: React.MouseEvent) => {
      if (isPanning) {
        e.preventDefault();
      }
    }, [isPanning]);

    // Set up event listeners
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      container.addEventListener("wheel", handleWheel, { passive: false });
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      window.addEventListener("touchmove", handleTouchMove, { passive: false });
      window.addEventListener("touchend", handleTouchEnd);

      return () => {
        container.removeEventListener("wheel", handleWheel);
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
        window.removeEventListener("touchmove", handleTouchMove);
        window.removeEventListener("touchend", handleTouchEnd);
      };
    }, [handleWheel, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

    // Expose API methods via ref
    const fitContentToView = useCallback(
      (options?: { scale?: number }) => {
        const targetScale = options?.scale ?? 0.5;
        const clampedScale = clampZoom(targetScale);

        // Use requestAnimationFrame to ensure DOM is ready
        requestAnimationFrame(() => {
          if (containerRef.current && contentRef.current) {
            const containerRect = containerRef.current.getBoundingClientRect();
            const contentRect = contentRef.current.getBoundingClientRect();

            // Center the content
            const centerX =
              containerRect.width / 2 - (contentRect.width * clampedScale) / 2;
            const centerY =
              containerRect.height / 2 - (contentRect.height * clampedScale) / 2;

            setTransform({
              x: centerX,
              y: centerY,
              scale: clampedScale,
            });
          }
        });
      },
      [clampZoom]
    );

    const scrollNodeHandler = useCallback(
      (options?: {
        scale?: number;
        transitionDuration?: number;
        position?: "center" | "top" | "bottom";
      }) => {
        const targetScale = options?.scale ?? 0.5;
        const clampedScale = clampZoom(targetScale);

        // Use requestAnimationFrame to ensure DOM is ready
        requestAnimationFrame(() => {
          if (containerRef.current && contentRef.current) {
            const containerRect = containerRef.current.getBoundingClientRect();
            const contentRect = contentRef.current.getBoundingClientRect();

            let centerX: number;
            let centerY: number;

            if (options?.position === "center" || !options?.position) {
              centerX =
                containerRect.width / 2 - (contentRect.width * clampedScale) / 2;
              centerY =
                containerRect.height / 2 - (contentRect.height * clampedScale) / 2;
            } else if (options.position === "top") {
              centerX =
                containerRect.width / 2 - (contentRect.width * clampedScale) / 2;
              centerY = 50; // Offset from top
            } else {
              centerX =
                containerRect.width / 2 - (contentRect.width * clampedScale) / 2;
              centerY =
                containerRect.height - (contentRect.height * clampedScale) - 50;
            }

            // Apply transition if specified
            if (options?.transitionDuration && options.transitionDuration > 0) {
              if (contentRef.current) {
                contentRef.current.style.transition = `transform ${options.transitionDuration}ms ease-out`;
                setTimeout(() => {
                  if (contentRef.current) {
                    contentRef.current.style.transition = "";
                  }
                }, options.transitionDuration);
              }
            }

            setTransform({
              x: centerX,
              y: centerY,
              scale: clampedScale,
            });
          }
        });
      },
      [clampZoom]
    );

    const zoomTo = useCallback(
      (scale: number, point?: { x: number; y: number }) => {
        if (point) {
          zoomToPoint(point, scale);
        } else {
          const clampedScale = clampZoom(scale);
          setTransform((prev) => ({ ...prev, scale: clampedScale }));
        }
      },
      [clampZoom, zoomToPoint]
    );

    const panTo = useCallback((x: number, y: number) => {
      setTransform((prev) => ({ ...prev, x, y }));
    }, []);

    // Expose handle methods
    useImperativeHandle(
      ref,
      () => ({
        getCanvasState: () => ({
          currentPosition: {
            x: transform.x,
            y: transform.y,
            k: transform.scale,
          },
          // For backward compatibility
          d3Zoom: {
            on: (event: string, callback: (event: any) => void) => {
              if (event === "zoom.userZoom") {
                // Create a mock d3 zoom event
                const mockEvent = {
                  transform: {
                    x: transform.x,
                    y: transform.y,
                    k: transform.scale,
                  },
                };
                // Call callback when zoom changes
                const unsubscribe = () => {
                  // Cleanup if needed
                };
                return unsubscribe;
              }
            },
          },
        }),
        fitContentToView,
        scrollNodeHandler,
        zoomTo,
        panTo,
      }),
      [transform, fitContentToView, scrollNodeHandler, zoomTo, panTo]
    );

    // Call onCanvasMount when component is ready
    useEffect(() => {
      if (!isInitialized && containerRef.current && contentRef.current) {
        setIsInitialized(true);
        if (onCanvasMount) {
          const handle = {
            getCanvasState: () => ({
              currentPosition: {
                x: transform.x,
                y: transform.y,
                k: transform.scale,
              },
              d3Zoom: {
                on: (event: string, callback: (event: any) => void) => {
                  // This will be set up properly via the transform effect
                },
              },
            }),
            fitContentToView,
            scrollNodeHandler,
            zoomTo,
            panTo,
          };
          onCanvasMount(handle);
        }
      }
    }, [
      isInitialized,
      onCanvasMount,
      transform,
      fitContentToView,
      scrollNodeHandler,
      zoomTo,
      panTo,
    ]);

    // Set up zoom event listener for backward compatibility
    useEffect(() => {
      if (onCanvasMount && isInitialized) {
        // This effect will trigger whenever transform changes
        // The parent can access the current state via the ref
      }
    }, [transform, onCanvasMount, isInitialized]);

    return (
      <div
        ref={containerRef}
        className="h-full w-full overflow-hidden relative"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onContextMenu={handleContextMenu}
        style={{
          cursor: isPanning
            ? "grabbing"
            : mode === "pan"
              ? "grab"
              : "default",
          userSelect: "none",
          touchAction: "none",
        }}
      >
        <div
          ref={contentRef}
          className="absolute top-0 left-0"
          style={{
            willChange: "transform",
          }}
        >
          {children}
        </div>
      </div>
    );
  }
);

InfiniteCanvas.displayName = "InfiniteCanvas";

export default InfiniteCanvas;
