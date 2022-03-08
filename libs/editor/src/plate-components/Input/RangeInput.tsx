import { types } from '@decipad/editor-config';
import { ELEMENT_RANGE_INPUT, RangeElement } from '@decipad/editor-types';
import { molecules } from '@decipad/ui';
import { useEditorState } from '@udecode/plate';
import { FC, useCallback } from 'react';
import { Transforms } from 'slate';
import { ReactEditor, useReadOnly } from 'slate-react';

export const RangeInput: types.PlateComponent = ({
  children,
  element,
  attributes,
}): ReturnType<FC> => {
  const editor = useEditorState();
  const isReadOnly = useReadOnly();

  if (element?.type !== ELEMENT_RANGE_INPUT) {
    throw new Error('Input is meant to render input elements');
  }

  const onChangeVariableName = useCallback(
    (variableName) => {
      const at = ReactEditor.findPath(editor, element);
      Transforms.setNodes(editor, { variableName } as Partial<RangeElement>, {
        at,
      });
    },
    [editor, element]
  );

  const onChangeValue = useCallback(
    (value) => {
      const at = ReactEditor.findPath(editor, element);
      Transforms.setNodes(editor, { value } as Partial<RangeElement>, {
        at,
      });
    },
    [editor, element]
  );

  // IMPORTANT NOTE: do not remove the children elements from rendering.
  // Even though they're one element with an empty text property, their absence triggers
  // an uncaught exception in slate-react.
  // Also, be careful with the element structure:
  // https://github.com/ianstormtaylor/slate/issues/3930#issuecomment-723288696
  return (
    <div {...attributes} contentEditable={false}>
      {children}
      <molecules.EditorInputSlider
        max={element.max}
        min={element.min}
        name={element.variableName}
        onChangeName={onChangeVariableName}
        onChangeValue={onChangeValue}
        readOnly={isReadOnly}
        value={element.value}
      />
    </div>
  );
};
