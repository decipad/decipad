import { memo, useCallback, useEffect } from 'react';
import { IntegrationTypes } from '@decipad/editor-types';
import { pushResultToComputer } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import type { WorkerMessageType } from '@decipad_org/safejs';
import { MaybeResultFromWorker } from '../utils';
import { useWorker } from '../hooks';
import { useIntegrationContext } from './IntegrationBlock';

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
  const observable = useIntegrationContext();

  useEffect(() => {
    const result = MaybeResultFromWorker(blockOptions.latestResult);
    if (result) {
      pushResultToComputer(computer, id, varName, result);
    }
  }, [computer, blockOptions.latestResult, id, varName]);

  useEffect(() => {
    return () => {
      pushResultToComputer(computer, id, varName, undefined);
    };
  }, [computer, id, varName]);

  const worker = useWorker(
    useCallback(
      (msg: WorkerMessageType) => {
        if (msg.type === 'internal-safe-js-log') return;
        const result = MaybeResultFromWorker(msg.message);
        if (result) {
          pushResultToComputer(computer, id, varName, result);
        }
      },
      [computer, id, varName]
    ),
    useCallback((e) => console.error(e), [])
  );

  useEffect(() => {
    const sub = observable?.subscribe((action) => {
      switch (action) {
        case 'refresh':
          worker?.execute(blockOptions.code);
      }
    });
    return () => {
      sub?.unsubscribe();
    };
  }, [observable, blockOptions.code, worker]);

  return null;
});
