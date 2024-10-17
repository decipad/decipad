import { IntegrationTypes } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useResponsiveRunner } from '../runners';
import { useComputer } from '@decipad/editor-hooks';
import { useNotebookRoute } from '@decipad/routing';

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
  const [hasTriedCache, setHasTriedCache] = useState(false);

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

  if (element.integrationType.type === 'mysql') {
    runner.setOptions({
      runner: {
        parameters: element.integrationType.parameters,
      },
    });
  }

  // set options to include params if they exist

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
    if (!hasTriedCache) {
      setHasTriedCache(true);
      computer
        .waitForTriedCache()
        .then(() => setImportState({ type: 'loaded' }));
    } else {
      onRefresh();
    }
  }, [computer, hasTriedCache, runner, onRefresh]);

  return {
    onRefresh,
    importState,
  };
};
