import { useCallback } from 'react';
import { organisms, useResults } from '@decipad/ui';
import { PlatePluginComponent } from '@udecode/plate';
import { IdentifiedResult, SyntaxError } from '@decipad/language';
import { useComputer } from '../../contexts/Computer';

export const CodeBlock: PlatePluginComponent = ({
  attributes,
  children,
  element,
}) => {
  const computer = useComputer();
  const { blockResults } = useResults();

  const { id: blockId } = element;
  if (blockId == null) {
    console.error('Missing block id in element: ', element);
    throw new Error('Missing block id.');
  }

  const block = blockResults[blockId];

  // Avoids passing the computer down for just this functionality. Also avoids using `useComputer()`
  // on the ui lib which would mean importing the language at runtime (not just types).
  const getStatement = useCallback(
    (statementIndex) => {
      return computer.getStatement(blockId, statementIndex);
    },
    [computer, blockId]
  );

  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeBlock is not a leaf');
  }

  return (
    <organisms.CodeBlock
      block={block}
      getStatement={getStatement}
      error={getSyntaxError(block)}
      slateAttrs={attributes}
    >
      {children}
    </organisms.CodeBlock>
  );
};

function getSyntaxError(block: IdentifiedResult) {
  return block != null && block.isSyntaxError
    ? {
        line: isSyntaxError(block.error) ? block?.error?.token?.line + 1 : 1,
        message: 'Syntax Error',
        url: 'https://dev.decipad.com/docs/docs/language',
      }
    : undefined;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isSyntaxError = (error: any): error is SyntaxError => error.token != null;
