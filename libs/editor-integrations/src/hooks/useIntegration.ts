import { IntegrationTypes } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useResponsiveRunner } from '../runners';
import { useComputer } from '@decipad/editor-hooks';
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

  const [loading, setLoading] = useState(true);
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

  // useEffect(() => {
  // TODO: This causes an error.
  // runner.rename(varName);
  // }, [runner, varName]);

  const onRefresh = useCallback(() => {
    setLoading(true);
    runner.import().then(() => setLoading(false));
  }, [runner]);

  useEffect(() => {
    if (!hasTriedCache) {
      setHasTriedCache(true);
      computer.waitForTriedCache().then(() => setLoading(false));
    } else {
      setLoading(true);
      runner.import().then(() => setLoading(false));
    }
  }, [computer, hasTriedCache, runner]);

  return {
    onRefresh,
    loading,
  };
};
