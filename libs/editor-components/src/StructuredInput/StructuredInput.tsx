import {
  ELEMENT_STRUCTURED_IN,
  MyElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  isStructuredElement,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { useComputer, useEditorTeleportContext } from '@decipad/react-contexts';
import {
  ParagraphFormulaEditor,
  StructuredInputLines,
  StructuredInputUnits,
} from '@decipad/ui';
import { findNodePath, getPreviousNode } from '@udecode/plate';
import { variableNameContainerStyles } from 'libs/ui/src/organisms/CodeLineStructured/styles';
import { Children, useCallback, useMemo } from 'react';
import { DraggableBlock } from '../block-management';
import { VarResultContext } from '../CodeLine';
import { CodeLineTeleport } from '../CodeLine/CodeLineTeleport';
import { getSyntaxError } from '../CodeLine/getSyntaxError';

export const StructuredInput: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN);

  const editor = useTEditorRef();
  const computer = useComputer();
  const path = findNodePath(editor, element);

  const onChangeUnit = useElementMutatorCallback(editor, element, 'unit');
  const childrenArray = Children.toArray(children);

  const [, lineResult] = computer.getBlockIdResult$.useWithSelector(
    (line) => [getSyntaxError(line), line] as const,
    element.id
  );

  const {
    focusCodeLine,
    portal,
    editing,
    closeEditor,
    focusNumber,
    useWatchTeleported,
  } = useEditorTeleportContext();

  useWatchTeleported(element.id, element);

  const teleport = editing?.codeLineId === element.id ? portal : undefined;

  const onTeleportDismiss = useCallback(
    (key: string) => {
      closeEditor(element.id, focusNumber, key);
    },
    [focusNumber, closeEditor, element.id]
  );

  const parseUnit = useMemo(
    () => computer.getUnitFromText.bind(computer),
    [computer]
  );

  const formatUnit = useMemo(
    () => computer.formatUnit.bind(computer),
    [computer]
  );

  const prevElement = getPreviousNode<MyElement>(editor, { at: path });

  const isPortalVisible = teleport != null && portal != null;

  const units = (
    <StructuredInputUnits
      unit={element.unit ?? ''}
      onChangeUnit={onChangeUnit}
      onParseUnit={parseUnit}
      formatUnit={formatUnit}
    />
  );

  return (
    <DraggableBlock
      element={element}
      blockKind="structured"
      hasPreviousSibling={isStructuredElement(prevElement?.[0])}
      dependencyId={element.id}
      isCentered={true}
    >
      <CodeLineTeleport
        codeLine={teleport}
        onDismiss={onTeleportDismiss}
        onBringBack={focusCodeLine}
      >
        {isPortalVisible ? (
          <ParagraphFormulaEditor
            varName={
              <VarResultContext.Provider value={lineResult}>
                <code css={variableNameContainerStyles}>
                  {childrenArray[0]}
                </code>
              </VarResultContext.Provider>
            }
            formula={
              <span
                css={{
                  '> div': {
                    justifyContent: 'start',
                    border: 'unset',
                    padding: 0,
                  },
                }}
              >
                {childrenArray[1]}
              </span>
            }
            units={units}
          />
        ) : (
          <StructuredInputLines>
            <div
              {...attributes}
              contentEditable={true}
              id={element.id}
              css={{
                display: 'flex',
                minHeight: 36,
              }}
            >
              <VarResultContext.Provider value={lineResult}>
                <code css={variableNameContainerStyles}>
                  {childrenArray[0]}
                </code>
              </VarResultContext.Provider>
              {childrenArray[1]}
              {units}
            </div>
          </StructuredInputLines>
        )}
      </CodeLineTeleport>
    </DraggableBlock>
  );
};
