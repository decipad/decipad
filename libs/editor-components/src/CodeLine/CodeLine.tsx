import {
  IdentifiedError,
  IdentifiedResult,
  isBracketError,
  isSyntaxError,
  Result,
} from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_DISPLAY,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { useNodeText } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useComputer } from '@decipad/react-contexts';
import { docs } from '@decipad/routing';
import { CodeLine as UICodeLine } from '@decipad/ui';
import { getNodeString, findNodePath, insertNodes } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { useSelected } from 'slate-react';
import { DraggableBlock } from '../block-management';
import { onDragStartInlineResult } from './onDragStartInlineResult';
import { onDragStartTableCellResult } from './onDragStartTableCellResult';
import { useCodeLineClickReference } from './useCodeLineClickReference';
import { useCodeLineTutorials } from './useCodeLineTutorials';

export const CodeLine: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_CODE_LINE) {
    throw new Error('CodeLine is meant to render code line elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeLine is not a leaf');
  }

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
          onClickedResult={
            isFlagEnabled('RESULT_WIDGET')
              ? (result: Result.Result) => {
                  if (
                    !(
                      result.type.kind === 'number' ||
                      result.type.kind === 'date' ||
                      result.type.kind === 'string' ||
                      result.type.kind === 'boolean'
                    )
                  )
                    return;

                  const path = findNodePath(editor, element);
                  if (!path) return;

                  insertNodes(
                    editor,
                    {
                      id: nanoid(),
                      type: ELEMENT_DISPLAY,
                      blockId: element.id,
                      children: [{ text: '' }],
                    },
                    {
                      at: [path[0] + 1],
                    }
                  );
                }
              : undefined
          }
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
