import { useCallback, useState } from 'react';
import { organisms } from '@decipad/ui';
import {
  CodeLineElement,
  ELEMENT_CAPTION,
  ELEMENT_CODE_LINE,
  ELEMENT_EXPRESSION,
  ELEMENT_VARIABLE_DEF,
  PlateComponent,
  useTEditorState,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import {
  deleteText,
  findNodePath,
  getNodeString,
  insertNodes,
  PlateEditor,
  serializeHtml,
} from '@udecode/plate';
import copy from 'copy-to-clipboard';
import { insertNodeIntoColumns, safeDelete } from '@decipad/editor-utils';
import { DraggableBlock } from '@decipad/editor-components';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { AvailableSwatchColor } from 'libs/ui/src/utils';
import { getValueAsTextFromElement } from '../utils/getValueAsTextFromElement';

export const VariableDef: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  const [deleted, setDeleted] = useState(false);
  if (element?.type !== ELEMENT_VARIABLE_DEF) {
    throw new Error(`VariableDef is meant to render variable def elements`);
  }

  const editor = useTEditorState();
  const readOnly = useIsEditorReadOnly();
  const onConvert = useCallback(() => {
    const path = findNodePath(editor, element);
    if (path) {
      deleteText(editor, { at: path });
      const varName = getNodeString(element.children[0]);
      const expression = getValueAsTextFromElement(element);
      insertNodes<CodeLineElement>(
        editor,
        {
          id: element.id,
          type: ELEMENT_CODE_LINE,
          children: [
            {
              text: `${varName} = ${expression}`,
            },
          ],
        },
        { at: path }
      );
    }
  }, [editor, element]);

  const onDelete = useCallback(() => {
    const path = findNodePath(editor, element);
    if (path) {
      setDeleted(true);
      safeDelete(editor, path);
    }
  }, [editor, element]);

  const onCopy = useCallback(() => {
    copy(serializeHtml(editor as PlateEditor, { nodes: [element] }), {
      format: 'text/html',
    });
  }, [editor, element]);

  const onAdd = useCallback(() => {
    const at = findNodePath(editor, element);
    if (at) {
      insertNodeIntoColumns(
        editor,
        {
          type: ELEMENT_VARIABLE_DEF,
          variant: element.variant,
          children: [
            {
              type: ELEMENT_CAPTION,
              children: [{ text: '' }],
            },
            {
              type: ELEMENT_EXPRESSION,
              children: [{ text: '' }],
            },
          ],
        } as VariableDefinitionElement,
        at
      );
    }
  }, [editor, element]);

  if (deleted) {
    return <></>;
  }

  const { color } = element.children[0];

  return (
    <div {...attributes} contentEditable={true}>
      <DraggableBlock
        blockKind="interactive"
        element={element}
        onDelete={onDelete}
      >
        <organisms.VariableEditor
          onConvert={onConvert}
          onDelete={onDelete}
          onCopy={onCopy}
          onAdd={onAdd}
          color={color as AvailableSwatchColor}
          readOnly={readOnly}
        >
          {children}
        </organisms.VariableEditor>
      </DraggableBlock>
    </div>
  );
};
