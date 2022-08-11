import { ELEMENT_NUMBER_BUBBLE, PlateComponent, useTEditorState } from '@decipad/editor-types';
import { focusAndSetSelection, isElementOfType, requireCollapsedSelection} from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { useWindowListener } from '@decipad/react-utils';
import { atoms } from '@decipad/ui';
import { findNodePath, getStartPoint, getNextNode, getNodeElements, getNodeEntry, getParentNode, getPointAfter, insertText, isElementEmpty, isSelectionExpanded, setSelection } from '@udecode/plate';
import { useSelected } from 'slate-react';
import { DraggableBlock } from '../block-management';

const PLACEHOLDER_TEXT = 'Type “/” for commands or write text';

export const Paragraph: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (!element) {
    throw new Error('Paragraph is not a leaf');
  }

  const readOnly = useIsEditorReadOnly();
  const editor = useTEditorState();

  const selected = useSelected();



  const onKeyDown = (event: KeyboardEvent) => {
    if(editor.selection){
      const cursor = requireCollapsedSelection(editor); // change to getCollapsedSelection (no throw)
      const parentNode = getParentNode(editor, cursor);

      if(parentNode){
        const [node] = parentNode;
        //const flag = isElementOfType(node, ELEMENT_NUMBER_BUBBLE)
        if(node && isElementOfType(node, ELEMENT_NUMBER_BUBBLE) && !event.key.match(/^([0-9.,\/]|Backspace)$/) && event.key.length){
          const nextNode = getNextNode(editor, {at: cursor})
          //focusAndSetSelection(editor, nextNode[1])
          const point = getStartPoint(editor, nextNode[1]);
          setSelection(editor, {anchor: point, focus: point})
          insertText(editor, ' ')
          //event.preventDefault();
        }
      }
    }
  }
  useWindowListener('keydown', onKeyDown, true);


  // If notebook is empty, we display the placeholder, even if not selected.
  const needPlaceholder =
    !readOnly &&
    ((editor.children.length === 2 && isElementEmpty(editor, element)) ||
      (isElementEmpty(editor, element) &&
        selected &&
        !isSelectionExpanded(editor)));

  return (
    <div {...attributes}>
      <DraggableBlock blockKind="paragraph" element={element}>
        <atoms.Paragraph
          placeholder={needPlaceholder ? PLACEHOLDER_TEXT : undefined}
        >
          {children}
        </atoms.Paragraph>
      </DraggableBlock>
    </div>
  );
};
