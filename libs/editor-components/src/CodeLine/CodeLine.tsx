import {
  IdentifiedError,
  IdentifiedResult,
  isBracketError,
  isSyntaxError,
  Result,
} from '@decipad/computer';
import {
  DisplayElement,
  ELEMENT_CODE_LINE,
  ELEMENT_DISPLAY,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType, useNodeText } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useComputer } from '@decipad/react-contexts';
import { docs } from '@decipad/routing';
import { CodeLine as UICodeLine } from '@decipad/ui';
import { getNodeString, findNodePath, insertNodes } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { useCallback } from 'react';
import { useSelected } from 'slate-react';
import { DraggableBlock } from '../block-management';
import { onDragStartInlineResult } from './onDragStartInlineResult';
import { onDragStartTableCellResult } from './onDragStartTableCellResult';
import { useCodeLineClickReference } from './useCodeLineClickReference';
import { useCodeLineTutorials } from './useCodeLineTutorials';

export const CodeLine: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_CODE_LINE);

  const selected = useSelected();
  const editor = useTEditorRef();
  const text = useNodeText(element, { debounceTimeMs: 0 });
  const isEmpty = !text?.trim();

  const computer = useComputer();
  const { id: lineId } = element;
  const [syntaxError, lineResult] = computer.getBlockIdResult$.useWithSelector(
    (line) => [getSyntaxError(line), line?.result] as const,
    lineId
  );

  const { tips, placeholder } = useCodeLineTutorials(selected, isEmpty);
  const codeLineContent = getNodeString(element);

  useCodeLineClickReference(editor, selected, codeLineContent);

  const onClickedResult = useCallback(
    (result: Result.Result) => {
      if (isFlagEnabled('RESULT_WIDGET')) {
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
      }
    },
    [editor, element]
  );

  return (
    <div {...attributes} id={lineId}>
      <DraggableBlock blockKind="codeLine" element={element}>
        <UICodeLine
          highlight={selected}
          result={lineResult}
          tip={tips}
          placeholder={placeholder}
          syntaxError={syntaxError}
          isEmpty={isEmpty}
          onDragStartInlineResult={onDragStartInlineResult(editor, { element })}
          onDragStartCell={onDragStartTableCellResult(editor)}
          onClickedResult={onClickedResult}
        >
          {children}
        </UICodeLine>
      </DraggableBlock>
    </div>
  );
};

function getSyntaxError(line: IdentifiedResult | IdentifiedError | null) {
  const error = line?.error;
  if (!error) {
    return undefined;
  }

  return isSyntaxError(error)
    ? {
        line: isSyntaxError(error) && error.line != null ? error.line : 1,
        column: isSyntaxError(error) && error.column != null ? error.column : 1,
        message: error.message,
        detailMessage: error.detailMessage,
        expected: error.expected,
        url: `${docs({}).page({ name: 'errors' }).$}#syntax-error`,
      }
    : isBracketError(error.bracketError)
    ? {
        message: 'Bracket error',
        bracketError: error.bracketError,
        url: `${docs({}).page({ name: 'errors' }).$}#syntax-error`,
      }
    : {
        message: error.message,
        url: docs({}).page({ name: 'errors' }).$,
      };
}
