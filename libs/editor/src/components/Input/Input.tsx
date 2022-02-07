import { FC, useCallback } from 'react';
import { Node, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { useEditorState } from '@udecode/plate';
import Fraction from '@decipad/fraction';

import { TableInner } from './TableInner';
import { PlateComponent, TableData } from '../../types';
import { ELEMENT_INPUT, ELEMENT_TABLE_INPUT } from '../../elements';

export const Input: PlateComponent = ({
  children,
  element,
  attributes,
}): ReturnType<FC> => {
  if (element?.type !== ELEMENT_INPUT) {
    throw new Error('Input is meant to render input elements');
  }

  const editor = useEditorState();

  const onChangeVariableName = useCallback(
    (e) => {
      const newValue = e.target.value;
      const at = ReactEditor.findPath(editor, element);

      Transforms.setNodes(editor, { variableName: newValue } as Partial<Node>, {
        at,
      });
    },
    [editor, element]
  );

  const onChangeValue = useCallback(
    (e) => {
      const newValue = new Fraction(e.target.value);
      const at = ReactEditor.findPath(editor, element);

      Transforms.setNodes(editor, { value: newValue } as Partial<Node>, {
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
    <div {...attributes}>
      <div contentEditable={false}>
        {children}
        <input
          placeholder="variableName"
          type="text"
          onChange={onChangeVariableName}
          value={element.variableName}
        />
        <input
          css={{ border: '1px solid #ccc', padding: '2px' }}
          placeholder="10"
          type="number"
          onChange={onChangeValue}
          value={element.value}
        />
      </div>
    </div>
  );
};
