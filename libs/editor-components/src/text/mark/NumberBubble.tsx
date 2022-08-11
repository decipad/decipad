import {
  BubbleElement,
  ELEMENT_BUBBLE,
  NumberBubbleElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { useEditorBubblesContext } from '@decipad/react-contexts';
import { useCallback } from 'react';
import { orange400 } from '@decipad/ui';
import { useElementMutatorCallback } from '@decipad/editor-utils';
import { getDefined } from '@decipad/utils';
import {findNodePath, getNodeString, insertNode, removeNodes} from '@udecode/plate';
import words from 'random-words';

export const NumberBubble: PlateComponent = ({
  attributes,
  children,
  ...rest
}) => {
  const editor = useTEditorRef();
  const element = getDefined(rest?.element as NumberBubbleElement);

  const blockId = element.id;
  const updateValue = useElementMutatorCallback(editor, element, 'formula');

  const { setEditing } = useEditorBubblesContext();
  const openEditor = useCallback(() => {
    setEditing({
      blockId,
      updateValue,
      formula: {
        name: `new_${words(1)}`,
        expression: getNodeString(element)
      }
    });
  }, [blockId, element, setEditing, updateValue]);

  const replaceBubble = () => {
    const bubblePath = findNodePath(editor, element);
    const text = getNodeString(element);
    removeNodes(editor, { at: bubblePath });
    const emptyElement: Omit<BubbleElement, 'id'> = {
      type: ELEMENT_BUBBLE,
      formula: {
        name: `new_${words(1)}`,
        expression: text,
      },
      children: [{ text: '' }],
    };

    insertNode(editor, emptyElement as BubbleElement);
    openEditor();
  };

  return (
    <span {...attributes} id={blockId}>
      <span
        css={{ color: orange400.rgb, fontWeight: 500, cursor: 'pointer' }}
        onClick={replaceBubble}
      >
        {children}
      </span>
    </span>
  );
};
