import {
  DraggableBlock,
  useTextTypeInference,
} from '@decipad/editor-components';
import {
  ELEMENT_VARIABLE_DEF,
  PlateComponent,
  useTEditorRef,
  VariableSliderElement,
} from '@decipad/editor-types';
import {
  hasLayoutAncestor,
  assertElementType,
  safeDelete,
  useElementMutatorCallback,
  wrapIntoColumns,
  mutateText,
  useNodePath,
  useElementRef,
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
} from '@udecode/plate';
import copy from 'copy-to-clipboard';
import { defaultMoveNode } from 'libs/editor-components/src/utils/useDnd';
import { AvailableSwatchColor } from 'libs/ui/src/utils';
import { ComponentProps, useCallback, useState } from 'react';
import { Editor, Path } from 'slate';

export const VariableDef: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_VARIABLE_DEF);
  const [deleted, setDeleted] = useState(false);

  const editor = useTEditorRef();
  const readOnly = useIsEditorReadOnly();
  const elementRef = useElementRef(element);

  const onDelete = useCallback(() => {
    const path = findNodePath(editor, elementRef.current);
    if (path) {
      setDeleted(true);
      safeDelete(editor, path);
    }
  }, [editor, elementRef]);

  const onCopy = useCallback(() => {
    copy(
      serializeHtml(editor as PlateEditor, { nodes: [elementRef.current] }),
      {
        format: 'text/html',
      }
    );
  }, [editor, elementRef]);

  // Slider
  const onChangeMax = useElementMutatorCallback(
    editor,
    useElementRef((element as VariableSliderElement).children[2]),
    'max'
  );
  const onChangeMin = useElementMutatorCallback(
    editor,
    useElementRef((element as VariableSliderElement).children[2]),
    'min'
  );
  const onChangeStep = useElementMutatorCallback(
    editor,
    useElementRef((element as VariableSliderElement).children[2]),
    'step'
  );

  const inferredType = useTextTypeInference(elementRef);

  const onChangeType = useElementMutatorCallback(
    editor,
    elementRef,
    'coerceToType'
  );

  const onChangeValue = useCallback(
    (value: string | undefined) => {
      const path = findNodePath(editor, elementRef.current.children[1]);
      if (path) {
        mutateText(editor, path)(value?.toString() ?? '');
      }
    },
    [editor, elementRef]
  );

  const path = useNodePath(element);
  // The following line might break if the element was deleted.
  const isHorizontal = !deleted && path && hasLayoutAncestor(editor, path);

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
      if (!path || (direction !== 'left' && direction !== 'right')) {
        return defaultMoveNode(editor, item, elementRef.current.id, direction);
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
    [editor, elementRef, isHorizontal, path]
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
