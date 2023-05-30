import { memo, useCallback, useEffect } from 'react';
import { IntegrationTypes } from '@decipad/editor-types';
import { useWorker } from 'libs/editor-components/src/JavaScriptBlock/useWorker';
import { pushResultToComputer } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { CircularArrow } from 'libs/ui/src/icons';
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
      pushResultToComputer(computer, id, varName, result);
    }
  }, [computer, blockOptions.latestResult, id, varName]);

  const worker = useWorker(
    useCallback(
      (message) => {
        const result = MaybeResultFromWorker(message);
        if (result) {
          pushResultToComputer(computer, id, varName, result);
        }
      },
      [computer, id, varName]
    ),
    useCallback((m) => console.log(m), [])
  );

  return (
    <div
      css={mainStyles}
      onClick={() => {
        worker?.execute(blockOptions.code);
      }}
    >
      <CircularArrow />
    </div>
  );
});

const mainStyles = css({
  width: '16px',
  height: '100%',
  display: 'grid',
  alignItems: 'center',
  alignSelf: 'stretch',
});
