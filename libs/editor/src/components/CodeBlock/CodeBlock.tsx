import { useCallback } from 'react';
import { organisms } from '@decipad/ui';
import { PlatePluginComponent } from '@udecode/plate';
import { useComputer } from '../../contexts/Computer';

export const CodeBlock: PlatePluginComponent = ({
  attributes,
  children,
  element,
}) => {
  const { id: blockId = '' } = element;
  const computer = useComputer();

  // Avoids passing the computer down for just this functionality. Also avoids using `useComputer()`
  // on the ui lib which would create a circular reference.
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
      blockId={blockId}
      getStatement={getStatement}
      slateAttrs={attributes}
    >
      {children}
    </organisms.CodeBlock>
  );
};
