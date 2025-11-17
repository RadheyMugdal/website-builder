import ProjectView from "@/components/project/views/ProjectView";
import { Editor } from "@/provider/editorReducer";
import React from "react";

const ProjectPage = () => {
  const editorData = {
    id: "1",
    name: "untitled",
    frames: [
      {
        id: "frame-1",
        x: 100,
        y: 100,
        component: {
          width: 1280,
          height: 800,

          id: "component-1",
          type: "html-element",
          tag: "div",
          props: {
            className:
              " flex flex-col bg-background text-foreground  flex items-center justify-center",
          },
          children: [
            {
              id: "component-2",
              type: "html-element",
              tag: "div",
              props: {
                className: " p-12 w-screen h-screen bg-slate-300",
              },
              children: [
                {
                  id: "component-3",
                  type: "text",
                  tag: "p",
                  props: {
                    className: "text-6xl font-bold",
                  },
                  content: "Hello, world!",
                  children: [],
                },
              ],
            },
            {
              id: "component-4",
              type: "html-element",
              tag: "div",
              props: {
                className: " p-12 w-screen h-screen",
              },
              children: [
                {
                  id: "component-5",
                  type: "text",
                  tag: "p",
                  props: {
                    className: "text-6xl font-bold",
                  },
                  content: "Hello, world!",
                  children: [],
                },
              ],
            },

          ],
        },
        theme: {
          colors: {
            "--background": "oklch(1 0 0)",
            "--foreground": "oklch(0.145 0 0)",
            "--card": "oklch(1 0 0)",
            "--card-foreground": "oklch(0.145 0 0)",
            "--popover": "oklch(1 0 0)",
            "--popover-foreground": "oklch(0.145 0 0)",
            "--primary": "oklch(0.205 0 0)",
            "--primary-foreground": "oklch(0.985 0 0)",
            "--secondary": "oklch(0.97 0 0)",
            "--secondary-foreground": "oklch(0.205 0 0)",
            "--muted": "oklch(0.97 0 0)",
            "--muted-foreground": "oklch(0.556 0 0)",
            "--accent": "oklch(0.97 0 0)",
            "--accent-foreground": "oklch(0.205 0 0)",
            "--destructive": "oklch(0.577 0.245 27.325)",
            "--border": "oklch(0.922 0 0)",
            "--input": "oklch(0.922 0 0)",
            "--ring": "oklch(0.708 0 0)",
            "--chart-1": "oklch(0.646 0.222 41.116)",
            "--chart-2": "oklch(0.6 0.118 184.704)",
            "--chart-3": "oklch(0.398 0.07 227.392)",
            "--chart-4": "oklch(0.828 0.189 84.429)",
            "--chart-5": "oklch(0.769 0.188 70.08)",
            "--radius": "0.625rem",
            "--sidebar": "oklch(0.985 0 0)",
            "--sidebar-foreground": "oklch(0.145 0 0)",
            "--sidebar-primary": "oklch(0.205 0 0)",
            "--sidebar-primary-foreground": "oklch(0.985 0 0)",
            "--sidebar-accent": "oklch(0.97 0 0)",
            "--sidebar-accent-foreground": "oklch(0.205 0 0)",
            "--sidebar-border": "oklch(0.922 0 0)",
            "--sidebar-ring": "oklch(0.708 0 0)",
          },
        },
      },
    ],
  };
  return (
    <div>
      <ProjectView editorData={editorData as Editor} />
    </div>
  );
};

export default ProjectPage;
