import { useEditor } from "@/provider/editor-provider";
import { NodeBlock } from "@/provider/editorReducer";
import clsx from "clsx";
import React from "react";

type RendererProps = {
  component: NodeBlock;
  frameId: string;
};

const Renderer: React.FC<RendererProps> = ({ component, frameId }) => {
  const { state, dispatch } = useEditor();
  const isSelected =
    state.editor.selectedElement &&
    state.editor.selectedElement.frameId === frameId &&
    state.editor.selectedElement.selectedElement.id === component.id;

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    e.preventDefault();
    dispatch({
      type: "SELECT_ELEMENT",
      payload: {
        frameId,
        node: component,
      },
    });
  };

  const isContentEditable = component.type === "text";
  
  return (
    <component.tag
      onClick={handleClick}
      {...component.props}
      id={component.id}
      contentEditable={isContentEditable}
      suppressContentEditableWarning={isContentEditable}
      className={clsx(component.props?.className)}
    >
      {isContentEditable ? (
        component.content
      ) : (
        <>
          {component.content && component.content}
          {component.children &&
            component.children?.length > 0 &&
            component.children?.map((child) => (
              <Renderer key={child.id} component={child} frameId={frameId} />
            ))}
        </>
      )}
    </component.tag>
  );
};

export default Renderer;
