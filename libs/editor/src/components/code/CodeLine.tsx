import { IdentifiedResult, isSyntaxError } from '@decipad/language';
import { useResults } from '@decipad/react-contexts';
import { docs } from '@decipad/routing';
import { organisms } from '@decipad/ui';
import { useState } from 'react';
import { useSelected } from 'slate-react';
import { PlateComponent } from '../../utils/components';
import { useComputer } from '../../contexts/Computer';
import { useCodeBlock } from '../../contexts/CodeBlock';
import { isTabularType } from '../../utils/isTabularType';

export const CodeLine: PlateComponent = ({ attributes, children, element }) => {
  const codeBlock = useCodeBlock();
  const computer = useComputer();
  const selected = useSelected();
  const { blockResults: lineResults } = useResults();
  const [isExpanded, setExpanded] = useState<boolean | null>(null);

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

  const isLastLineOfParentBlock =
    codeBlock.children[codeBlock.children.length - 1]?.id === lineId;
  const shouldExpand = isExpanded ?? isLastLineOfParentBlock; // Whatever is the user's preference or last line of the block.

  const lineResult = lineResults[lineId];
  const result = lineResult?.results[0];
  const statement = computer.getStatement(lineId, 0);

  return (
    <div {...attributes}>
      <organisms.CodeLine
        displayInline={
          !computer.isLiteralValueOrAssignment(statement) && !shouldExpand
        }
        displayExpanded={
          isTabularType(result?.type) ||
          (isLastLineOfParentBlock &&
            !computer.isLiteralValueOrAssignment(statement))
        }
        expand={shouldExpand}
        highlight={selected}
        onChangeExpand={setExpanded}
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
