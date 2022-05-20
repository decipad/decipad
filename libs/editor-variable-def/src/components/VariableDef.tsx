import { useCallback, useState } from 'react';
import { organisms } from '@decipad/ui';
import {
  PlateComponent,
  ELEMENT_VARIABLE_DEF,
  ELEMENT_CAPTION,
  ELEMENT_EXPRESSION,
  useTEditorState,
  VariableDefinitionElement,
  VariableSliderElement,
} from '@decipad/editor-types';
import copy from 'copy-to-clipboard';
import { findNodePath, PlateEditor, serializeHtml } from '@udecode/plate';
import {
  insertNodeIntoColumns,
  safeDelete,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { DraggableBlock } from '@decipad/editor-components';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { AvailableSwatchColor } from 'libs/ui/src/utils';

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

  // Slider
  const onChangeMax = useElementMutatorCallback(
    editor,
    (element as VariableSliderElement).children[1],
    'max'
  );
  const onChangeMin = useElementMutatorCallback(
    editor,
    (element as VariableSliderElement).children[1],
    'min'
  );
  const onChangeStep = useElementMutatorCallback(
    editor,
    (element as VariableSliderElement).children[1],
    'step'
  );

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
          variant={element.variant}
          onDelete={onDelete}
          onCopy={onCopy}
          onAdd={onAdd}
          onChangeMax={onChangeMax}
          onChangeMin={onChangeMin}
          onChangeStep={onChangeStep}
          max={(element as VariableSliderElement).children[1].max}
          min={(element as VariableSliderElement).children[1].min}
          step={(element as VariableSliderElement).children[1].step}
          color={color as AvailableSwatchColor}
          readOnly={readOnly}
        >
          {children}
        </organisms.VariableEditor>
      </DraggableBlock>
    </div>
  );
};
