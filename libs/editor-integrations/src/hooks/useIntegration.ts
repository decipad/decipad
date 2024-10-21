import { IntegrationTypes } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useResponsiveRunner } from '../runners';
import { useComputer } from '@decipad/editor-hooks';
import { useNotebookRoute } from '@decipad/routing';
import { timeout } from '@decipad/utils';
import { useResolved } from '@decipad/react-utils';

const WAIT_FOR_RESULT_TO_LOAD = 3000;

type UseIntegraionReturn = {
  onRefresh: () => void;
  importState: State;
};

type State =
  | {
      type: 'unloaded';
    }
  | {
      type: 'loading-cache';
    }
  | {
      type: 'loading-fetch';
    }
  | {
      type: 'loaded';
    }
  | {
      type: 'error';
      message: string;
    };

export const useIntegration = (
  element: IntegrationTypes.IntegrationBlock
): UseIntegraionReturn => {
  const computer = useComputer();
  const [importState, setImportState] = useState<State>({ type: 'unloaded' });

  const { notebookId } = useNotebookRoute();

  const varName = useMemo(
    () => getNodeString(element.children[0]),
    [element.children]
  );

  const runner = useResponsiveRunner({
    id: element.id!,
    name: varName,
    integration: element,
    types: element.typeMappings,
    notebookId,
    computer,
    integrationType: undefined,
  });

  const onRefresh = useCallback(() => {
    setImportState({ type: 'loading-fetch' });
    runner
      .import()
      .then(() => setImportState({ type: 'loaded' }))
      .catch((err: Error) =>
        setImportState({ type: 'error', message: err.message })
      );
  }, [runner]);

  const isValidResult = useCallback(() => {
    const result = computer.getBlockIdResult(element.id!);

    return (
      result != null &&
      result.type === 'computer-result' &&
      result.result.type.kind !== 'pending'
    );
  }, [computer, element.id]);

  useEffect(() => {
    if (isValidResult()) {
      runner.rename(varName);
    }
  }, [isValidResult, runner, varName]);

  const isValidCacheResult = useResolved(
    useMemo(
      () =>
        computer
          .waitForTriedCache()
          .then(() => timeout(WAIT_FOR_RESULT_TO_LOAD))
          .then(isValidResult),
      [computer, isValidResult]
    )
  );

  useEffect(() => {
    if (isValidCacheResult == null || isValidCacheResult) {
      return;
    }

    onRefresh();
  }, [isValidCacheResult]);

  return {
    onRefresh,
    importState,
  };
};
