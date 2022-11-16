import {
  DraggableBlock,
  useTextTypeInference,
} from '@decipad/editor-components';
import {
  ELEMENT_DISPLAY,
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
} from '@decipad/editor-utils';
import {
  useEditorStylesContext,
  useIsEditorReadOnly,
} from '@decipad/react-contexts';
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
import {
  ComponentProps,
  useCallback,
  useState,
  Children,
  useMemo,
} from 'react';
import { Editor, Path } from 'slate';
import { SubEditor } from '../../../editor/src/SubEditor.component';
import { Caption } from './Caption';
import { VariableEditorContextProvider } from './VariableEditorContext';
import { Expression } from './Expression';
import { DECORATION_EXPRESSION_SYNTAX } from '../constants';
import { CodeSyntax, Slider } from '.';
import { decorateExpression } from '../utils/decorateExpression';
import { SubEditorBlockBuddy } from '../../../editor/src/subeditor/SubEditorBlockBuddy.component';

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
      const path = findNodePath(editor, element.children[1]);
      if (path) {
        mutateText(editor, path)(value?.toString() ?? '');
      }
    },
    [editor, element]
  );

  const path = useNodePath(element);
  const isHorizontal = !deleted && path && hasLayoutAncestor(editor, path);

  const getAxis = useCallback<
    NonNullable<ComponentProps<typeof DraggableBlock>['getAxis']>
  >(
    (_, monitor) => ({
      horizontal:
        monitor.getItemType() === ELEMENT_VARIABLE_DEF ||
        monitor.getItemType() === ELEMENT_DISPLAY,
      vertical: !isHorizontal,
    }),
    [isHorizontal]
  );

  const onDrop = useCallback<
    NonNullable<ComponentProps<typeof DraggableBlock>['onDrop']>
  >(
    (item, _, direction) => {
      if (!path || (direction !== 'left' && direction !== 'right')) {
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

  const { color: defaultColor } = useEditorStylesContext();

  // Captions are not editable in read mode.
  const isCaptionEditable = !useIsEditorReadOnly();

  const expressionPlugins = useMemo(
    () => [
      {
        key: DECORATION_EXPRESSION_SYNTAX,
        type: DECORATION_EXPRESSION_SYNTAX,
        isLeaf: true,
        decorate: decorateExpression(editor),
        component: CodeSyntax,
      },
    ],
    [editor]
  );

  if (deleted) {
    return <></>;
  }
  const { color = defaultColor } = element.children[0];

  const [childTitle, childExp, childSliderMaybe] = Children.toArray(children);

  return (
    <DraggableBlock
      blockKind="interactive"
      element={element}
      onDelete={onDelete}
      accept={
        isHorizontal ? [ELEMENT_VARIABLE_DEF, ELEMENT_DISPLAY] : undefined
      }
      getAxis={getAxis}
      onDrop={onDrop}
      contentEditable={false}
      suppressContentEditableWarning
      id={element.id}
      {...attributes}
    >
      <SubEditorBlockBuddy blockId={element.id}>
        <VariableEditorContextProvider
          value={{
            color: color as AvailableSwatchColor,
          }}
        >
          <VariableEditor
            variant={element.variant}
            onDelete={onDelete}
            onCopy={onCopy}
            onChangeMax={onChangeMax}
            onChangeMin={onChangeMin}
            onChangeStep={onChangeStep}
            max={
              element.variant === 'slider'
                ? element.children[2]?.max
                : undefined
            }
            min={
              element.variant === 'slider'
                ? element.children[2]?.min
                : undefined
            }
            step={
              element.variant === 'slider'
                ? element.children[2]?.step
                : undefined
            }
            color={color as AvailableSwatchColor}
            readOnly={readOnly}
            type={element.coerceToType ?? inferredType}
            onChangeType={onChangeType}
            value={getNodeString(element.children[1])}
            onChangeValue={onChangeValue}
          >
            <Caption attributes={{}} element={element.children[0]}>
              <SubEditor
                id={element.children[0].id}
                editable={isCaptionEditable}
                childToRenderSoAsToAvoidPlateCrash={childTitle}
              />
            </Caption>
            <Expression attributes={{}} element={element.children[1]}>
              <SubEditor
                id={element.children[1].id}
                childToRenderSoAsToAvoidPlateCrash={childExp}
                extraPlugins={expressionPlugins}
              />
            </Expression>
            {childSliderMaybe && element.children[2] && (
              <>
                <Slider attributes={{}} element={element.children[2]} />
                <div style={{ display: 'none' }}>{childSliderMaybe}</div>
              </>
            )}
          </VariableEditor>
        </VariableEditorContextProvider>
      </SubEditorBlockBuddy>
    </DraggableBlock>
  );
};
