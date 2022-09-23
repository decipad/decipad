import {
  DraggableBlock,
  useTextTypeInference,
} from '@decipad/editor-components';
import {
  ELEMENT_CAPTION,
  ELEMENT_EXPRESSION,
  ELEMENT_VARIABLE_DEF,
  PlateComponent,
  useTEditorRef,
  VariableDefinitionElement,
  VariableSliderElement,
} from '@decipad/editor-types';
import {
  hasLayoutAncestor,
  assertElementType,
  getElementUniqueName,
  insertNodeIntoColumns,
  safeDelete,
  useElementMutatorCallback,
  wrapIntoColumns,
} from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { VariableEditor } from '@decipad/ui';
import {
  findNode,
  findNodePath,
  moveNodes,
  getNodeString,
  PlateEditor,
  serializeHtml,
  insertText,
} from '@udecode/plate';
import copy from 'copy-to-clipboard';
import { defaultMoveNode } from 'libs/editor-components/src/utils/useDnd';
import { AvailableSwatchColor } from 'libs/ui/src/utils';
import { ComponentProps, useCallback, useState } from 'react';
import { Editor, Path } from 'slate';
import { ReactEditor } from 'slate-react';
import { nanoid } from 'nanoid';

export const VariableDef: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_VARIABLE_DEF);
  const [deleted, setDeleted] = useState(false);

  const editor = useTEditorRef();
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
          id: nanoid(),
          type: ELEMENT_VARIABLE_DEF,
          variant: element.variant,
          children: [
            {
              id: nanoid(),
              type: ELEMENT_CAPTION,
              children: [
                {
                  text: getElementUniqueName(
                    editor,
                    ELEMENT_VARIABLE_DEF,
                    element.variant,
                    element.variant === 'expression' ? 'Input' : 'Slider'
                  ),
                },
              ],
            },
            {
              id: nanoid(),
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
    (element as VariableSliderElement).children[2],
    'max'
  );
  const onChangeMin = useElementMutatorCallback(
    editor,
    (element as VariableSliderElement).children[2],
    'min'
  );
  const onChangeStep = useElementMutatorCallback(
    editor,
    (element as VariableSliderElement).children[2],
    'step'
  );

  const inferredType = useTextTypeInference(element);

  const onChangeType = useElementMutatorCallback(
    editor,
    element,
    'coerceToType'
  );

  const onChangeValue = useCallback(
    (value: string | undefined) => {
      const path = findNodePath(editor, element);
      if (path) {
        insertText(editor, value?.toString() ?? '', { at: [...path, 1] });
      }
    },
    [editor, element]
  );

  const path = ReactEditor.findPath(editor as ReactEditor, element);
  const isHorizontal = hasLayoutAncestor(editor, path);

  const getAxis = useCallback<
    NonNullable<ComponentProps<typeof DraggableBlock>['getAxis']>
  >(
    (_, monitor) => ({
      horizontal: monitor.getItemType() === ELEMENT_VARIABLE_DEF,
      vertical: !isHorizontal,
    }),
    [isHorizontal]
  );

  const onDrop = useCallback<
    NonNullable<ComponentProps<typeof DraggableBlock>['onDrop']>
  >(
    (item, _, direction) => {
      if (direction !== 'left' && direction !== 'right') {
        return defaultMoveNode(editor, item, element.id, direction);
      }

      Editor.withoutNormalizing(editor as Editor, () => {
        const dragPath = findNode(editor, {
          at: [],
          match: { id: item.id },
        })?.[1];
        let dropPath: Path = [];

        if (isHorizontal) {
          if (direction === 'left') {
            dropPath = path;
          }
          if (direction === 'right') {
            dropPath = Path.next(path);
          }
        } else {
          dropPath = [...path, direction === 'left' ? 0 : 1];
          wrapIntoColumns(editor, path);
        }

        moveNodes(editor, { at: dragPath, to: dropPath });
      });
    },
    [editor, element.id, isHorizontal, path]
  );

  if (deleted) {
    return <></>;
  }

  const { color } = element.children[0];

  return (
    <DraggableBlock
      blockKind="interactive"
      element={element}
      onDelete={onDelete}
      accept={isHorizontal ? ELEMENT_VARIABLE_DEF : undefined}
      getAxis={getAxis}
      onDrop={onDrop}
      contentEditable={true}
      suppressContentEditableWarning
      id={element.id}
      {...attributes}
    >
      <VariableEditor
        variant={element.variant}
        onDelete={onDelete}
        onCopy={onCopy}
        onAdd={onAdd}
        onChangeMax={onChangeMax}
        onChangeMin={onChangeMin}
        onChangeStep={onChangeStep}
        max={
          element.variant === 'slider' ? element.children[2]?.max : undefined
        }
        min={
          element.variant === 'slider' ? element.children[2]?.min : undefined
        }
        step={
          element.variant === 'slider' ? element.children[2]?.step : undefined
        }
        color={color as AvailableSwatchColor}
        readOnly={readOnly}
        type={element.coerceToType ?? inferredType}
        onChangeType={onChangeType}
        value={getNodeString(element.children[1])}
        onChangeValue={onChangeValue}
      >
        {children}
      </VariableEditor>
    </DraggableBlock>
  );
};
