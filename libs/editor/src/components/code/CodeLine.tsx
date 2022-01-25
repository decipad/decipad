import { IdentifiedResult, isSyntaxError } from '@decipad/language';
import { useResults } from '@decipad/react-contexts';
import { docs } from '@decipad/routing';
import { organisms } from '@decipad/ui';
import { ReactEditor, useSelected } from 'slate-react';
import { useEditorState } from '@udecode/plate';
import { PlateComponent } from '../../utils/components';
import { useComputer } from '../../contexts/Computer';
import { isInLastLineOfCodeBlock } from '../../utils/codeBlock';

export const CodeLine: PlateComponent = ({ attributes, children, element }) => {
  const computer = useComputer();
  const editor = useEditorState();
  const selected = useSelected();
  const { blockResults: lineResults } = useResults();

  if (!element) {
    throw new Error('CodeBlock is not a leaf');
  }

  const { id: lineId } = element;
  if (lineId == null) {
    console.error('Missing line id in element: ', element);
    throw new Error('Missing line id.');
  }

  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeLine is not a leaf');
  }

  const isLastLine = isInLastLineOfCodeBlock(
    editor,
    ReactEditor.findPath(editor, element)
  );

  const lineResult = lineResults[lineId];
  const result = lineResult?.results[0];
  const statement = computer.getStatement(lineId, 0);

  return (
    <div {...attributes}>
      <organisms.CodeLine
        displayInline={!computer.isLiteralValueOrAssignment(statement)}
        highlight={selected}
        isLastLine={isLastLine}
        result={result}
        syntaxError={getSyntaxError(lineResult)}
      >
        {children}
      </organisms.CodeLine>
    </div>
  );
};

function getSyntaxError(line: IdentifiedResult) {
  return line != null && line.isSyntaxError
    ? {
        line: isSyntaxError(line.error) ? line.error.token.line + 1 : 1,
        message: 'Syntax Error',
        url: `${docs({}).$}/errors#syntax-error`,
      }
    : undefined;
}
