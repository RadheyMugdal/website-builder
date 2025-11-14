import { Frame, NodeBlock } from "./editorReducer";

export type EditorAction =
  | { type: "ADD_FRAME"; payload: { frame: Frame } }
  | {
      type: "UPDATE_FRAME_ELEMENT";
      payload: {
        frameId: string;
        nodeId: string;
        nodeBlock: NodeBlock;
      };
    }
  | {
      type: "UPDATE_FRAME_CSS_CONFIG";
      payload: {
        frameId: string;
        nodeId: string;
        cssConfig: Record<string, string>;
      };
    }
  | {
      type: "SELECT_ELEMENT";
      payload: {
        frameId: string;
        node: NodeBlock;
      };
    }
  | {
      type: "UNDO";
    }
  | {
      type: "REDO";
    }
  | {
      type: "REMOVE_FRAME";
      payload: {
        frameId: string;
      };
    }
  | {
      type: "SELECT_FRAME";
      payload: {
        frameId: string;
      };
    }
  | {
      type: "UPDATE_FRAME_THEME_COLOR";
      payload: {
        frameId: string;
        color: string;
        colorName: string;
      };
    }
  | {
      type: "UPDATE_FRAME_THEME_FONT";
      payload: {
        frameId: string;
        font: string;
        fontName: string;
      };
    }
    |{
      type: "DESELECT_FRAME";
    }
    | {

      type: "DESELECT_ELEMENT";
    }