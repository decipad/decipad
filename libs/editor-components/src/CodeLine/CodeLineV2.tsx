import { Result, SerializedType } from '@decipad/computer';
import {
  DisplayElement,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_CODE_LINE_V2_VARNAME,
  ELEMENT_DISPLAY,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useNodeText,
  insertNodes,
} from '@decipad/editor-utils';
import {
  useComputer,
  useIsEditorReadOnly,
  useEditorTeleportContext,
} from '@decipad/react-contexts';
import { CodeLine as UICodeLine, CodeVariableDefinition } from '@decipad/ui';
import { findNodePath, getNodeString, insertText } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { useSelected } from 'slate-react';
import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { DraggableBlock } from '../block-management';
import { CodeLineTeleport } from './CodeLineTeleport';
import { getSyntaxError } from './getSyntaxError';
// TODO import { onDragStartInlineResult } from './onDragStartInlineResult';
import { onDragStartTableCellResult } from './onDragStartTableCellResult';
import { useCodeLineClickReference } from './useCodeLineClickReference';
import { useSiblingCodeLines } from './useSiblingCodeLines';
import { useOnBlurNormalize } from '../hooks';
import { useTurnIntoProps } from './useTurnIntoProps';

export const CodeLineV2: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_CODE_LINE_V2);

  const selected = useSelected();
  const codeLineContent = useNodeText(element, { debounceTimeMs: 0 }) ?? '';
  const isEmpty = !codeLineContent.trim() && element.children.length <= 1;

  const siblingCodeLines = useSiblingCodeLines(element);

  const editor = useTEditorRef();

  useCodeLineClickReference(editor, selected, codeLineContent);

  // transform variable references into smart refs on blur
  useOnBlurNormalize(editor, element);

  const computer = useComputer();
  const { id: lineId } = element;
  const [syntaxError, lineResult] = computer.getBlockIdResult$.useWithSelector(
    (line) => [getSyntaxError(line), line?.result] as const,
    lineId
  );

  const onClickedResult = useCallback(
    (result: Result.Result) => {
      if (
        result.type.kind !== 'number' &&
        result.type.kind !== 'date' &&
        result.type.kind !== 'string' &&
        result.type.kind !== 'boolean'
      ) {
        return;
      }

      const path = findNodePath(editor, element);
      if (!path) {
        return;
      }

      const newDisplayElement: DisplayElement = {
        id: nanoid(),
        type: ELEMENT_DISPLAY,
        blockId: element.id,
        children: [{ text: '' }],
      };

      insertNodes(editor, newDisplayElement, {
        at: [path[0] + 1],
      });
    },
    [editor, element]
  );

  const isReadOnly = useIsEditorReadOnly();

  const handleDragStartCell = useMemo(
    () => (isReadOnly ? undefined : onDragStartTableCellResult(editor)),
    [editor, isReadOnly]
  );

  /*
  const handleDragStartInlineResult = useMemo(
    () =>
      isReadOnly ? undefined : onDragStartInlineResult(editor, { element }),
    [editor, element, isReadOnly]
  );
  */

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

  const onTeleportDismiss = useCallback(() => {
    closeEditor(element.id, focusNumber);
  }, [focusNumber, closeEditor, element.id]);

  const childrenArray = Children.toArray(children);
  if (childrenArray.length !== 2) {
    throw new Error('panic: expected only 2 children');
  }

  return (
    <DraggableBlock
      blockKind="codeLine"
      element={element}
      {...turnIntoProps}
      {...attributes}
      id={lineId}
    >
      <CodeLineTeleport
        codeLine={teleport}
        onDismiss={onTeleportDismiss}
        onBringBack={focusCodeLine}
      >
        <UICodeLine
          highlight={selected}
          result={lineResult}
          placeholder="Distance = 60 km/h * Time"
          syntaxError={syntaxError}
          isEmpty={isEmpty}
          /* onDragStartInlineResult={handleDragStartInlineResult} */
          onDragStartCell={handleDragStartCell}
          onClickedResult={isReadOnly ? undefined : onClickedResult}
          hasNextSibling={!teleport && siblingCodeLines?.hasNext}
          hasPreviousSibling={!teleport && siblingCodeLines?.hasPrevious}
        >
          <VarTypeContext.Provider value={lineResult?.type}>
            <span>{childrenArray[0]}</span>
          </VarTypeContext.Provider>

          <span contentEditable={false} css={{ userSelect: 'none' }}>
            {' = '}
          </span>
          <span>{childrenArray[1]}</span>
        </UICodeLine>
      </CodeLineTeleport>
    </DraggableBlock>
  );
};

const VarTypeContext = createContext<SerializedType | undefined>(undefined);

export const CodeLineV2Varname: PlateComponent = (props) => {
  assertElementType(props.element, ELEMENT_CODE_LINE_V2_VARNAME);
  const type = useContext(VarTypeContext);

  const editor = useTEditorRef();

  const varNameString = getNodeString(props.element);
  const varNameAtFocus = useRef(varNameString);

  useOnSlateFocusBlur(
    useCallback(() => {
      varNameAtFocus.current = varNameString;
    }, [varNameString]),
    useCallback(() => {
      // TODO validate whether the var exists
      const validateVarName = (s: string) => s !== '';
      const path = findNodePath(editor, props.element);

      // Revert varname to previously good one
      if (
        validateVarName(varNameString) === false &&
        validateVarName(varNameAtFocus.current) === true &&
        path
      ) {
        // Insert text later so as to not mess with cursor
        setTimeout(() => {
          insertText(editor, varNameAtFocus.current, { at: path });
        });
      }
    }, [editor, props.element, varNameString])
  );

  const empty = varNameString.trim() === '';
  return (
    <span {...props.attributes}>
      <CodeVariableDefinition empty={empty} type={type}>
        {props.children}
      </CodeVariableDefinition>
    </span>
  );
};

function useOnSlateFocusBlur(onFocus: () => void, onBlur: () => void) {
  const selected = useSelected();
  const previouslySelected = useRef(selected);

  useEffect(() => {
    if (selected === previouslySelected.current) {
      return;
    }

    previouslySelected.current = selected;

    if (selected === false) {
      onBlur();
    } else {
      onFocus();
    }
  }, [selected, onBlur, onFocus]);
}

export const CodeLineV2Code: PlateComponent = (props) => {
  assertElementType(props.element, ELEMENT_CODE_LINE_V2_CODE);

  return <span {...props.attributes}>{props.children}</span>;
};
