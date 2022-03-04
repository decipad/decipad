import { types } from '@decipad/editor-config';
import { atoms } from '@decipad/ui';
import { isSelectionExpanded, useEditorState } from '@udecode/plate';
import { Editor } from 'slate';
import { ReactEditor, useReadOnly, useSelected } from 'slate-react';
import { DraggableBlock } from '../../components';
import { hasLayoutParent } from '../../utils/layout';

export const Paragraph: types.PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const editor = useEditorState();
  const selected = useSelected();
  const readOnly = useReadOnly();

  if (!element) {
    throw new Error('Paragraph is not a leaf');
  }

  const isInsideLayoutElement = hasLayoutParent(
    editor,
    ReactEditor.findPath(editor, element)
  );

  return (
    <div {...attributes}>
      <DraggableBlock blockKind="paragraph" element={element}>
        <atoms.Paragraph
          placeholder={
            Editor.isEmpty(editor, element) &&
            selected &&
            !isSelectionExpanded(editor) &&
            !readOnly
              ? `Type “/” for commands or ${
                  isInsideLayoutElement
                    ? '"Enter" for a new column'
                    : 'write text'
                }`
              : undefined
          }
        >
          {children}
        </atoms.Paragraph>
      </DraggableBlock>
    </div>
  );
};
