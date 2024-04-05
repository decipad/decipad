import type {
  IdentifiedError,
  IdentifiedResult,
  SimpleValue,
} from '@decipad/remote-computer';
import {
  AnyElement,
  CodeLineV2Element,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_STRUCTURED_VARNAME,
  MyElement,
  PlateComponent,
  useMyEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  getCodeLineSource,
  isStructuredElement,
} from '@decipad/editor-utils';
import {
  useEditorController,
  useEnsureValidVariableName,
  useGeneratedName,
  useNodePath,
  useNodeText,
  usePathMutatorCallback,
} from '@decipad/editor-hooks';
import {
  useComputer,
  useEditorTeleportContext,
  useIsEditorReadOnly,
} from '@decipad/react-contexts';
import {
  CodeLineStructured,
  CodeVariableDefinition,
  ParagraphFormulaEditor,
  StructuredInputUnits,
  Tooltip,
  focusMouseEventLocation,
  shouldResetContentEditable,
} from '@decipad/ui';
import {
  findNode,
  findNodePath,
  getNodeString,
  getPreviousNode,
  insertText,
  useElement,
  useEventEditorSelectors,
} from '@udecode/plate-common';
import {
  Children,
  createContext,
  MouseEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useSelected } from 'slate-react';
import { css } from '@emotion/react';
import { DraggableBlock } from '../block-management';
import { BlockLengthSynchronizationReceiver } from '../BlockLengthSynchronization/BlockLengthSynchronizationReceiver';
import { CodeLineTeleport } from './CodeLineTeleport';
import { getSyntaxError } from './getSyntaxError';
import { onDragStartInlineResult } from './onDragStartInlineResult';
import { onDragStartTableCellResult } from './onDragStartTableCellResult';
import { useCodeLineClickReference } from './useCodeLineClickReference';
import { useSimpleValueInfo } from './useSimpleValueInfo';
import { useTurnIntoProps } from './useTurnIntoProps';
import { useCreateSuggestion } from './useCreateSuggestion';
import { useAutoConvertToSmartRef } from './useAutoConvertToSmartRef';
import { CodeVariableDefinitionEffects } from './CodeVariableDefinitionEffects';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';

export type Variant = 'error' | 'calculation' | 'value';

const codeLineDebounceResultMs = 500;

// TODO move this somewhere else!

const codeLineSuggestionsStyles = css({
  position: 'absolute',
  height: 36,
  bottom: 0,
  left: 'calc(100% + 65px)',
  zIndex: 1000,
  padding: 5,
  borderRadius: 5,
  border: '1px solid white',
  display: 'flex',
  alignItems: 'center',
  gridGap: 10,
  input: {
    background: 'none',
  },
});

const CodeLineSuggestions = ({ id }: { id: string }) => {
  const controller = useEditorController();
  if (!controller) {
    return null;
  }

  const [scenarios, setScenarios] = useState<typeof controller['scenarios']>(
    controller.scenarios
  );

  const [activeScenario, setActiveScenario] = useState(
    controller.activeScenario
  );

  useEffect(() => {
    setScenarios(controller.scenarios);
    controller.observeScenarios(() => {
      setScenarios(controller.scenarios);
      setActiveScenario(controller.activeScenario);
    });
  }, [controller, setScenarios, setActiveScenario]);

  const scenario = Object.entries(scenarios).find(([scenarioId]) => {
    return scenarioId === activeScenario;
  });
  if (!activeScenario || !scenario) {
    return null;
  }
  const idAndSuggestion = Object.entries(scenario?.[1].suggestions).find(
    ([key]) => key === id
  );
  if (idAndSuggestion === undefined) {
    return null;
  }
  const [, suggestion] = idAndSuggestion;

  return (
    <div css={codeLineSuggestionsStyles} contentEditable={false}>
      <input
        type="text"
        value={suggestion}
        onChange={(e) => {
          controller.setSuggestion(activeScenario, id, e.target.value);
        }}
      />
      <button
        onClick={() => {
          console.log('suggestion', id, suggestion);
          controller.applySuggestion(id, suggestion);
        }}
      >
        ✓
      </button>
      <button
        onClick={() => {
          controller.deleteSuggestion(activeScenario, id);
        }}
      >
        X
      </button>
    </div>
  );
};

export const CodeLineV2: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_CODE_LINE_V2);

  const computer = useComputer();
  const editor = useMyEditorRef();
  const sourceCode = getCodeLineSource(element.children[1]);

  useAutoConvertToSmartRef(element);

  const { simpleValue, onChangeUnit } = useSimpleValueInfo(
    computer,
    element,
    sourceCode
  );

  const selected = useSelected();
  const codeLineContent = useNodeText(element, { debounceTimeMs: 0 }) ?? '';
  useCodeLineClickReference(editor, selected, codeLineContent);

  const { id: lineId } = element;
  const [syntaxError, lineResult] =
    computer.getBlockIdResult$.useWithSelectorDebounced(
      codeLineDebounceResultMs,
      (line) => [getSyntaxError(line), line] as const,
      lineId
    );

  const isReadOnly = useIsEditorReadOnly();

  const handleDragStartCell = useMemo(
    () => (isReadOnly ? undefined : onDragStartTableCellResult(editor)),
    [editor, isReadOnly]
  );

  const handleDragStartInlineResult = useMemo(
    () =>
      isReadOnly
        ? undefined
        : onDragStartInlineResult(editor, {
            element,
            result: lineResult?.result as any,
          }),
    [editor, element, isReadOnly, lineResult]
  );

  const {
    closeEditor,
    focusNumber,
    focusCodeLine,
    portal,
    editing,
    useWatchTeleported,
  } = useEditorTeleportContext();

  useWatchTeleported(lineId, element);

  const teleport = editing?.codeLineId === element.id ? portal : undefined;

  const turnIntoProps = useTurnIntoProps(element, computer, lineId);
  const createSuggestion = useCreateSuggestion(element, lineId);

  const onTeleportDismiss = useCallback(() => {
    closeEditor(element.id, focusNumber);
  }, [focusNumber, closeEditor, element.id]);

  const childrenArray = Children.toArray(children);
  if (childrenArray.length !== 2) {
    throw new Error('panic: expected only 2 children');
  }

  const path = findNodePath(editor, element);
  const prevElement = getPreviousNode<MyElement>(editor, { at: path });

  const isPortalVisible = teleport != null && portal != null;

  const setShowResult = usePathMutatorCallback<CodeLineV2Element, 'showResult'>(
    editor,
    path,
    'showResult',
    'CodeLineV2'
  );

  const unitPicker = simpleValue != null && (
    <StructuredInputUnits
      unit={simpleValue.unit}
      onChangeUnit={onChangeUnit}
      readOnly={isReadOnly}
    />
  );

  const varNameElem = (
    <SimpleValueContext.Provider value={simpleValue}>
      <VarResultContext.Provider value={lineResult}>
        {childrenArray[0]}
      </VarResultContext.Provider>
    </SimpleValueContext.Provider>
  );

  return (
    <DraggableBlock
      blockKind="structured"
      element={element}
      {...turnIntoProps}
      {...attributes}
      onCreateSuggestion={createSuggestion}
      dependencyId={lineId}
      id={lineId}
      isCentered={true}
      hasPreviousSibling={isStructuredElement(prevElement?.[0])}
    >
      <CodeLineTeleport
        codeLine={teleport}
        onDismiss={onTeleportDismiss}
        onBringBack={focusCodeLine}
      >
        {isPortalVisible ? (
          <ParagraphFormulaEditor
            type={simpleValue ? 'input' : 'formula'}
            varName={varNameElem}
            formula={childrenArray[1]}
            units={unitPicker}
          />
        ) : (
          <CodeLineStructured
            highlight={selected}
            result={lineResult?.result}
            syntaxError={syntaxError}
            onDragStartInlineResult={handleDragStartInlineResult}
            onDragStartCell={handleDragStartCell}
            variableNameChild={varNameElem}
            codeChild={childrenArray[1]}
            unitPicker={unitPicker}
            readOnly={isReadOnly}
            showResult={element.showResult}
            setShowResult={setShowResult}
          />
        )}
        <CodeLineSuggestions id={lineId} />
      </CodeLineTeleport>
    </DraggableBlock>
  );
};

export const VarResultContext = createContext<
  IdentifiedResult | IdentifiedError | undefined
>(undefined);

export const SimpleValueContext = createContext<SimpleValue | undefined>(
  undefined
);

export const CodeLineV2Varname: PlateComponent = (props) => {
  assertElementType(props.element, ELEMENT_STRUCTURED_VARNAME);

  const [contentEditable, setContentEditable] = useState(false);
  const element = useElement<CodeLineV2Element>(ELEMENT_CODE_LINE_V2);
  const editor = useMyEditorRef();
  const computer = useComputer();
  const varResult = useContext(VarResultContext);
  const simpleValue = useContext(SimpleValueContext);
  const isReadOnly = useIsEditorReadOnly();
  const path = useNodePath(props.element);

  const setLabel = useCallback(
    (newOption: string) => {
      insertText(editor, newOption, {
        at: path,
      });
    },
    [editor, path]
  );

  const { generate, cancel } = useGeneratedName({
    element: props.element,
    setLabel,
  });

  const { id: lineId } = element;
  const lineResult = computer.getBlockIdResult$.use(lineId);

  const errorMessage = useEnsureValidVariableName(props.element, [
    varResult?.id,
  ]);
  const empty = getNodeString(props.element).trim() === '';

  const blurred = useEventEditorSelectors.blur();
  useEffect(() => {
    if (blurred) {
      setContentEditable(false);
    }
  }, [blurred]);

  const handleDragStartInlineResult = useMemo(
    () =>
      isReadOnly
        ? undefined
        : onDragStartInlineResult(editor, {
            element,
            result: lineResult?.result as any,
          }),
    [editor, element, isReadOnly, lineResult]
  );

  const onEditorChange = useCallback(() => {
    const shouldReset = shouldResetContentEditable(
      editor,
      props.element.id as string,
      contentEditable
    );
    if (shouldReset !== null) {
      setContentEditable(shouldReset);
    }
  }, [contentEditable, editor, props.element.id, setContentEditable]);

  const handleCodeVariableDefinitionClick = useCallback(
    (event: MouseEvent<HTMLSpanElement>) => {
      setContentEditable(true);
      focusMouseEventLocation(editor, element, event);
    },
    [editor, element]
  );

  return (
    <Tooltip
      trigger={
        <span
          {...props.attributes}
          data-testid="codeline-varname"
          spellCheck={false}
        >
          <BlockLengthSynchronizationReceiver
            syncGroupName="variableNameColumn"
            topLevelBlockId={varResult?.id}
          >
            <CodeVariableDefinition
              empty={empty}
              type={
                varResult?.type === 'identified-error'
                  ? { kind: 'number', unit: null }
                  : varResult?.result.type
              }
              isValue={simpleValue != null}
              contentEditable={contentEditable}
              readOnly={isReadOnly}
              onClick={handleCodeVariableDefinitionClick}
              onDragStartInlineResult={handleDragStartInlineResult}
              onGenerateName={generate}
              onCancelGenerateName={cancel}
            >
              <CodeVariableDefinitionEffects onEditorChange={onEditorChange} />
              {props.children}
            </CodeVariableDefinition>
          </BlockLengthSynchronizationReceiver>
        </span>
      }
      open={errorMessage != null}
    >
      {errorMessage}
    </Tooltip>
  );
};

const avoidUnclickableZeroWidth = css({ paddingRight: '20px' });

export const CodeLineV2Code: PlateComponent = ({
  element,
  attributes,
  children,
}) => {
  assertElementType(element, ELEMENT_CODE_LINE_V2_CODE);

  // transform variable references into smart refs on blur
  useAutoConvertToSmartRef(element);

  const isEmpty = getCodeLineSource(element) === '';

  return (
    <span {...attributes} css={isEmpty && avoidUnclickableZeroWidth}>
      {children}
    </span>
  );
};
