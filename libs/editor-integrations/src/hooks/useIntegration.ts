// import { useComputer } from '@decipad/editor-hooks';
// import { pushResultToComputer } from '@decipad/editor-live-connect';
import { IntegrationTypes } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate-common';
// import { Result } from '@decipad/language-interfaces';
// import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRunner } from '../runners';

type UseIntegraionReturn = {
  onRefresh: () => void;
  loading: boolean;
  error?: Error;
};

export const useIntegration = (
  element: IntegrationTypes.IntegrationBlock
): UseIntegraionReturn => {
  // const computer = useComputer();
  // const computerResult = computer.getBlockIdResult$.use(element.id);
  const varName = useMemo(
    () => getNodeString(element.children[0]),
    [element.children]
  );
  const runner = useRunner(
    varName,
    element.id!,
    element.integrationType,
    element.typeMappings,
    element.isFirstRowHeader
  );
  // const latestVarNameInjectedToComputerRef = useRef<string | undefined>(
  //   undefined
  // );
  const importState = useRef<'idle' | 'importing' | 'imported'>('idle');
  const [loading, setLoading] = useState<boolean>(false);

  const [error, setError] = useState<Error | undefined>();

  const runIntegration = useCallback(
    async (controller?: AbortController, force = false) => {
      if (importState.current === 'importing' && !force) {
        return;
      }
      importState.current = 'importing';
      try {
        setLoading(true);
        const res = await runner.import();
        if (controller?.signal.aborted) {
          return;
        }
        if (res == null) {
          return;
        }
        if (res instanceof Error) {
          throw res;
        }

        setError(undefined);
      } catch (e) {
        setError(e as Error);
      } finally {
        setLoading(false);
        importState.current = 'imported';
      }
    },
    [runner]
  );

  useEffect(() => {
    const controller = new AbortController();
    runIntegration(controller);

    return () => {
      // abort
      controller.abort();
    };
  }, [runIntegration]);

  return {
    onRefresh: () => runIntegration(undefined, true),
    loading,
    error,
  };
};
