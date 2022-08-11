import { ELEMENT_NUMBER_BUBBLE, MyEditor, NumberBubbleElement, PlateComponent, useTEditorState } from '@decipad/editor-types';
import { isElementOfType, requireCollapsedSelection} from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { useWindowListener } from '@decipad/react-utils';
import { atoms } from '@decipad/ui';
import { getStartPoint, getNextNode, getParentNode, getPointAfter, insertText, isElementEmpty, isSelectionExpanded, setSelection, insertNodes, isText, splitNodes } from '@udecode/plate';
import { BasePoint, Path } from 'slate';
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


  const breakOutOfBubble = (editor: MyEditor, cursor: BasePoint) => {
    const nextNode = getNextNode(editor, {at: cursor})
      if(nextNode){
      const point = getStartPoint(editor, nextNode[1]);
      setSelection(editor, {anchor: point, focus: point})
      insertText(editor, ' ')
    }
  }

  const insertNumberBubble = (editor: MyEditor, event: KeyboardEvent, cursor: BasePoint) => {
  console.log('XXXXXXXXXXX insertNumberBubble')
    const emptyElement: Omit<NumberBubbleElement, 'id'> = {
      type: ELEMENT_NUMBER_BUBBLE,
      children: [{ text: '' }],
    };
    console.log({sel: editor.selection})
    //debugger;
    insertNodes(editor, emptyElement as NumberBubbleElement);
    //const nextNode = getNextNode(editor, {at: cursor});
    //const point = getStartPoint(editor, nextNode[1])
    //setSelection(editor, {anchor: point, focus: point})
  }

  const onKeyDown = (event: KeyboardEvent) => {
  console.log('XXXXXXXXXXX onKeyDown')
    if(editor.selection){
      const cursor = requireCollapsedSelection(editor); // change to getCollapsedSelection (no throw)
      const parentNode = getParentNode(editor, cursor);

      if(parentNode){
        const [node] = parentNode;
        const isBubble = isElementOfType(node, ELEMENT_NUMBER_BUBBLE);

        console.log('XXXXXXXX', {node, isBubble, key: event.key});
        if(node && isBubble && !event.key.match(/^([0-9.,\/]|Backspace)$/)){
          breakOutOfBubble(editor, cursor);
        }
        else if(node && !isBubble && event.key.match(/[0-9]/)){
          insertNumberBubble(editor, event, cursor);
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
