import {
  IdentifiedError,
  IdentifiedResult,
  isBracketError,
  isSyntaxError,
} from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  MyElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  useComputer,
  useEditorChangeState,
  useResult,
} from '@decipad/react-contexts';
import { docs } from '@decipad/routing';
import { isNodeEmpty, organisms } from '@decipad/ui';
import { getNextNode, getPreviousNode, isElement } from '@udecode/plate';
import { ReactEditor, useSelected } from 'slate-react';
import { DraggableBlock } from '../block-management';
import { onDragStartInlineResult } from './onDragStartInlineResult';
import { onDragStartTableCellResult } from './onDragStartTableCellResult';
import { useCodeLineTutorials } from './useCodeLineTutorials';

export const CodeLine: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_CODE_LINE) {
    throw new Error('CodeLine is meant to render code line elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeLine is not a leaf');
  }

  const computer = useComputer();
  const selected = useSelected();
  const isEmpty = isNodeEmpty(children);

  const { id: lineId } = element;
  const line = useResult(lineId);
  const lineResult = line?.result;

  const { tips, placeholder } = useCodeLineTutorials(selected, isEmpty);
  const statement = computer.getStatement(lineId, 0);
  const syntaxError = getSyntaxError(line);

  const siblingCodeLines = useEditorChangeState(
    (editor) => ({
      hasNext:
        getNextNode<MyElement>(editor, {
          at: ReactEditor.findPath(editor as ReactEditor, element),
          match: isElement,
        })?.[0]?.type === ELEMENT_CODE_LINE,
      hasPrevious:
        getPreviousNode<MyElement>(editor, {
          at: ReactEditor.findPath(editor as ReactEditor, element),
          match: isElement,
        })?.[0]?.type === ELEMENT_CODE_LINE,
    }),
    { hasNext: false, hasPrevious: false }
  );

  const editor = useTEditorRef();

  return (
    <DraggableBlock
      blockKind="codeLine"
      element={element}
      {...attributes}
      id={lineId}
    >
      <organisms.CodeLine
        displayInline={!computer.isLiteralValueOrAssignment(statement)}
        highlight={selected}
        result={lineResult}
        tip={tips}
        placeholder={placeholder}
        syntaxError={syntaxError}
        onDragStartInlineResult={onDragStartInlineResult(editor, { element })}
        onDragStartCell={onDragStartTableCellResult(editor)}
        hasNextSibling={siblingCodeLines?.hasNext}
        hasPreviousSibling={siblingCodeLines?.hasPrevious}
      >
        {children}
      </organisms.CodeLine>
    </DraggableBlock>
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
