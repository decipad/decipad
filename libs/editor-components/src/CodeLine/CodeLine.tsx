import { ELEMENT_CODE_LINE, PlateComponent } from '@decipad/editor-types';
import {
  IdentifiedResult,
  isBracketError,
  isSyntaxError,
} from '@decipad/language';
import { useResult, useComputer } from '@decipad/react-contexts';
import { docs } from '@decipad/routing';
import { organisms } from '@decipad/ui';
import { useSelected, useFocused } from 'slate-react';
import { useEditorState } from '@udecode/plate';
import { DraggableBlock } from '../block-management';
import { findWordStart } from '../utils/autoComplete';

export const CodeLine: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_CODE_LINE) {
    throw new Error('CodeLine is meant to render code line elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeLine is not a leaf');
  }

  const computer = useComputer();
  const selected = useSelected();
  const focused = useFocused();

  const { id: lineId } = element;
  const line = useResult(lineId);
  const lineResult = line?.results[0];

  const editor = useEditorState();
  const statement = computer.getStatement(lineId, 0);
  const syntaxError = getSyntaxError(line);

  const menuAnchor = document.getElementById('auto-complete-menu-anchor');

  if (editor.selection && menuAnchor) {
    const identifiers = computer.getNamesDefinedBefore([lineId, 0], false)
                          .filter(n => n.kind === 'variable')
                          .map(n => ({kind: 'variable' as const, identifier: n.name}));

    const { word } = findWordStart(editor, editor.selection.focus);

    const showAutoComplete = selected && focused && word;

    if (showAutoComplete) {
      return (
        <div {...attributes}>
          <organisms.CodeLine
            displayInline={!computer.isLiteralValueOrAssignment(statement)}
            result={lineResult}
            syntaxError={syntaxError}
          >
            {children}
          </organisms.CodeLine>
          <organisms.AutoCompleteMenu
            search={word}
            identifiers={identifiers}
            anchor={menuAnchor}
            onExecuteItem={(item) => {
              editor.deleteBackward('word');
              editor.insertText(item.identifier);
              editor.insertText(' ');
            }}
          />
        </div>
      );
    }
  }
  return (
    <div {...attributes}>
      <DraggableBlock blockKind="codeLine" element={element}>
        <organisms.CodeLine
          displayInline={!computer.isLiteralValueOrAssignment(statement)}
          highlight={selected}
          result={lineResult}
          syntaxError={syntaxError}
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
