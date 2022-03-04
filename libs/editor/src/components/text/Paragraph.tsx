import { atoms } from '@decipad/ui';
import { useEditorState, isSelectionExpanded } from '@udecode/plate';
import { Editor } from 'slate';
import { ReactEditor, useReadOnly, useSelected } from 'slate-react';
import { PlateComponent } from '../../types';
import { hasLayoutParent } from '../../utils/layout';
import { DraggableBlock } from '../block-management';

export const Paragraph: PlateComponent = ({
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
