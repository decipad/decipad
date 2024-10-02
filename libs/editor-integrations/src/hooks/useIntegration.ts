import { IntegrationTypes } from '@decipad/editor-types';
import { Result, Unknown } from '@decipad/language-interfaces';
import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRunner } from '../runners';
import { useComputer } from '@decipad/editor-hooks';
import { pushResultToComputer } from '@decipad/computer-utils';
import { useNotebookRoute } from '@decipad/routing';

type UseIntegraionReturn = {
  onRefresh: () => void;
  loading: boolean;
  error?: Error;
};

export const useIntegration = (
  element: IntegrationTypes.IntegrationBlock
): UseIntegraionReturn => {
  const computer = useComputer();
  const computerResult = computer.getBlockIdResult$.use(element.id);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | undefined>();
  const pushedCache = useRef(false);
  const [gen, setGen] = useState(-1);

  const { notebookId } = useNotebookRoute();

  const varName = useMemo(
    () => getNodeString(element.children[0]),
    [element.children]
  );
  const runner = useRunner({
    id: element.id!,
    name: varName,
    integration: element,
    types: element.typeMappings,
    notebookId,
    computer,
    integrationType: undefined,
  });

  useEffect(() => {
    runner.name = varName;
  }, [runner, varName]);

  useEffect(() => {
    runner.setTypes(element.typeMappings);
    runner.import();
    /* eslint-disable react-hooks/exhaustive-deps */
  }, [element.typeMappings]);

  useEffect(() => {
    // 😭
    if (
      'isFirstHeaderRow' in runner.options.importer &&
      typeof runner.options.importer.isFirstHeaderRow === 'boolean'
    ) {
      runner.options.importer.isFirstHeaderRow = element.isFirstRowHeader;
    }
  }, [element.isFirstRowHeader]);

  useEffect(() => {
    runner.setTypes(element.typeMappings);
    runner.import();
    /* eslint-disable react-hooks/exhaustive-deps */
  }, [element.typeMappings]);

  useEffect(() => {
    (async () => {
      if (gen < 0) {
        return;
      }
      setLoading(true);
      const res = await runner.import();
      if (typeof res === 'string') {
        setLoading(false);
      } else if (res) {
        setError(res);
        setLoading(false);
      }
    })();
  }, [runner, gen]);

  useEffect(() => {
    // push cache if no result has come in yet
    (async () => {
      if (
        !error &&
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
  }, [error, computer, computerResult, element.id, varName]);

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

  const refresh = useCallback(() => {
    setGen((g) => g + 1);
  }, []);

  useEffect(() => {
    if (gen >= 0) {
      return;
    }
    // check if we need a refresh
    let canceled = false;

    (async () => {
      await computer.waitForTriedCache();
      if (!canceled && !computerResult && gen < 0) {
        refresh();
      }
    })();

    return () => {
      canceled = true;
    };
  }, [computer, computerResult, gen, refresh]);

  return {
    onRefresh: refresh,
    loading,
    error,
  };
};
