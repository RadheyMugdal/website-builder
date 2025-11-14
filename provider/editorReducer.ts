import { useReducer } from "react";
import { EditorAction } from "./util";

const editorReducer = (state: EditorState, action: EditorAction) => {
  switch (action.type) {
    case "SELECT_ELEMENT":
      const editorStateAfterSelectElement: Editor = {
        ...state.editor,
        selectedElement: {
          frameId: action.payload.frameId,
          selectedElement: action.payload.node,
        },
      };
      const newStateAfterSelectElement: EditorState = {
        ...state,
        editor: editorStateAfterSelectElement,
      };
      return newStateAfterSelectElement;
    case "UNDO":
      if (state.history.currentIndex <= 0) {
        return state; // Can't undo further
      }
      const previousIndex = state.history.currentIndex - 1;
      const previousEditorState = state.history.history[previousIndex];
      const historyStateAfterUndo: HistoryState = {
        ...state.history,
        currentIndex: previousIndex,
      };
      const newStateAfterUndo: EditorState = {
        ...state,
        editor: previousEditorState,
        history: historyStateAfterUndo,
      };
      return newStateAfterUndo;
    case "REDO":
      if (state.history.currentIndex >= state.history.history.length - 1) {
        return state; // Can't redo further
      }
      const nextIndex = state.history.currentIndex + 1;
      const nextEditorState = state.history.history[nextIndex];
      const historyStateAfterRedo: HistoryState = {
        ...state.history,
        currentIndex: nextIndex,
      };
      const newStateAfterRedo: EditorState = {
        ...state,
        editor: nextEditorState,
        history: historyStateAfterRedo,
      };
      return newStateAfterRedo;
    case "UPDATE_FRAME_ELEMENT":
      const frameToUpdate = state.editor.frames.find(
        (frame) => frame.id === action.payload.frameId
      );
      if (!frameToUpdate) return state;
      const updatedFrameAfterUpdateFrameElement: Frame = {
        ...frameToUpdate,
        component: updateFrameElement(
          action.payload.nodeId,
          frameToUpdate.component,
          action.payload.nodeBlock
        ),
      };
      const updatedEditorAfterUpdateFrameElement: Editor = {
        ...state.editor,
        frames: state.editor.frames.map((frame) =>
          frame.id === action.payload.frameId
            ? updatedFrameAfterUpdateFrameElement
            : frame
        ),
        selectedElement:
          state.editor.selectedElement?.selectedElement.id ===
          action.payload.nodeId
            ? {
                ...state.editor.selectedElement,
                selectedElement: action.payload.nodeBlock,
              }
            : state.editor.selectedElement,
      };
      const historyAfterUpdate: HistoryState = {
        history: [
          ...state.history.history.slice(0, state.history.currentIndex + 1),
          updatedEditorAfterUpdateFrameElement,
        ],
        currentIndex: state.history.currentIndex + 1,
      };
      return {
        ...state,
        editor: updatedEditorAfterUpdateFrameElement,
        history: historyAfterUpdate,
      };
    case "ADD_FRAME":
      const editorStateAfterAddFrame: EditorState = {
        ...state,
        editor: {
          ...state.editor,
          frames: [...state.editor.frames, action.payload.frame],
        },
      };
      return editorStateAfterAddFrame;
    case "REMOVE_FRAME":
      const editorStateAfterRemoveFrame: EditorState = {
        ...state,
        editor: {
          ...state.editor,
          frames: state.editor.frames.filter(
            (frame) => frame.id !== action.payload.frameId
          ),
        },
      };
      return editorStateAfterRemoveFrame;
    case "SELECT_FRAME":
      const editorStateAfterSelectFrame: EditorState = {
        ...state,
        editor: {
          ...state.editor,
          selectedFrameId: action.payload.frameId,
        },
      };
      return editorStateAfterSelectFrame;
    case "UPDATE_FRAME_THEME_COLOR":
      const frameToUpdateThemeColor = state.editor.frames.find(
        (frame) => frame.id === action.payload.frameId
      );
      if (!frameToUpdateThemeColor) return state;
      const existingTheme = frameToUpdateThemeColor.theme ?? {};
      const existingColors = (existingTheme.colors ?? {}) as Record<
        string,
        string
      >;

      const updatedFrameAfterUpdateFrameCssConfig: Frame = {
        ...frameToUpdateThemeColor,
        theme: {
          ...existingTheme,
          colors: {
            ...existingColors,
            [action.payload.colorName]: action.payload.color,
          },
        },
      };

      const updatedEditorAfterUpdateFrameThemeColor: Editor = {
        ...state.editor,
        frames: state.editor.frames.map((frame) =>
          frame.id === action.payload.frameId
            ? updatedFrameAfterUpdateFrameCssConfig
            : frame
        ),
      };
      return { ...state, editor: updatedEditorAfterUpdateFrameThemeColor };
    case "UPDATE_FRAME_THEME_FONT":
      const frameToUpdateThemeFont = state.editor.frames.find(
        (frame) => frame.id === action.payload.frameId
      );
      if (!frameToUpdateThemeFont) return state;
      const existingThemeForFont = frameToUpdateThemeFont.theme ?? {};
      const existingFonts = (existingThemeForFont.fonts ?? {}) as Record<
        string,
        string
      >;

      const updatedFrameAfterUpdateFrameFont: Frame = {
        ...frameToUpdateThemeFont,
        theme: {
          ...existingThemeForFont,
          fonts: {
            ...existingFonts,
            [action.payload.fontName]: action.payload.font,
          },
        },
      };

      const updatedEditorAfterUpdateFrameFont: Editor = {
        ...state.editor,
        frames: state.editor.frames.map((frame) =>
          frame.id === action.payload.frameId
            ? updatedFrameAfterUpdateFrameFont
            : frame
        ),
      };
      return { ...state, editor: updatedEditorAfterUpdateFrameFont };
    case "DESELECT_FRAME":
      const editorStateAfterDeselectFrame: EditorState = {
        ...state,
        editor: {
          ...state.editor,
          selectedFrameId: undefined,
        },
      };
      return editorStateAfterDeselectFrame;
    case "DESELECT_ELEMENT":
      const editorStateAfterDeselectElement: EditorState = {
        ...state,
        editor: {
          ...state.editor,
          selectedElement: undefined,
        },
      };
      return editorStateAfterDeselectElement;
    default:
      return state;
  }
};

const updateFrameElement = (
  nodeId: string,
  component: NodeBlock,
  updatedNodeBlock: NodeBlock
): NodeBlock => {
  if (component.id === nodeId) {
    return {
      ...component,
      ...updatedNodeBlock,
    };
  }
  let changed = false;
  if (!component.children) return component;
  const newChildren = component.children.map((child) => {
    const updatedChild = updateFrameElement(nodeId, child, updatedNodeBlock);
    if (updatedChild !== child) changed = true;
    return updatedChild;
  });
  return changed ? { ...component, children: newChildren } : component;
};

export type NodeBlock = {
  id: string;
  type: "html-element" | "text" | "component";
  tag: keyof HTMLElementTagNameMap;
  children?: NodeBlock[];
  content?: string;
  props?: Record<string, any>;
};

export type Frame = {
  id: string;
  component: NodeBlock;
  theme: Record<string, any>;
};

export type Editor = {
  id: string;
  name: string;
  frames: Frame[];
  selectedFrameId?: string;
  selectedElement?: {
    frameId: string;
    selectedElement: NodeBlock;
  };
};

export type HistoryState = {
  history: Editor[];
  currentIndex: number;
};

export type EditorState = {
  editor: Editor;
  history: HistoryState;
};

const initialFrame: Frame = {
  id: "1",
  component: {
    id: "1",
    type: "html-element",
    tag: "div",
    props: {},
    children: [],
  },
  theme: {},
};

const initialEditor: Editor = {
  id: "1",
  name: "Untitled",
  frames: [initialFrame],
  selectedFrameId: initialFrame.id,
};
export const initialEditorState: EditorState = {
  editor: initialEditor,
  history: {
    history: [],
    currentIndex: 0,
  },
};

export const useEditorReducer = ({
  initialState,
}: {
  initialState: EditorState;
}) => {
  const [state, dispatch] = useReducer(editorReducer, initialState);
  return {
    state,
    dispatch,
  };
};
