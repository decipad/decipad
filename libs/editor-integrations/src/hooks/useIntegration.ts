import { IntegrationTypes } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useResponsiveRunner } from '../runners';
import { useComputer } from '@decipad/editor-hooks';
import { useNotebookRoute } from '@decipad/routing';
import { timeout } from '@decipad/utils';

const WAIT_FOR_RESULT_TO_LOAD = 3000;

type UseIntegraionReturn = {
  onRefresh: () => void;
  importState: State;
};

type State =
  | {
      type: 'loading';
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
  const [importState, setImportState] = useState<State>({ type: 'loaded' });
  const hasTriedCache = useRef(false);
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

  useEffect(() => {
    runner.rename(varName);
  }, [runner, varName]);

  const onRefresh = useCallback(() => {
    setImportState({ type: 'loading' });
    runner
      .import()
      .then(() => setImportState({ type: 'loaded' }))
      .catch((err: Error) =>
        setImportState({ type: 'error', message: err.message })
      );
  }, [runner]);

  useEffect(() => {
    if (!hasTriedCache.current) {
      hasTriedCache.current = true;
      computer
        .waitForTriedCache()
        .then(() => {
          setImportState({ type: 'loaded' });
          return timeout(WAIT_FOR_RESULT_TO_LOAD);
        })
        .then(() => {
          if (computer.getBlockIdResult(element.id!) != null) {
            return;
          }

          // If we still have a null result after we tried from cache and
          // waited for it to be loaded, then we should fetch a new result.
          onRefresh();
        });
    } else {
      onRefresh();
    }
  }, [computer, runner, onRefresh]);

  return {
    onRefresh,
    importState,
  };
};

