import { ELEMENT_CODE_LINE, PlateComponent } from '@decipad/editor-types';
import {
  IdentifiedResult,
  isBracketError,
  isSyntaxError,
} from '@decipad/language';
import { useResult, useComputer } from '@decipad/react-contexts';
import { docs } from '@decipad/routing';
import { organisms } from '@decipad/ui';
import { useSelected, ReactEditor, useFocused } from 'slate-react';
import { DraggableBlock } from '../block-management';
import { useEditorState } from '@udecode/plate';
import { Editor } from 'slate';

export const CodeLine: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_CODE_LINE) {
    throw new Error('CodeLine is meant to render code line elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeLine is not a leaf');
  }

  const computer = useComputer();
  const selected = useSelected();

  const { id: lineId } = element;
  const line = useResult(lineId);
  const lineResult = line?.results[0];

  //const identifiers = computer.getNamesDefinedBefore([lineId, 0]);

  //const idSet = computer.results.getValue().blockResults?.[lineId]?.results?.[0].visibleVariables;
  //const identifiers = idSet ? Array.from(idSet) : [];
  console.log({line})
  const idSet = line?.visibleVariables;
  const identifiers = idSet ? Array.from(idSet).map(i => ({kind:'variable' as const, identifier: i})) : [];

  const editor = useEditorState();
  const elementPath = ReactEditor.findPath(editor, element);
  const text = Editor.string(editor, elementPath);
  
  const search = /\b(\w+)$/.exec(text)?.[1];
  const focused = useFocused();
  const showAutoComplete = selected && focused && search;

  const statement = computer.getStatement(lineId, 0);
  const syntaxError = getSyntaxError(line);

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
          search={search}
          identifiers={identifiers}
        />
      </div>
    );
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
