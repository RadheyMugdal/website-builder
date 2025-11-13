import { createContext, Dispatch, useContext, useReducer } from "react";
import { EditorState, useEditorReducer } from "./editorReducer";
import { EditorAction } from "./util";
import { initialEditorState } from "./editorReducer";

export const EditorContext = createContext<{
  state: EditorState;
  dispatch: Dispatch<EditorAction>;
}>({
  state: initialEditorState,
  dispatch: () => undefined,
});

export const EditorProvider = ({
  children,
  initialState,
}: {
  children: React.ReactNode;
  initialState: EditorState;
}) => {
  const { state, dispatch } = useEditorReducer({
    initialState,
  });
  return (
    <EditorContext.Provider value={{ state, dispatch }}>
      {children}
    </EditorContext.Provider>
  );
};

export const useEditor = () => {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error("useEditor must be used within a EditorProvider");
  }
  return context;
};
