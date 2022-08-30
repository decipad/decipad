import {
  IdentifiedResult,
  isBracketError,
  isSyntaxError,
} from '@decipad/computer';
import {
  CaptionElement,
  DisplayElement,
  ELEMENT_CAPTION,
  ELEMENT_CODE_LINE,
  ELEMENT_DISPLAY,
  ELEMENT_VARIABLE_DEF,
  PlateComponent,
  useTEditorRef,
  VariableDisplayElement,
} from '@decipad/editor-types';
import { getElementUniqueName } from '@decipad/editor-utils';
import { useComputer, useResult } from '@decipad/react-contexts';
import { docs } from '@decipad/routing';
import { isNodeEmpty, organisms } from '@decipad/ui';
import { findNodePath, insertNodes } from '@udecode/plate';
import { useSelected } from 'slate-react';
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
  const editor = useTEditorRef();
  const isEmpty = isNodeEmpty(children);

  const { id: lineId } = element;
  const line = useResult(lineId);
  const lineResult = line?.results[0];

  const { tips, placeholder } = useCodeLineTutorials(selected, isEmpty);
  const statement = computer.getStatement(lineId, 0);
  const syntaxError = getSyntaxError(line);

  return (
    <div {...attributes} id={lineId}>
      <DraggableBlock blockKind="codeLine" element={element}>
        <organisms.CodeLine
          displayInline={!computer.isLiteralValueOrAssignment(statement)}
          highlight={selected}
          result={lineResult}
          tip={tips}
          placeholder={placeholder}
          syntaxError={syntaxError}
          onDragStartInlineResult={onDragStartInlineResult(editor, { element })}
          onDragStartCell={onDragStartTableCellResult(editor)}
          clickedResult={() => {
            const path = findNodePath(editor, element);
            if (!path) return;

            const name = getElementUniqueName(
              editor,
              ELEMENT_VARIABLE_DEF,
              'display',
              'Display'
            );
            insertNodes(
              editor,
              {
                type: ELEMENT_VARIABLE_DEF,
                variant: 'display',
                children: [
                  {
                    type: ELEMENT_CAPTION,
                    children: [{ text: name }],
                  } as CaptionElement,
                  {
                    type: ELEMENT_DISPLAY,
                    blockId: element.id,
                    children: [{ text: '' }],
                  } as DisplayElement,
                ],
              } as VariableDisplayElement,
              {
                at: [path[0] + 1],
              }
            );
          }}
        >
          {children}
        </organisms.CodeLine>
      </DraggableBlock>
    </div>
  );
};

function getSyntaxError(line: IdentifiedResult | null) {
  if (!line || !line.error) {
    return undefined;
  }
  const { error } = line;
  if (!line.isSyntaxError) {
    return {
      message: error.message,
      url: docs({}).page({ name: 'errors' }).$,
    };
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
