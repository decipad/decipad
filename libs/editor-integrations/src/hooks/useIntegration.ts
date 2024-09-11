import { IntegrationTypes } from '@decipad/editor-types';
import { Result, Unknown } from '@decipad/language-interfaces';
import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRunner } from '../runners';
import { useComputer } from '@decipad/editor-hooks';
import { pushResultToComputer } from '@decipad/computer-utils';

type UseIntegraionReturn = {
  onRefresh: () => void;
  loading: boolean;
  error?: Error;
};

export const useIntegration = (
  element: IntegrationTypes.IntegrationBlock
): UseIntegraionReturn => {
  const [result, setResult] = useState<Result.Result | undefined>(undefined);
  const computer = useComputer();
  const computerResult = computer.getBlockIdResult$.use(element.id);

  const importState = useRef<'idle' | 'importing' | 'imported'>('idle');
  const [loading, setLoading] = useState<boolean>(false);

  const [error, setError] = useState<Error | undefined>();
  const pushedCache = useRef(false);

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

  useEffect(() => {
    runner.setName(varName);
  }, [runner, varName]);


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
        importState.current = 'imported';
      }
    },
    [runner]
  );

  useEffect(() => {
    // push cache if no result has come in yet
    (async () => {
      if (
        !error &&
        (!result || result.type.kind === 'pending') &&
        computerResult != null &&
        computerResult.result?.type.kind !== 'pending' &&
        !pushedCache.current
      ) {
        pushedCache.current = true;
        await pushResultToComputer(
          computer,
          element.id ?? '',
          varName,
          computerResult.result
        );
      }
    })();
  }, [error, computer, computerResult, element.id, result, varName]);

  useEffect(() => {
    // push error result if there an error
    if (error) {
      const errorResult: Result.Result = {
        type: {
          kind: 'type-error',
          errorCause: {
            errType: 'free-form',
            message: error.message,
          },
        },
        value: Unknown,
      };
      pushResultToComputer(computer, element.id ?? '', varName, errorResult);
    }
  }, [computer, element.id, error, varName]);

  useEffect(() => {
    const controller = new AbortController();
    runIntegration(controller);
    return () => {
      controller.abort();
    };
  }, [runIntegration]);

  return {
    onRefresh: () => runIntegration(undefined, true),
    loading,
    error,
  };
};
