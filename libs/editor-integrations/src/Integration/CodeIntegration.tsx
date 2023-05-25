import { memo, useCallback, useEffect } from 'react';
import { IntegrationTypes } from '@decipad/editor-types';
import { useWorker } from 'libs/editor-components/src/JavaScriptBlock/useWorker';
import { pushResultToComputer } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import { MaybeResultFromWorker } from '../utils';

interface CodeIntegrationProps {
  id: string;
  varName: string;
  blockOptions: IntegrationTypes.CodeBlockIntegration;
}

/**
 * Code block integration, child of the regular IntegrationBlock
 * This component handles the execution of user code, and also
 * pushing it to the computer.
 */
export const CodeIntegration = memo(function CodeIntegration({
  blockOptions,
  id,
  varName,
}: CodeIntegrationProps) {
  const computer = useComputer();

  useEffect(() => {
    const result = MaybeResultFromWorker(blockOptions.latestResult);
    if (result) {
      console.log(varName);
      pushResultToComputer(computer, id, varName, result);
    }
  }, [computer, blockOptions.latestResult, id, varName]);

  const worker = useWorker(
    useCallback((m) => console.log(m), []),
    useCallback((m) => console.log(m), [])
  );

  return (
    <button
      onClick={() => {
        worker?.execute('return 10 + 30');
      }}
    >
      Click me
    </button>
  );
});
